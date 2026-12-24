/** Getting paid, part two: big pots, small stacks, crowds, and knowing when the paying's over. */
import type { StackSetup } from "../types";

const whaleRaiseAceKing: StackSetup = {
  id: "whale-raise-ace-king",
  title: "Pay for the seat next to the whale",
  level: 2,
  tests: ["isolation", "whale", "domination"],
  spot: {
    id: "stack.whale-raise-ace-king",
    hero: "CO",
    cards: "Ac Kd",
    stack: 250,
    villains: {
      HJ: {
        type: "whale",
        notes: "Raised king-four earlier because they hadn't raised in a while.",
      },
    },
    line: { pre: "HJ raise 12" },
  },
  holds: { HJ: "Kh Qh" },
  runout: "Ks 7d 4c 2h 9s",
  coach: {
    about:
      "Ace-king behind a raise from the loosest player here, with three people still to act. A call is fine and invites company. What you'd really like is this person, by themselves, with you acting last.",
    plan: "Reraise to $50 or $60. If a king or an ace flops, bet it on all three streets. If nothing flops, one stab is plenty. If you only called, the after-the-flop part doesn't change.",
    streets: {
      pre: {
        they: "Better than when they limp: pairs, ace-high, big cards, and some of whatever that king-four was. You're a bit ahead of the whole lot and a long way ahead of king-queen, king-ten and ace-queen.",
        want: "Those three hands in a bigger pot, and the players behind you out of it.",
        choices: [
          {
            act: "raise",
            to: [44, 80],
            grade: "strong",
            say: "The button and blinds go away, the whale doesn't, and king-queen has just agreed to play for more. That's the seat you're buying.",
          },
          {
            act: "raise",
            to: [22, 44],
            grade: "fine",
            say: "Right idea, a bit light. The whale would have called more with the same king-queen, and at this price somebody behind you might come too.",
          },
          {
            act: "raise",
            say: "They'd call with a lot, but not all of it, and what's left is pairs you're flipping with. Leave some money for when you have a king.",
          },
          {
            act: "call",
            facing: "bet",
            grade: "fine",
            say: "Nothing wrong with it. You just let the next three people in cheaply, and ace-king likes one opponent much more than three.",
          },
          {
            act: "call",
            facing: "raise",
            say: "They've put in another raise. Even from them that leans towards big pairs. You're fine to see a flop with ace-king, in position, at any sane price.",
          },
          {
            act: "fold",
            facing: "raise",
            say: "Too careful for this person, though a whale's second raise isn't king-four very often either.",
          },
          {
            act: "fold",
            grade: "leak",
            say: "Ace-king, in position, against the person everybody came to play with. This is what the waiting was for.",
          },
        ],
      },
      flop: {
        they: "King-queen and king-ten if you're lucky, sevens and other pairs, and a lot of ace-high that isn't letting go yet.",
        want: "Top pair, top kicker is a three-street hand here. Get the first street in.",
        choices: [
          {
            act: "check",
            grade: "leak",
            say: "Slow-playing one pair against somebody who calls with less. You gave up the easiest money in the hand.",
          },
          {
            act: "bet",
            size: [0, 0.45],
            grade: "fine",
            say: "It gets called, and so did the number twice that size.",
          },
          {
            act: "bet",
            grade: "strong",
            say: "Most of the pot, or all of it. A seven stays, ace-queen might, and king-queen wouldn't dream of leaving.",
          },
          {
            act: "raise",
            facing: "bet",
            grade: "strong",
            say: "They're betting into you and you like your hand more than they should like theirs. Up it goes.",
          },
          {
            act: "call",
            grade: "strong",
            say: "Good. You're ahead of most of what they do this with, and they'll often keep going.",
          },
          {
            act: "raise",
            say: "If the pot's already big, get it in. If it's still small, a call keeps the kings and sevens along.",
          },
          {
            act: "fold",
            grade: "leak",
            say: "Top pair, best kicker, against a whale. You'd have to fold everything.",
          },
        ],
      },
      turn: {
        they: "Any pair they had. The deuce didn't talk anybody out of anything.",
        want: "The second bet, big enough that the third one is the rest.",
        choices: [
          {
            act: "check",
            say: "Fine if they've raised you and you'd like them to do the rest. Otherwise nothing scary came, and you've handed back a street that a pair of sevens would have paid for.",
          },
          {
            act: "bet",
            size: [0, 0.45],
            grade: "fine",
            say: "Fine, and a bit shy. Their hand hasn't got worse at calling.",
          },
          {
            act: "bet",
            grade: "strong",
            say: "Right size for the job. You've got the hand they'd all like to have.",
          },
          {
            act: "raise",
            say: "Over a bet, yes: kings and sevens keep going. Over a raise, that's two pair more often, though in a big pot you're not leaving.",
          },
          {
            act: "call",
            grade: "strong",
            say: "They like something. You're ahead of enough of it, and folding isn't on the menu.",
          },
          {
            act: "fold",
            say: "In a big pot, no. In a small one, to a huge raise, all right.",
          },
        ],
      },
      river: {
        they: "One pair that wants to see it. Whales don't get this far to fold.",
        want: "The rest of it from a worse king.",
        choices: [
          {
            act: "check",
            say: "You're ahead about nine times in ten when they've only been calling. That's a bet, not a sigh of relief. If they've raised along the way, checking gives up much less.",
          },
          {
            act: "bet",
            size: [0, 0.4],
            grade: "fine",
            say: "Paid. They had more, and they'd have given it to you.",
          },
          {
            act: "bet",
            grade: "strong",
            say: "Yes. If you're asking what worse hand calls: with this person, name one that doesn't.",
          },
          {
            act: "call",
            say: "Mostly right. River bets from a whale are a mix, and top pair beats the silly half. A raise after you bet leans strong, so then the price matters.",
          },
          {
            act: "raise",
            say: "They can pay you with a king. They can also have the thing they've been calling with all along. Close, and a call never hurts much.",
          },
          {
            act: "fold",
            say: "To one bet, too tight for this seat. To a big raise on the end, you may well be saving money.",
          },
        ],
      },
    },
    whatIf: [
      {
        ask: "What if it's the nit who raised to $12?",
        think:
          "Just call. Against a big reraise the nit folds ace-queen and tens, which you wanted in, and keeps aces, kings and queens, which you didn't. The whale calls with the hands you beat. That was the whole reason to raise.",
      },
      {
        ask: "What if you have [Ac 5c] instead?",
        think:
          "Then there's no hurry to make it big. You want to flop a flush draw or better, cheaply, so call or let it go. Against someone who won't fold, a reraise needs to be a hand that wins with one pair.",
      },
    ],
  },
  again: [
    { holds: { HJ: "Ah Jh" } },
    {
      holds: { HJ: "7h 7s" },
      luck: "They flopped a set of sevens with you holding top pair. That one costs what it costs. You were ahead of what they raise with, if not of sevens today, and you had the better seat and the right idea.",
    },
  ],
};

const whaleNinetyBehind: StackSetup = {
  id: "whale-ninety-behind",
  title: "Two bets and it's all in",
  level: 1,
  tests: ["spr", "commitment", "whale"],
  spot: {
    id: "stack.whale-ninety-behind",
    hero: "UTG",
    cards: "Ad Td",
    stack: 100,
    villains: {
      BB: { type: "whale", notes: "Down to the last of this buy-in and not slowing down." },
    },
    line: { pre: "UTG raise 10, BB call", flop: { cards: "Th 6c 4c", acts: "BB check" } },
  },
  holds: { BB: "9c 7c" },
  runout: "Th 6c 4c 2d Kh",
  coach: {
    about:
      "Top pair, top kicker, $21 in the pot and $90 behind. That's a little over four pots, and one pair is a big hand at four pots. You don't have to wonder whether it's worth your whole stack. It is.",
    plan: "Bet about the pot now and the rest on the turn: $20 makes it $61 with $70 behind, and that's one more bet. If they raise, it goes in sooner. There's no card you're waiting for.",
    streets: {
      flop: {
        they: "They came along with nearly everything. Sixes, fours, worse tens, clubs, seven-five, and a pile of overcards that can't let go of a flop.",
        want: "The whole $90 in while there are draws and little pairs to pay it.",
        choices: [
          {
            act: "check",
            grade: "leak",
            say: "Clubs and straight draws get a free card, and sixes get to stay small. With so little behind, one missed bet is a big part of the money.",
          },
          {
            act: "bet",
            size: [0, 0.45],
            grade: "fine",
            say: "They'll call. Then the turn needs an all-in that looks strange, when two normal bets would have got it done.",
          },
          {
            act: "bet",
            grade: "strong",
            say: "Pot-sized, or more. A flush draw gets there about one time in three with both cards to come, and it has to pay again on the turn to see the second one.",
          },
          {
            act: "raise",
            grade: "strong",
            say: "All of it. They've got a draw or a ten more often than they've got you beaten.",
          },
          {
            act: "call",
            grade: "strong",
            say: "You're in for the whole stack either way. Getting the rest in now is a touch better, since draws have to pay before they see.",
          },
          {
            act: "fold",
            grade: "leak",
            say: "With $90 behind against a whale, this is the hand you go broke with and feel fine about.",
          },
        ],
      },
      turn: {
        they: "Same people, same draws, one card fewer to hit them with.",
        want: "The rest of the money in the middle.",
        choices: [
          {
            act: "check",
            grade: "leak",
            say: "A flush draw would have paid nearly anything for this card. You've given it the river too.",
          },
          {
            act: "bet",
            size: [0, 0.45],
            grade: "fine",
            say: "Money in. A draw is getting a fair deal at that price, and you were in a position not to offer one.",
          },
          {
            act: "bet",
            grade: "strong",
            say: "All in, or most of it. Sixes, fours, gutshots: they'll look at the size of your stack and shrug.",
          },
          {
            act: "raise",
            grade: "strong",
            say: "There's nothing left worth keeping back.",
          },
          {
            act: "call",
            grade: "strong",
            say: "Yes. At this depth you've already decided, and nothing about a deuce changes it.",
          },
          {
            act: "fold",
            grade: "leak",
            say: "You'd be folding top pair for a couple of bets at the end of a short stack. They don't need much to bet.",
          },
        ],
      },
      river: {
        they: "Little pairs and worse tens, and draws that missed. A king helped a few of the strangest hands.",
        want: "Whatever's still in front of you, from a six.",
        choices: [
          {
            act: "check",
            grade: "fine",
            say: "You usually win it. A pair of sixes would have called a bet too.",
          },
          {
            act: "bet",
            grade: "strong",
            say: "The king isn't their card nearly as often as it feels. Any pair pays you off.",
          },
          {
            act: "call",
            say: "If most of the money's already in, call and don't think. If the pot's small because nobody bet, a whale waking up is about even to have you beaten, and the price is still fair.",
          },
          {
            act: "raise",
            say: "Usually there's nothing left to raise with. If there is, a call does well enough: worse tens and missed clubs can't call you.",
          },
          {
            act: "fold",
            say: "Hard to like. The pot has been growing and the bet can't be that big.",
          },
        ],
      },
    },
    whatIf: [
      {
        ask: "What if everybody has $300 instead of $100?",
        think:
          "The flop bet is the same. Then think twice before it all goes in: $290 is about fourteen pots, and when somebody's happy to put in fourteen pots, ace-ten isn't the hand they were hoping you'd have. Three bets, yes. A raise back and forth, no.",
      },
      {
        ask: "What if it's the nit in the big blind, with the same $90?",
        think:
          "Still bet, a bit smaller, say $15. If they shove, that's $75 more to win $126, so you need 37%. Put them on jacks and up, the sets and a few big club draws, and you've got about half of that. Fold. Being short makes one pair a big hand against people who go broke with less. It doesn't change what a nit goes broke with.",
      },
    ],
  },
  again: [
    { holds: { BB: "Ts 8s" } },
    {
      holds: { BB: "Kd 6d" },
      luck: "A pair of sixes that spiked its king on the last card. By then your money was in, or should have been, with them needing five cards in the deck. You'll take that bet every time they offer it.",
    },
  ],
};

const whaleFourStraight: StackSetup = {
  id: "whale-four-to-a-straight",
  title: "Know when the value's over",
  level: 3,
  tests: ["runout", "showdown-value", "whale"],
  spot: {
    id: "stack.whale-four-to-a-straight",
    hero: "CO",
    cards: "As Th",
    villains: { BB: { type: "whale", notes: "Has called every flop bet anybody's made tonight." } },
    line: {
      pre: "CO raise 10, BB call",
      flop: { cards: "Ts 9d 4c", acts: "BB check, CO bet 14, BB call" },
      turn: { card: "8c", acts: "BB check" },
    },
  },
  holds: { BB: "9h 6h" },
  runout: "Ts 9d 4c 8c 7h",
  coach: {
    about:
      "Top pair, top kicker, against somebody who calls everything. That's a value bet on nearly any card. The trick with nearly is noticing the few cards where the crowd you were charging just became the crowd that beats you.",
    plan: "Bet the turn, half the pot or more, while nines, eights and fours are paying. Then look at the river. On a blank, bet again. When it puts four cards to a straight out there, show it down as cheaply as you can.",
    streets: {
      turn: {
        they: "Nines, eights, fours and small pairs make up over half of it. About one hand in ten has a straight or two pair, and another one in ten is drawing.",
        want: "One big bet from the pairs before the river gets a say.",
        choices: [
          {
            act: "check",
            grade: "fine",
            say: "It keeps you out of trouble. It also gives every six, seven and jack a free shot at a card that ruins your hand.",
          },
          {
            act: "bet",
            size: [0, 0.45],
            grade: "fine",
            say: "They call, cheaply. With this many bad rivers around, the money's better in now than later.",
          },
          {
            act: "bet",
            size: [0.45, 1.8],
            grade: "strong",
            say: "A nine calls this without checking the board. You'd win this about three times in four, and this is the street to say so.",
          },
          {
            act: "bet",
            say: "They might well call it light. It's still a whole stack with one pair on ten-nine-eight, and the hands that beat you never fold.",
          },
          {
            act: "fold",
            facing: "raise",
            say: "Good if it's big. A turn raise on this board is seven-six, queen-jack or two pair much more than it's a mood.",
          },
          {
            act: "call",
            say: "To a bet, yes. To a raise, only at a good price, and only planning to stop if the river's ugly.",
          },
          {
            act: "raise",
            say: "Top pair isn't a raising hand on ten-nine-eight, even against them. Worse pairs were already paying.",
          },
          {
            act: "fold",
            say: "One bet from a whale, and you have top pair. Not yet.",
          },
        ],
      },
      river: {
        they: "Any jack and any six has a straight now. Somebody who'd call with one of those has it about one time in three if they called the turn, and two pair is in there as well.",
        want: "To see their cards for nothing, or for next to nothing.",
        choices: [
          {
            act: "check",
            grade: "strong",
            say: "Your hand went from good to all right in one card. All right hands go to showdown. You'll still win about half of these.",
          },
          {
            act: "bet",
            size: [0, 0.42],
            grade: "fine",
            say: "Brave and not silly, since they do call with fours. You're about even when they call, so you've mostly made the pot bigger for the fun of it.",
          },
          {
            act: "bet",
            grade: "leak",
            say: '"They call with anything" was true, and anything now includes every jack and every six. A big bet here gets paid by a straight and folds out the fours you wanted.',
          },
          {
            act: "fold",
            facing: "raise",
            grade: "strong",
            say: "Four to a straight, and they've raised. Thank them for the information.",
          },
          {
            act: "fold",
            say: "To something big, that's right. To a small stab, they do this with nines, so have a look.",
          },
          {
            act: "call",
            facing: "raise",
            grade: "leak",
            say: "Even whales raise this river with a six or a jack. You can't beat either.",
          },
          {
            act: "call",
            say: "Depends on the price. A small one, yes, because some of their bets are weather. A pot-sized one needs you to be good one time in three, and that's about where you are.",
          },
          { act: "raise", grade: "leak", say: "Straights call. Nothing else does." },
        ],
      },
    },
    luck: "They had a pair and a gutshot, and the seven filled it. If you bet the turn and then checked, you played it exactly right and still lost one bet. A seven, a jack, a six or a queen: about a third of the deck was going to spoil this.",
    whatIf: [
      {
        ask: "What if the river is the [2h] instead of the seven?",
        think:
          "Bet again, and big. Nobody improved, the nines and eights are still sitting there, and you're ahead nearly nine times in ten. It's the same hand and the same person. The whole decision was in that card.",
      },
      {
        ask: "What if you have [Js Th] on this river?",
        think:
          "Now you're the jack. Bet the pot and hope they've got a six. The card that shut down ace-ten is the best one in the deck for jack-ten.",
      },
    ],
  },
  again: [{ holds: { BB: "4h 3h" } }, { holds: { BB: "9s 5s" } }],
};

const maniacKingsBlind: StackSetup = {
  id: "maniac-kings-in-the-blind",
  title: "Loud before the flop, quiet after it",
  level: 2,
  tests: ["squeeze", "maniac", "giving-rope"],
  spot: {
    id: "stack.maniac-kings-in-the-blind",
    hero: "BB",
    cards: "Kc Ks",
    stack: 300,
    villains: {
      CO: { type: "maniac", notes: "Called a reraise with ace-deuce, then bet every street." },
      SB: { type: "station" },
    },
    line: { pre: "CO raise 12, SB call" },
  },
  holds: { CO: "Ad 9d", SB: "8s 6s" },
  runout: "9s 7c 2h 5d Jh",
  coach: {
    about:
      "The maniac raised, the station came along, and you've got kings. Since the maniac bets everything, it's tempting to hide and let them. Look who else is in, though: two people who'll pay now, and one of them can call the flop with eight-six.",
    plan: "Reraise to $45 to $70. If it's just you and the maniac after that, check to them and call: they'll bet your hand for you. Big before the flop, quiet after.",
    streets: {
      pre: {
        they: "The maniac opens nearly half of what they're dealt here, and the station called because it was their turn. Kings are about four to one against either of them, and noticeably less against both.",
        want: "More money in now, and preferably from one of them instead of two.",
        choices: [
          {
            act: "raise",
            to: [40, 95],
            grade: "strong",
            say: "Ace-nine calls you. That's all the reason you need. The station usually goes, and leaves $12 behind as a tip.",
          },
          {
            act: "raise",
            to: [22, 40],
            grade: "fine",
            say: "Both of them come, and you're first to act or next to it with kings in a three-way pot. More would have cost you nothing.",
          },
          {
            act: "raise",
            grade: "fine",
            say: "All that at once folds the ace-nines. Even this one lets go sometimes when the number's big enough. You'd rather have the call.",
          },
          {
            act: "call",
            facing: "raise",
            grade: "strong",
            say: "Fine by you. They've made it big, they'll keep betting, and you have kings.",
          },
          {
            act: "call",
            grade: "fine",
            say: "The maniac will bet the flop for you, that part's true. But the station gets in for $12 with two suited cards, and one pair against two people isn't the lock it was.",
          },
          {
            act: "fold",
            grade: "leak",
            say: "Kings. Against a maniac. You'd tell this story about somebody else.",
          },
        ],
      },
      flop: {
        they: "The maniac still has everything: nines, sevens, overcards, ace-high, all of it about to bet. If the station's here, it's with a pair or a draw, because that's what they call with.",
        want: "A bet from the maniac. An overpair on nine-seven-deuce is in good shape against whatever that turns out to be.",
        choices: [
          {
            act: "check",
            say: "Just right when it's only the maniac: they bet this flop most of the time and you call. With the station still in, it works if you then raise. Don't let three people see a cheap turn.",
          },
          {
            act: "bet",
            grade: "fine",
            say: "Never bad with kings. Against the maniac alone, you're paying for calls when they were about to pay for bluffs.",
          },
          {
            act: "call",
            say: "Against one maniac, that's the plan and it's a good one. With the station in there too, raise: they'll both call with worse and the turn can be horrible.",
          },
          {
            act: "raise",
            say: "Three-way, yes, make it big. Against the maniac alone, you've stopped them halfway through giving you money. It's still not a disaster.",
          },
          {
            act: "fold",
            grade: "leak",
            say: "An overpair on the flop, to people who play half the deck. If not this, what?",
          },
        ],
      },
      turn: {
        they: "The maniac's still going, with a bit of everything. The five does help eight-six, which is a hand stations love and maniacs don't mind.",
        want: "Another bet to call if it's the maniac. A bit of care if the station has started betting.",
        choices: [
          {
            act: "check",
            grade: "strong",
            say: "They haven't got tired yet. If the money stops coming, you can bet the river yourself.",
          },
          {
            act: "bet",
            grade: "fine",
            say: "You do get called by worse. You also tell the junk to go home, and junk was going to bet.",
          },
          {
            act: "call",
            say: "From the maniac, yes, as planned. From the station it's a different bet: they don't make big ones without two pair, a set or a straight, so look at the price.",
          },
          {
            act: "raise",
            say: "The maniac can call it with a nine, so it isn't wrong. If the station's the one betting, you're raising into the only hands they bet.",
          },
          {
            act: "fold",
            say: "To the maniac, no, not after coming this far. To a big bet from the station, that's a real option, kings and all.",
          },
        ],
      },
      river: {
        they: "The maniac has a nine, a jack, ace-high or a story. The station, if they're still here, has something.",
        want: "One last bet from the maniac, or one from you if they've gone quiet.",
        choices: [
          {
            act: "check",
            say: "Good while they're still firing. If the turn went check, check, they may be out of ideas, so bet for yourself.",
          },
          {
            act: "bet",
            say: "Good when it's gone quiet: nines and jacks call. When they've been betting every street, let them finish.",
          },
          {
            act: "call",
            facing: "bet",
            say: "The maniac, yes. You didn't check two streets to fold the third. If the station has put in big money too, kings are just a pair.",
          },
          {
            act: "call",
            facing: "raise",
            say: "A river raise is mostly real, even from here. With hardly anything left, call. With a lot left, think.",
          },
          {
            act: "raise",
            say: "It loses the bluffs, and those had already paid you. Only worth it if there's next to nothing behind.",
          },
          {
            act: "fold",
            say: "Not to the maniac on their own. When the station's in the middle of it, folding kings is allowed.",
          },
        ],
      },
    },
    whatIf: [
      {
        ask: "What if the station had folded and it's just you and the maniac?",
        think:
          "Now calling is as good as raising. Nobody else is getting a cheap look, and the maniac will bet three streets with king-high whether the pot's big or small. The station was the reason to raise.",
      },
      {
        ask: "What if you have [Ks Js] instead?",
        think:
          "Call and see a flop. It's a bit ahead of what they both have, and only a bit. You'd be building a big pot, first to act, with a hand that needs help.",
      },
    ],
  },
  again: [
    { holds: { CO: "Qd Tc", SB: "Ah 4h" } },
    {
      holds: { CO: "7h 7s", SB: "Jc 8c" },
      luck: "They get sevens too, and flopped a third one. The maniac being wild is why you stay in, and it's also why you couldn't have known. Losing a stack with kings in a pot like this is part of winning the others.",
    },
  ],
};

const maniacChecks: StackSetup = {
  id: "maniac-checks",
  title: "The one who always bets just checked",
  level: 1,
  tests: ["capped", "maniac", "value-bet"],
  spot: {
    id: "stack.maniac-checks",
    hero: "BTN",
    cards: "Qh Jh",
    villains: {
      CO: {
        type: "maniac",
        notes:
          "Has bet nearly every flop for half an hour. Checked one, check-raised it, and showed jack-high.",
      },
    },
    line: {
      pre: "CO raise 10, BTN call",
      flop: { cards: "Qs 8c 4d", acts: "CO check" },
    },
  },
  holds: { CO: "8d 7d" },
  runout: "Qs 8c 4d 2s Tc",
  coach: {
    about:
      "You flopped top pair behind somebody who does everybody's betting for them. Then they checked. So the plan you had, call and call again, needs a new first line.",
    plan: "Bet it yourself, two-thirds of the pot or more. They still call too much. If they come alive later and start betting again, go back to calling.",
    streets: {
      flop: {
        they: "Mostly hands they didn't fancy: half of it is nothing, a sixth is ace-high, and there are eights, fours and small pairs that wanted a rest. They bet queens, so there's hardly a queen in it.",
        want: "Money from eights and fours now, since they've stopped volunteering it.",
        choices: [
          {
            act: "check",
            grade: "fine",
            say: "Now and then they'll bet the turn and you're back in business. But a free card for that much junk, and a missed street with the best hand, is what it costs.",
          },
          {
            act: "bet",
            size: [0, 0.45],
            grade: "fine",
            say: "It'll be called, and sometimes raised for no good reason. An eight was in for more.",
          },
          {
            act: "bet",
            grade: "strong",
            say: "An eight calls, a four calls, ace-high might. Waiting for their bet only works when there's a bet coming.",
          },
          {
            act: "call",
            facing: "raise",
            grade: "strong",
            say: "There's the player you know. Top pair is ahead of a lot of what they do this with. Call, and take the turn as it comes.",
          },
          {
            act: "fold",
            say: "To an ordinary raise, no: you've seen them do this with jack-high, and top pair is ahead of plenty of it. If it's a raise for your whole stack, one showdown isn't much to go on.",
          },
          {
            act: "raise",
            say: "It gets the money in against worse, and it folds the nonsense that was going to bet the turn. Calling makes more.",
          },
        ],
      },
      turn: {
        they: "Little pairs that called once, straight draws, and ace-high. If they're suddenly betting, it's all of that and a few real hands.",
        want: "A second street of value. It doesn't matter which of you puts it in.",
        choices: [
          {
            act: "check",
            grade: "fine",
            say: "All right, but you've no reason to be worried. If they check to you twice, they're not setting anything up.",
          },
          {
            act: "bet",
            grade: "strong",
            say: "Still top pair, still a pile of eights and fours. Another two-thirds.",
          },
          {
            act: "call",
            grade: "strong",
            say: "They've started again. Good. Same hand, same person, just call.",
          },
          {
            act: "raise",
            grade: "fine",
            say: "You're ahead, so it's not a blunder. It does end the bluffing, and that was worth more than the raise.",
          },
          {
            act: "fold",
            grade: "leak",
            say: "You've got top pair against somebody whose bets mean less than anybody's.",
          },
        ],
      },
      river: {
        they: "Small pairs, a ten that just arrived, missed straights. There's more air in it if they've been the one betting.",
        want: "One more from whoever's willing. If they bet, that's them.",
        choices: [
          {
            act: "check",
            grade: "fine",
            say: "Usually the best hand, so usually you win. An eight would have paid to see it.",
          },
          {
            act: "bet",
            size: [0, 1.1],
            grade: "strong",
            say: "Half the pot or a bit more. Curiosity does the rest.",
          },
          {
            act: "bet",
            say: "More than an eight wants to pay, even here. You'll hear from tens and two pair.",
          },
          {
            act: "call",
            facing: "bet",
            grade: "strong",
            say: "To a normal bet, yes. Missed straight draws have to bluff here, and this one doesn't miss an appointment. If it's several times the pot after everybody's been quiet, that's a new question: the ten helped some of what they have.",
          },
          {
            act: "call",
            facing: "raise",
            say: "The one bet of theirs that usually means it. Cheap, call. Expensive, it's a proper decision.",
          },
          {
            act: "raise",
            say: "Not needed. The bluffs fold and the better hands stay.",
          },
          {
            act: "fold",
            facing: "bet",
            say: "Folding top pair to an ordinary bet from a maniac is how they afford all the other ones. To a huge one into a small pot, you're allowed.",
          },
          { act: "fold", say: "To a river raise, fair enough." },
        ],
      },
    },
    whatIf: [
      {
        ask: "What if they'd bet $18 on this flop, the way they usually do?",
        think:
          "Just call. A raise folds out half their hands, and those hands were about to bet the turn as well. When they bet you call, and when they check you bet: the money keeps going in either way.",
      },
      {
        ask: "What if it's a nit who raised and then checked?",
        think:
          "Bet, a bit smaller, and expect folds. A nit who checks has ace-king or a pair under the queen. Tens might pay one bet. Two would be a surprise.",
      },
    ],
  },
  again: [
    { holds: { CO: "Ac 4c" } },
    {
      holds: { CO: "Ts 8s" },
      luck: "They had an eight, paid you, and then found a ten on the end. Betting was right and they'll do it again next week without the ten. Checking the flop wouldn't have saved you from that card.",
    },
  ],
};

const maniacBottomTwo: StackSetup = {
  id: "maniac-bottom-two",
  title: "Good now, and not for long",
  level: 2,
  tests: ["check-raise", "maniac", "equity-denial"],
  spot: {
    id: "stack.maniac-bottom-two",
    hero: "BB",
    cards: "7h 5h",
    stack: 300,
    villains: {
      HJ: { type: "maniac", notes: "Called a flop raise with second pair and no draw." },
    },
    line: {
      pre: "HJ raise 10, BB call",
      flop: { cards: "Jd 7c 5d", acts: "BB check, HJ bet 18" },
    },
  },
  holds: { HJ: "Jc Ts" },
  runout: "Jd 7c 5d 2s 9h",
  coach: {
    about:
      "Two pair, against somebody who never stops betting. The usual advice is to call and let them. But this board has diamonds, straights and overpairs all over it, and yours is the kind of two pair that gets worse with nearly every card.",
    plan: "Raise to $60 to $90. They'll call with a jack, a seven, a draw, and whatever else they feel like. Then bet the turn if it's safe. Calling the flop isn't bad, it just gives the best cards in the deck a free ride.",
    streets: {
      flop: {
        they: "They bet nearly everything here. One hand in five has a jack or better, one in ten is a big draw, and more than half is nothing. All of that has some way to catch up with a small two pair.",
        want: "Money from jacks and diamonds now. You're nearly three to one in front of a jack and about two to one in front of a flush draw, and it doesn't get better than that.",
        choices: [
          {
            act: "raise",
            facing: "bet",
            size: [0, 0.4],
            grade: "fine",
            say: "Right idea, and it leaves the diamonds a cheap card. They'd have called more.",
          },
          {
            act: "raise",
            facing: "bet",
            grade: "strong",
            say: "Around four or five times their bet. Against most people you'd worry about folds. This one called a raise with second pair.",
          },
          {
            act: "raise",
            grade: "strong",
            say: "Two pair, draws everywhere, and a maniac who's just raised you. That's a stack going in, and you're glad.",
          },
          {
            act: "call",
            facing: "bet",
            grade: "fine",
            say: "They'll bet again, so you do make money. What you're risking is a diamond, an eight, a six, or any card that pairs the jack, and then you won't know where you are.",
          },
          {
            act: "call",
            grade: "strong",
            say: "Fine. You're not folding, and this keeps in the draws they went mad with.",
          },
          {
            act: "fold",
            grade: "leak",
            say: "You flopped two pair in the big blind for $8 more. This is the dream.",
          },
        ],
      },
      turn: {
        they: "The deuce missed everybody. Jacks, sevens, diamonds, and the usual selection of nothing.",
        want: "As much as you can get in with one card to come.",
        choices: [
          {
            act: "check",
            say: "If you only called the flop, check again: they'll bet and then you can raise. If you raised it, keep going yourself, because they may take a free card for once.",
          },
          {
            act: "bet",
            grade: "strong",
            say: "Big. The draws have one card left and a jack still thinks it's good.",
          },
          {
            act: "raise",
            grade: "strong",
            say: "Now's the moment. After this card you'll be a lot less sure of yourself.",
          },
          {
            act: "call",
            grade: "fine",
            say: "Good enough. You're a long way in front of what they bet, and it keeps the bluffs in for one more.",
          },
          {
            act: "fold",
            grade: "leak",
            say: "Sevens and jacks can have you beaten. Draws, one pair and air are most of it, though.",
          },
        ],
      },
      river: {
        they: "Diamonds missed. A nine did help ten-eight and eight-six, and there are a few of those. Mostly it's a jack, a worse pair, or something that has to bluff.",
        want: "To get called by a jack, or to be bluffed at by a diamond.",
        choices: [
          {
            act: "check",
            say: "Fine when they've been the one betting, because missed draws will fire. If you've had the lead, a jack was going to call, so you'd rather bet.",
          },
          {
            act: "bet",
            grade: "strong",
            say: "A jack calls. It called everything else. The nine worries you more than it worries them.",
          },
          {
            act: "call",
            facing: "bet",
            grade: "strong",
            say: "You beat every bluff and every one-pair hand. A few straights and sets, too bad.",
          },
          {
            act: "raise",
            say: "A jack may pay it. You also hear from every straight. A call is the steadier choice.",
          },
          {
            act: "call",
            say: "Their river raises are mostly real, but two pair beats some of the real ones. Let the price decide.",
          },
          {
            act: "fold",
            say: "To a big river raise, it's reasonable. To a bet, you're folding a hand that beats most of what they've got.",
          },
        ],
      },
    },
    whatIf: [
      {
        ask: "What if it's the nit who bets this flop?",
        think:
          "You can still raise, because aces, kings and ace-jack are most of what a nit bets. But if they put in another one, you're up against jacks. The maniac lets you relax at the second raise. The nit doesn't.",
      },
      {
        ask: "What if you have [7s 7d], a set, on the same flop?",
        think:
          "Calling gets better. A paired board makes you a full house where it ruins two pair, so fewer cards scare you. You can afford to let them hang themselves for one more street.",
      },
    ],
  },
  again: [
    { holds: { HJ: "Ad 4d" } },
    {
      holds: { HJ: "Td 8d" },
      luck: "They had a flush draw, a gutshot, and a nine to fill it. You charged them for both and they paid. Against that exact hand you were only a small favourite: it gets there more than four times in ten. Most of what calls you has a lot less going for it.",
    },
  ],
};

const threeWayStraight: StackSetup = {
  id: "three-way-flopped-straight",
  title: "The nuts, for the time being",
  level: 1,
  tests: ["wet", "multiway", "nuts"],
  spot: {
    id: "stack.three-way-flopped-straight",
    hero: "CO",
    cards: "9h 8h",
    stack: 300,
    villains: {
      UTG: { type: "unknown", notes: "Showed kings an hour ago and mentioned it twice." },
      BB: { type: "rec" },
    },
    line: {
      pre: "UTG raise 10, CO call, BB call",
      flop: { cards: "7c 6d 5c", acts: "BB check, UTG bet 20" },
    },
  },
  holds: { UTG: "As Ah", BB: "Kc Jc" },
  runout: "7c 6d 5c 2h Qd",
  coach: {
    about:
      "You flopped the best hand possible and somebody bet into you, with a third person still to act. Every instinct says stay quiet. Now count the cards that spoil it: eleven clubs, plus anything that pairs the board or puts a fourth card to the straight.",
    plan: "Raise to $60 to $100. Overpairs, sets and draws are all calling on this flop, and lots of them won't be on the next one. Keep betting big until a really bad card or the end of the money.",
    streets: {
      flop: {
        they: "Under-the-gun has an overpair about half the time, a set about one time in ten, and ace-king having a try. The one behind you can have clubs, an eight, a pair, all of which are happy to call $20.",
        want: "The overpair's stack, and a proper price from the clubs behind you.",
        choices: [
          {
            act: "raise",
            facing: "bet",
            size: [0, 0.4],
            grade: "fine",
            say: "Good that you raised. At this price the clubs behind you can come along for a look.",
          },
          {
            act: "raise",
            grade: "strong",
            say: "Aces can't fold here and won't. The flush draw pays or leaves. There won't be a better moment.",
          },
          {
            act: "call",
            facing: "bet",
            grade: "leak",
            say: "The trap that traps you. You've let a third person in cheaply, and about half the deck makes the overpair stop betting or makes somebody better than you.",
          },
          {
            act: "call",
            grade: "strong",
            say: "They've raised you back, so it's all going in anyway.",
          },
          {
            act: "fold",
            grade: "leak",
            say: "That's the nuts. Read the board out loud if it helps.",
          },
        ],
      },
      turn: {
        they: "A deuce, and nobody moved. Overpairs, sets, clubs, single eights.",
        want: "The biggest bet you can make that an overpair still calls. That's a big one.",
        choices: [
          {
            act: "check",
            grade: "leak",
            say: "You got a safe card and gave it away. There might not be a second.",
          },
          {
            act: "bet",
            size: [0, 0.45],
            grade: "fine",
            say: "They all call, and the clubs say thank you. There's a flush draw to charge and a set that would pay more.",
          },
          {
            act: "bet",
            grade: "strong",
            say: "Pot-sized. The aces hate it and call it.",
          },
          {
            act: "raise",
            grade: "strong",
            say: "Now, before the river can be a club or pair the board. All of it if that isn't silly.",
          },
          {
            act: "call",
            say: "If somebody's all in, wonderful. If there's more to raise, you've left the last card as their problem to solve for free.",
          },
          { act: "fold", grade: "leak", say: "Still the nuts. The deuce changed nothing." },
        ],
      },
      river: {
        they: "The clubs missed. Whoever's left has an overpair, two pair or a set, and has already paid too much to leave.",
        want: "The rest of it.",
        choices: [
          {
            act: "check",
            grade: "leak",
            say: "You got all the way to a safe river with the best hand and didn't ask for the money.",
          },
          {
            act: "bet",
            size: [0, 0.45],
            grade: "fine",
            say: "Called. A set would have called for its whole stack.",
          },
          { act: "bet", grade: "strong", say: "As much as there is. Aces get stubborn about now." },
          { act: "raise", grade: "strong", say: "Nothing beats you. Everything, please." },
          {
            act: "call",
            say: "Can't lose. If there was a raise left to make, though, that's the one you wanted.",
          },
          {
            act: "fold",
            grade: "leak",
            say: "No flush, no pair on the board, and you have the straight. No.",
          },
        ],
      },
    },
    whatIf: [
      {
        ask: "What if the flop is [7c 6d 5h], three different suits?",
        think:
          "Raise, still. You lose the clubs from the list of worries, but eights, nines and paired boards are all there, and so are the overpairs. A bit less rush. The same money.",
      },
      {
        ask: "What if you have [9s 9h] instead?",
        think:
          "Now it's you with the overpair, on the worst board for it. $20 to win $51 needs 28%, and against tens and up you've got about 24%, with somebody still to act behind you. So it depends whether this person bets here with ace-king. If they do, one call is fine. If it's always a pair, fold.",
      },
    ],
  },
  again: [
    { holds: { UTG: "Jd Js", BB: "7h 6h" } },
    {
      holds: { UTG: "Ad Kd", BB: "Qh Ts" },
      luck: "Ace-king and nothing: neither of them had a hand to pay you with. That happens with the best hands too. The raise is for all the times under-the-gun has the pair they keep talking about.",
    },
  ],
};

const strangerAceKing: StackSetup = {
  id: "stranger-ace-king",
  title: "You hit it. Ask for the money",
  level: 1,
  tests: ["3-bet-pot", "value-target", "population-read"],
  spot: {
    id: "stack.stranger-ace-king",
    hero: "BB",
    cards: "Ad Kc",
    villains: { SB: { type: "unknown", notes: "Two hands in. Stacks chips neatly by colour." } },
    line: {
      pre: "SB raise 8, BB raise 26, SB call",
      flop: { cards: "As 8d 3h", acts: "SB check" },
    },
  },
  holds: { SB: "Ah Jh" },
  runout: "As 8d 3h 5c 9d",
  coach: {
    about:
      "You reraised ace-king and an ace came. The dry board makes people want to slow down here: \"they'll only call with a better hand\". So name the worse ones. Ace-queen, ace-jack, ace-ten, and pocket pairs that don't believe you.",
    plan: "Bet three times. Half to two-thirds of the pot on the flop, about the same on the turn, and the last $60 or so on the river. You have the best kicker and they don't know that.",
    streets: {
      flop: {
        they: "Somebody new who raised and then called your raise. Three in ten have an ace, about four in ten have a pocket pair or an eight, and a quarter missed. Sets are about one in fourteen.",
        want: "Their smaller aces to start paying, and tens to call once out of principle.",
        choices: [
          {
            act: "check",
            grade: "fine",
            say: "No free card hurts you much. But there's $174 behind and three streets to get it in, and you've used one of them on looking relaxed.",
          },
          {
            act: "bet",
            size: [0, 0.28],
            grade: "fine",
            say: "Everything calls, and everything should. Ace-jack was good for a normal bet.",
          },
          {
            act: "bet",
            grade: "strong",
            say: "Ace-queen isn't going anywhere, and tens hang on for a card. That's the list, and it's a good one.",
          },
          {
            act: "call",
            grade: "strong",
            say: "You're ahead of ace-queen and ace-jack and behind a couple of sets. With this much in there already, you're staying.",
          },
          {
            act: "raise",
            say: "The rest goes in against ace-queen, which is lovely, and against eights, which isn't. Calling gets there too, and keeps the bluffs.",
          },
          {
            act: "fold",
            grade: "leak",
            say: "Top pair, top kicker, in a reraised pot. This is what you reraised for.",
          },
        ],
      },
      turn: {
        they: "Aces and the pocket pairs that are getting less sure. The five is nothing.",
        want: "Ace-jack to call again, with the river in mind: you'd like what's left to be an easy bet.",
        choices: [
          {
            act: "check",
            grade: "fine",
            say: "You'll usually win a decent pot. The other half of the pot was in ace-jack's stack.",
          },
          {
            act: "bet",
            size: [0, 0.3],
            grade: "fine",
            say: "It gets paid. It also leaves the river needing a bet that's suddenly much bigger than this one.",
          },
          {
            act: "bet",
            grade: "strong",
            say: "Half the pot or more. An ace has no reason to go anywhere, and you want its last chips to look small next to the middle.",
          },
          {
            act: "raise",
            grade: "strong",
            say: "They've got an ace and so do you, with a better friend. Put it in.",
          },
          {
            act: "call",
            grade: "strong",
            say: "Fine. The rest can go in on the river.",
          },
          {
            act: "fold",
            say: "Not at these stacks. They'd need to have a set nearly every time, and they have ace-queen too.",
          },
        ],
      },
      river: {
        they: "An ace, mostly, if they've called twice. A pair of tens or a nine that got lucky, if it's been quiet.",
        want: "The last of it from ace-queen or ace-jack.",
        choices: [
          {
            act: "check",
            grade: "fine",
            say: "You win what's there. You were ahead of about nine in ten of the hands that got this far, and one more bet was going to be called.",
          },
          {
            act: "bet",
            size: [0, 1.2],
            grade: "strong",
            say: "Whatever's left, or most of it. They've got an ace and a bad feeling, and the ace wins that argument.",
          },
          {
            act: "bet",
            say: "In a small pot, that's a lot of money for ace-ten to call. Closer to the pot does better.",
          },
          {
            act: "call",
            grade: "strong",
            say: "Top pair, top kicker, and the pot's laying you a good price. They can have worse aces and mean it.",
          },
          {
            act: "raise",
            say: "A worse ace may pay. If there isn't much left, go ahead, and otherwise a call's enough.",
          },
          {
            act: "fold",
            say: "Only for a big raise out of nowhere in a small pot. Otherwise you've got too good a hand.",
          },
        ],
      },
    },
    whatIf: [
      {
        ask: "What if you have [Qd Qc] instead?",
        think:
          "Check the flop. The aces that were paying you are now beating you, and tens will only stand one bet. You'd like a small pot and a showdown. One card is the difference between three streets and one.",
      },
      {
        ask: "What if they'd reraised you before the flop, and you'd called?",
        think:
          "Call their bets instead of making your own. A stranger's reraise is a strong range, and you're ahead of kings and queens, who are now unhappy. Let them bet once before they work it out.",
      },
    ],
  },
  again: [
    { holds: { SB: "Tc Td" } },
    {
      holds: { SB: "8c 8h" },
      luck: "A set of eights. You were always going to lose this one, and probably most of your chips. Against a stranger who called a reraise, there are several aces you beat for every set.",
    },
  ],
};

const shortKings: StackSetup = {
  id: "short-kings-reraised",
  title: "Don't wait to see if an ace comes",
  level: 2,
  tests: ["4-bet", "commitment", "population-read"],
  spot: {
    id: "stack.short-kings-reraised",
    hero: "UTG",
    cards: "Kh Kd",
    stack: 120,
    villains: {
      CO: { type: "unknown", notes: "Bought in short a few hands ago. First reraise so far." },
    },
    line: { pre: "UTG raise 10, CO raise 30" },
  },
  holds: { CO: "Qs Qc" },
  runout: "Td 7s 3c 5h 2c",
  coach: {
    about:
      "Kings, sixty big blinds, and a reraise from somebody you know nothing about. A little voice says call, see a flop, and if there's no ace, then get it in. Think about what that does to queens and ace-king, the two hands that would pay you right now.",
    plan: "All in, or a raise that means it. If you did call, the money still goes in on nearly any flop: there's $63 in the pot and $90 behind, and you're not folding kings for one and a half pots.",
    streets: {
      pre: {
        they: "Strangers don't reraise lightly. Aces, queens, jacks now and then, and ace-king. Aces are about a third of it. The rest is behind you and doesn't think so.",
        want: "Queens to call it off before a flop can change their mind, and ace-king to do the same before one can help it.",
        choices: [
          {
            act: "raise",
            grade: "strong",
            say: "Queens call. Ace-king calls. Aces call too, and that's the price of having the second-best hand in poker.",
          },
          {
            act: "call",
            grade: "fine",
            say: "An ace flops better than one time in five, and then you either pay off ace-king or let queens off the hook. You still make money. It's just the slow road to the same place.",
          },
          {
            act: "fold",
            grade: "leak",
            say: "If they've got aces, they've got aces. There are six ways to have those, and more ways to have something you beat.",
          },
        ],
      },
      flop: {
        they: "Queens and jacks that love this flop, aces that love it more, and ace-king that missed.",
        want: "The rest of the money in. Ten-high is as good as it gets for kings.",
        choices: [
          {
            act: "check",
            grade: "strong",
            say: "Good, if you're calling. They nearly always bet the big pairs here, and ace-king may have a go.",
          },
          {
            act: "bet",
            grade: "strong",
            say: "Any size, since it all goes in. Smaller lets ace-king make a mistake too.",
          },
          {
            act: "call",
            grade: "strong",
            say: "Yes. There's no flop you'd like better than this one.",
          },
          { act: "raise", grade: "strong", say: "All in. Queens aren't folding now." },
          {
            act: "fold",
            grade: "leak",
            say: "You're worried about aces, and they're real, and you still beat most of it with $90 behind.",
          },
        ],
      },
      turn: {
        they: "The same big pairs. Five was nobody's card.",
        want: "Whatever's left.",
        choices: [
          {
            act: "check",
            grade: "fine",
            say: "They'll usually put it in for you. If they don't, make sure you bet the river.",
          },
          { act: "bet", grade: "strong", say: "The last of it. Queens are priced in and know it." },
          { act: "call", grade: "strong", say: "Yes, for whatever it is." },
          { act: "raise", grade: "strong", say: "If there's anything left, now." },
          {
            act: "fold",
            grade: "leak",
            say: "Most of your stack is in the middle, with kings, on a low board.",
          },
        ],
      },
      river: {
        they: "Queens, jacks, aces, or an ace-king that never got there.",
        want: "The last few dollars from queens.",
        choices: [
          {
            act: "check",
            grade: "fine",
            say: "There's not much left to win or lose. Queens would have called.",
          },
          {
            act: "bet",
            grade: "strong",
            say: "Put it in. They're calling with any pair at this price.",
          },
          { act: "call", grade: "strong", say: "The pot's enormous next to the bet." },
          { act: "raise", grade: "strong", say: "Sure. Finish it." },
          {
            act: "fold",
            grade: "leak",
            say: "One pair's all they've got too, most of the time. You have the better one.",
          },
        ],
      },
    },
    whatIf: [
      {
        ask: "What if you both have $400?",
        think:
          "Then calling and raising are close, and all in is out. $400 for one pair before the flop mostly hears from aces. Make it about $80, or call and play a careful pot. The rush came from the short stack, not from the kings.",
      },
      {
        ask: "What if it's the nit who reraised?",
        think:
          "With $120 it still goes in, but don't expect much from it. A nit has aces nearly as often as queens and ace-king together. Deeper, this is where kings start to hurt.",
      },
    ],
  },
  again: [
    { holds: { CO: "Ah Ks" } },
    {
      holds: { CO: "As Ac" },
      luck: "They had it. Kings into aces with sixty big blinds is a hand that plays itself, for everybody, every time. Say well played and top up.",
    },
  ],
};

const fourWaysTopPair: StackSetup = {
  id: "four-ways-top-pair",
  title: "Three customers, so charge like it",
  level: 2,
  tests: ["multiway", "equity-denial", "value-bet"],
  spot: {
    id: "stack.four-ways-top-pair",
    hero: "CO",
    cards: "Ad Kh",
    villains: {
      UTG: { type: "rec" },
      HJ: { type: "station" },
      BB: { type: "whale", notes: "Hasn't folded before a flop since the food came." },
    },
    line: {
      pre: "UTG call, HJ call, CO raise 14, BB call, UTG call, HJ call",
      flop: { cards: "Ks 8s 5d", acts: "BB check, UTG check, HJ check" },
    },
  },
  holds: { UTG: "Kc 9c", HJ: "8d 7d", BB: "9s 4s" },
  runout: "Ks 8s 5d 2h Jd",
  coach: {
    about:
      "You raised to thin the field and the field came along. Now it's four of you, $57 in the middle, and you've got top pair with the best kicker and nobody left to act behind you. \"Too many people\" is a reason to be careful on some boards. Today it's also three people who pay.",
    plan: "Bet about the pot. Spades and eights call too often to give them a cheap card, and the money's good. On a safe turn, bet again, and check who's still there. If the quiet ones start raising, listen.",
    streets: {
      flop: {
        they: "Any one of them has a pair or a draw about four times in ten. Put three of them together and somebody has something about four times in five. Usually it's an eight, a five, a worse king or two spades.",
        want: "All of that to pay, and none of it to see a spade for free.",
        choices: [
          {
            act: "check",
            grade: "leak",
            say: "Three people get a free card with a deck full of spades to look at. Checking to the raiser is just what people do, so it doesn't mean they've got nothing. It means nobody's told you they've got something.",
          },
          {
            act: "bet",
            size: [0, 0.45],
            grade: "fine",
            say: "Everybody comes. That's more money, and it's also three hands with a cheap shot at you.",
          },
          {
            act: "bet",
            size: [0.45, 0.85],
            grade: "strong",
            say: "Good. Worse kings and eights are in, and the total going in is large even if the bet isn't.",
          },
          {
            act: "bet",
            size: [0.85, 1.4],
            grade: "strong",
            say: "Loud, and right. These aren't people who fold an eight because it's expensive.",
          },
          {
            act: "bet",
            grade: "fine",
            say: "They do call too much, so it makes money. But fives and most of the eights finally leave at this price, and those were paying you. What's left is kings, big draws, and the hand you don't want to see.",
          },
          {
            act: "call",
            say: "Depends who. From the whale, sure. From the rec or the station a check-raise is two pair or a set a lot of the time, and you want a good price.",
          },
          {
            act: "fold",
            say: "Against the station it's right. Against the other two it's close, and folding is the cheap side of close.",
          },
          {
            act: "raise",
            say: "Putting it all in against somebody who checked and then raised four ways. A king with a worse kicker does this now and then. It's now and then.",
          },
        ],
      },
      turn: {
        they: "Whoever called likes something: eights, fives, worse kings, spades. A deuce helped none of it.",
        want: "Another big one, with a flush draw or two still paying.",
        choices: [
          {
            act: "check",
            grade: "leak",
            say: "You dodged the spades once and now they get a free go. This is the card you were hoping for.",
          },
          {
            act: "bet",
            size: [0, 0.45],
            grade: "fine",
            say: "They call and so they should. The pot's big, and so is the discount.",
          },
          {
            act: "bet",
            grade: "strong",
            say: "Still the best hand, by a distance, and they still don't like folding.",
          },
          {
            act: "call",
            say: "Against a single bet, fine. When somebody check-raises a crowd on the turn, one pair has usually had its day.",
          },
          {
            act: "fold",
            say: "To a raise, from anybody but the whale, that's a sound fold. To an ordinary bet you're too good.",
          },
          {
            act: "raise",
            say: "Over a bet from the whale, all right. Over a raise from the others, no.",
          },
        ],
      },
      river: {
        they: "The spades missed. Eights, worse kings, a jack or two that turned up.",
        want: "The last bet from a worse king. That's the best customer you'll have all night.",
        choices: [
          {
            act: "check",
            grade: "leak",
            say: "You did the dangerous part and skipped payday. King-nine was calling.",
          },
          {
            act: "bet",
            size: [0, 0.4],
            grade: "fine",
            say: "They look you up and you win. A king would have stood more.",
          },
          {
            act: "bet",
            grade: "strong",
            say: "Yes. No draw left to be afraid of, and pairs all round the table.",
          },
          {
            act: "call",
            facing: "bet",
            say: "The whale, yes. The station betting into three people on the end is a hand. Look at who it is before you look at your cards.",
          },
          {
            act: "fold",
            say: "Reasonable against a raise, or against the station. Not against one of the whale's adventures.",
          },
          {
            act: "call",
            grade: "leak",
            say: "Someone called you down and then raised the river. That's two pair at the least.",
          },
          {
            act: "raise",
            say: "One pair doesn't raise rivers in a crowd. Calling is brave enough.",
          },
        ],
      },
    },
    whatIf: [
      {
        ask: "What if you're in the big blind, and first to act on this flop?",
        think:
          "Still bet, and a bit more carefully: three people haven't said anything yet. Last to act, you'd heard three checks. That isn't a promise, but nobody's still waiting to speak, and that's worth a lot in a crowd.",
      },
      {
        ask: "What if it's only you and the rec?",
        think:
          "Bet two-thirds of the pot and go for three streets. You win the hand more often, and there's less to win. With three callers the first bet does the work that takes three bets heads-up.",
      },
    ],
  },
  again: [
    { holds: { UTG: "7s 6s", HJ: "Kd 6d", BB: "Ah 8c" } },
    {
      holds: { UTG: "Qc 9c", HJ: "8h 5h", BB: "As 3s" },
      luck: "The station had two pair. Four ways, somebody has it more often than it feels. Bet for value, get raised or called by the wrong person, and lose one hand: it's still the right bet against all three.",
    },
  ],
};

const smallFlushLimped: StackSetup = {
  id: "small-flush-limped",
  title: "Collect before the fourth one comes",
  level: 3,
  tests: ["reverse-implied-odds", "multiway", "limp"],
  spot: {
    id: "stack.small-flush-limped",
    hero: "BTN",
    cards: "8d 7d",
    stack: 240,
    villains: {
      HJ: { type: "rec" },
      BB: { type: "station", notes: "Called two streets earlier with just the king of a suit." },
    },
    line: {
      pre: "HJ call, BTN call",
      flop: { cards: "Kd Jd 3d", acts: "BB check, HJ check" },
    },
  },
  holds: { BB: "Jh 9h", HJ: "Kc Td" },
  runout: "Kd Jd 3d 5s 4d",
  coach: {
    about:
      "You limped and flopped a flush. A small one, with an eight, in a $7 pot, against two people who'll call with a single diamond. Your hand is very good today and could be very ordinary in two cards' time.",
    plan: "Bet more than you'd think: the pot or over it on the flop, and the pot again on a safe turn. If a fourth diamond comes, stop. Check it down and fold to real money.",
    streets: {
      flop: {
        they: "Kings, jacks, a three, and lone diamonds, on top of a lot of nothing. A made flush bigger than yours is possible and rare: there are only so many diamonds left.",
        want: "Payment from kings, jacks and single diamonds while you're beating all of them.",
        choices: [
          {
            act: "check",
            grade: "leak",
            say: '"Let them catch up." The card that lets them catch up is a diamond, and it lets them past.',
          },
          {
            act: "bet",
            size: [0, 0.8],
            grade: "fine",
            say: "You're charging for the draw, just not much. $3 to try for a bigger flush is a bargain they'll take all night.",
          },
          {
            act: "bet",
            grade: "strong",
            say: "Kings and jacks call, and anybody holding one big diamond calls. In a $7 pot, over the pot is still only a few chips.",
          },
          {
            act: "raise",
            say: "Fine once. If the money's getting serious on this flop, ask yourself how many flushes are smaller than an eight.",
          },
          {
            act: "call",
            grade: "strong",
            say: "Good. You've got a real hand and there's no need to play for everything with a small flush.",
          },
          {
            act: "fold",
            grade: "leak",
            say: "Bigger flushes exist. Kings, jacks and single diamonds exist far more.",
          },
        ],
      },
      turn: {
        they: "Safe card. Whoever's here has a king, a jack or one diamond, and thinks that's plenty.",
        want: "The biggest bet of the hand, now, because next street it might not be yours to make.",
        choices: [
          {
            act: "check",
            grade: "leak",
            say: "One card to come, seven diamonds they'd like to see, and you didn't charge for it.",
          },
          {
            act: "bet",
            size: [0, 0.8],
            grade: "fine",
            say: "Some money in. A lone ace of diamonds gets a very fair price to beat you.",
          },
          {
            act: "bet",
            grade: "strong",
            say: "Pot, or more. They call with one diamond, and about five times in six it doesn't get there.",
          },
          {
            act: "call",
            grade: "strong",
            say: "Fine. They can be betting a king, two pair or a flush of their own, and you beat most of that.",
          },
          {
            act: "raise",
            say: "Over a bet, good: kings pay and single diamonds pay. Over a raise, slow down. Your flush is near the bottom of the pile.",
          },
          {
            act: "fold",
            say: "Rarely. If the station has raised big, it's a flush, and probably not a smaller one.",
          },
        ],
      },
      river: {
        they: "It's all about the last card. On a blank, kings and jacks and busted diamonds. If there are four diamonds out there, anybody holding the ace, queen, ten or nine of them has you beat, and those are the cards they were calling with.",
        want: "One more bet on a blank. A free showdown on a diamond.",
        choices: [
          {
            act: "check",
            say: "With four diamonds on the board, just right. On a blank, you've got a flush and two callers and you let them go.",
          },
          {
            act: "bet",
            size: [0, 0.4],
            say: "On a blank it's a start, and you can go bigger. With a fourth diamond, a small one isn't terrible, it's just not worth much: the better flushes call too.",
          },
          {
            act: "bet",
            say: "On a blank, yes, bet the pot. With four diamonds out there, this is a leak: a king thinks about it, and a ten of diamonds doesn't have to.",
          },
          {
            act: "fold",
            say: "With the fourth diamond out there, a real bet means one bigger than yours. On a blank, a flush doesn't fold.",
          },
          {
            act: "call",
            say: "On a blank, happily. With four diamonds showing, only if it's tiny. It's hard to throw away a flush, and everybody at the table knows it.",
          },
          {
            act: "raise",
            say: "On a blank you can raise a bet. On four diamonds, you'd be raising with something near the worst flush there is.",
          },
        ],
      },
    },
    luck: "The fourth diamond came, and the ten that had been tagging along got there. That's about one river in six. If you'd got your bets in early and then checked, you did all you could: paid while you were ahead, cheap when you weren't.",
    whatIf: [
      {
        ask: "What if you have [Ad 9d] instead?",
        think:
          "Then the fourth diamond is good news, because everybody with a ten or a queen of them pays you. Bet the flop, the turn, and that river, for as much as they'll stand. Being able to like every card is what the ace is worth.",
      },
      {
        ask: "What if the pot had been raised and it was only you and the station?",
        think:
          "Bet the same way, with less worry. One person has a bigger diamond much less often than two, and a normal-sized pot means you don't have to overbet to make the hand worth something.",
      },
    ],
  },
  again: [
    { runout: "Kd Jd 3d 5s 9c" },
    { holds: { BB: "Js 3s", HJ: "Ad Tc" }, runout: "Kd Jd 3d 5s 2h" },
  ],
};

const queensTwoCallers: StackSetup = {
  id: "queens-two-callers",
  title: "One of them pays, one of them warns",
  level: 3,
  tests: ["read", "nit", "station"],
  spot: {
    id: "stack.queens-two-callers",
    hero: "HJ",
    cards: "Qd Qc",
    villains: {
      CO: {
        type: "nit",
        notes: "Has raised one flop all night. It was a set, and they said so first.",
      },
      BB: { type: "station" },
    },
    line: {
      pre: "HJ raise 10, CO call, BB call",
      flop: { cards: "Tc 6s 2d", acts: "BB check" },
    },
  },
  holds: { CO: "6h 6d", BB: "Th 9h" },
  runout: "Tc 6s 2d 7h 3s",
  coach: {
    about:
      "Queens on a ten-high board with two people in. One calls with everything and one calls with very little. So the same bet does two jobs: it makes money from the first and asks a question of the second.",
    plan: "Bet two-thirds of the pot or more, sized for the station. If the nit goes away, keep betting. If the nit calls, take one more careful look at every street after. If the nit raises, fold and don't mention it again.",
    streets: {
      flop: {
        they: "The station has tens, sixes, any pair, or nothing and a good feeling. The nit has pocket pairs, ace-high hands that are leaving, jacks, and three small sets that fit this board: tens, sixes and deuces, about one time in eight.",
        want: "A ten or a six to pay. The nit's pairs to fold, call once, or tell you the bad news early.",
        choices: [
          {
            act: "check",
            grade: "leak",
            say: "If you check, the nit only bets when you'd rather they didn't. The station's pair sees a free card in the meantime.",
          },
          {
            act: "bet",
            size: [0, 0.45],
            grade: "fine",
            say: "Money in, a bit less than was there. The person you're charging doesn't read the label.",
          },
          {
            act: "bet",
            grade: "strong",
            say: "Pick the size for the person who pays. That's the station, every time.",
          },
          {
            act: "fold",
            facing: "raise",
            grade: "strong",
            say: "If it's the nit, they've raised one flop all night and told you what it was. If it's the station, they don't raise to be sociable either. It's still cheap.",
          },
          {
            act: "fold",
            say: "Close, if the nit's the one betting: a bet can still be jacks, and a small one is worth a look. Later in the hand it gets easier.",
          },
          {
            act: "call",
            facing: "raise",
            grade: "leak",
            say: "You're drawing to two queens, near enough, and there are two more bets behind this one.",
          },
          {
            act: "call",
            say: "One look is fine. Queens beat jacks and nines, and that's part of what a nit bets. If they bet again, it mostly isn't.",
          },
          {
            act: "raise",
            facing: "raise",
            grade: "leak",
            say: "The hands that wanted to hear from you have already spoken. This only finds the sets.",
          },
          {
            act: "raise",
            say: "It gets a lot of money in against the station, and it gets the nit's jacks to fold and their sets to stay. A check that turned into a big pot is a lot to ask of one pair.",
          },
        ],
      },
      turn: {
        they: "Count who's left. The station alone is still tens, sixes and nonsense. If the nit called, a third or more of what they have is a set, and the rest is jacks and other pairs that are about to give up.",
        want: "Value from the station. As little as possible going to the nit.",
        choices: [
          {
            act: "check",
            say: "Sensible with the nit still in: a check costs you little and saves a lot. If it's only the station, you've given away your best street.",
          },
          {
            act: "bet",
            say: "Station only: yes, big. With the nit along too, half the pot is about even with checking, and you're finished if they do anything but fold.",
          },
          {
            act: "fold",
            say: "Nobody here bets or raises the turn for fun. You've got one pair and two honest people. Unless it's very cheap, that's the end of it.",
          },
          {
            act: "call",
            say: "Against a small bet from the station, once. Against the nit, you're buying a ticket to the river bet as well.",
          },
          {
            act: "raise",
            say: "There are two players at this table who don't bluff, and you've found a way to raise one of them.",
          },
        ],
      },
      river: {
        they: "The station has the pair they started with. The nit, if they've called and called, has a set much more than half the time. If they've been checking, they've got nothing they're proud of.",
        want: "A last bet from the station's ten, but only if the nit has gone or gone quiet.",
        choices: [
          {
            act: "check",
            say: "Best when the nit has paid two streets. When it's only the station, or everybody checked the turn, there's a ten waiting to call you.",
          },
          {
            act: "bet",
            say: "Against the station, or after a quiet turn, very good. Into a nit who's called twice, you're paying them.",
          },
          {
            act: "fold",
            say: "River money from a nit or a station. Pick either, and it's the same fold, unless the price is a joke.",
          },
          {
            act: "call",
            say: "You'd need one of these two to be bluffing. Think about which one. Only a tiny bet into a big pot makes this right.",
          },
          {
            act: "raise",
            grade: "leak",
            say: "Hands that bet here aren't folding, and they aren't worse.",
          },
        ],
      },
    },
    luck: "The nit had sixes full of confidence, and the station had a ten that was ready to pay you all night. If you bet and then got out when the nit spoke up, that's the best this deal had in it.",
    whatIf: [
      {
        ask: "What if the nit had folded before the flop?",
        think:
          "Then forget the careful part. Three big bets into the station, and slow down only if they raise. One tight caller takes a three-street hand and makes it a one-street hand.",
      },
      {
        ask: "What if the nit just calls, and the river pairs the ten?",
        think:
          "Check. You might think fewer tens is good news, and with the station alone it would be. But the hand you're worried about is a set, and it just became a full house.",
      },
    ],
  },
  again: [{ holds: { CO: "Jh Jd", BB: "Ts 8s" } }, { holds: { CO: "9s 9c", BB: "Ah 6c" } }],
};

const shortTopPairRaise: StackSetup = {
  id: "short-top-pair-raise",
  title: "Sixty big blinds makes it a big hand",
  level: 2,
  tests: ["effective-stack", "rec", "kicker"],
  spot: {
    id: "stack.short-top-pair-raise",
    hero: "BTN",
    cards: "As Js",
    stack: 120,
    villains: {
      CO: {
        type: "rec",
        notes: "Bets their draws. Called off a stack with one on the flop earlier.",
      },
    },
    line: {
      pre: "CO raise 10, BTN call",
      flop: { cards: "Jh Th 4d", acts: "CO bet 15" },
    },
  },
  holds: { CO: "Ah 9h" },
  runout: "Jh Th 4d 6c 3s",
  coach: {
    about:
      "Top pair, top kicker, on a board full of draws, with $110 left. With $400 you'd call and see what happens. With $110 there aren't enough bets left for the clever version, and the next card could be a heart, a queen, a king, an eight or a nine.",
    plan: "Raise, to $45 or more, and put the rest in on the turn. All in now is fine too. If you just call, then bet big the first time they check. Folding isn't part of this one.",
    streets: {
      flop: {
        they: "More than a third of it is a strong jack or an overpair. The rest is tens, small pairs, ace-high, and a tenth of it big draws. You're ahead of about four in five of it, and a lot of what you beat is one card away.",
        want: "Hearts and tens to put their money in now, when it's still a favour to you.",
        choices: [
          {
            act: "raise",
            size: [0, 0.4],
            grade: "fine",
            say: "A raise, so that's most of the job. It still gives a flush draw a price it's glad to pay.",
          },
          {
            act: "raise",
            grade: "strong",
            say: "$47, say: that leaves $63 in front of you and nearly twice that in the middle. The turn bet makes itself, whatever falls.",
          },
          {
            act: "call",
            facing: "bet",
            grade: "fine",
            say: "Nearly as good on paper, because they'll often bet again. You're letting the draws see a card for $15, and about twenty cards make the turn uncomfortable.",
          },
          {
            act: "call",
            grade: "strong",
            say: "They want it all in and so do you. Hearts do this, and so do king-jack and queen-jack.",
          },
          {
            act: "fold",
            grade: "leak",
            say: "They could have aces. They bet draws too, you've seen it, and you've got the best jack there is.",
          },
        ],
      },
      turn: {
        they: "The six changed nothing. Draws are still draws, one card worse off, and tens are still hoping.",
        want: "The rest of it, now, while hearts still have one card to dream about.",
        choices: [
          {
            act: "check",
            say: "They checked because they're drawing or worried. Either way you've let them see the river for nothing.",
          },
          {
            act: "bet",
            size: [0, 0.45],
            grade: "fine",
            say: "Better than a check. A flush draw calls that with a smile.",
          },
          {
            act: "bet",
            grade: "strong",
            say: "Pot or all in, there isn't much between them any more. A ten calls and a draw calls, and you're a long way ahead of both.",
          },
          {
            act: "raise",
            grade: "strong",
            say: "The rest goes in. They bet draws, and there's one card to come.",
          },
          {
            act: "call",
            grade: "strong",
            say: "Fine, there's not much left either way. Just don't fold the river.",
          },
          {
            act: "fold",
            grade: "leak",
            say: "Nothing changed on that card, and you had the best hand most of the time before it.",
          },
        ],
      },
      river: {
        they: "The hearts missed. A ten, a worse jack, or a busted draw that might take one swing.",
        want: "The last of the money from a ten. The busted draws can only bluff, so a bet from them is welcome too.",
        choices: [
          {
            act: "check",
            grade: "fine",
            say: "You win it nearly always. A ten was good for a bit more.",
          },
          {
            act: "bet",
            grade: "strong",
            say: "Everything missed, and that's what they'll tell themselves you're doing. Bet what's left.",
          },
          {
            act: "call",
            grade: "strong",
            say: "Every draw missed and they bet draws. You're not folding for what's left.",
          },
          {
            act: "raise",
            say: "Only if there's something left to raise. Worse jacks may pay it.",
          },
          {
            act: "fold",
            grade: "leak",
            say: "That's the fold a missed flush draw is praying for.",
          },
        ],
      },
    },
    whatIf: [
      {
        ask: "What if you both have $300 instead of $120?",
        think:
          "A raise is still good, but a small one, and you'd rather not see it come back bigger. When a rec puts in $290 on this flop it's a set, two pair or a monster draw. At $110 it's any of those, or a jack.",
      },
      {
        ask: "What if you have [Kh Qh] on this flop?",
        think:
          "All in, gladly. A flush draw and an open-ended straight draw is ahead of a pair of jacks without having a pair at all. You'd also win some without a showdown.",
      },
    ],
  },
  again: [
    { holds: { CO: "Kc Jc" } },
    {
      holds: { CO: "Qs Qd" },
      luck: "An overpair, this time. At sixty big blinds you go broke with top pair against queens and you get paid by tens, jacks and hearts. There are more of the second kind.",
    },
  ],
};

const deepBroadway: StackSetup = {
  id: "deep-broadway",
  title: "You need a big bet to get a bigger one",
  level: 1,
  tests: ["deep", "geometric", "nut-advantage"],
  spot: {
    id: "stack.deep-broadway",
    hero: "HJ",
    cards: "Qc Jc",
    stack: 400,
    villains: {
      BB: { type: "rec", notes: "Doesn't fold two pair. Told the table so, and it's been true." },
    },
    line: {
      pre: "HJ raise 10, BB call",
      flop: { cards: "Kh Td 4c", acts: "BB check, HJ bet 15, BB call" },
      turn: { card: "As", acts: "BB check" },
    },
  },
  holds: { BB: "Ad Tc" },
  runout: "Kh Td 4c As 7h",
  coach: {
    about:
      "The ace just made you the best straight there is, and it's also a card they love. The problem is the arithmetic: $51 in the pot and $375 behind. Bet half the pot twice and you'll win about $77 more with the nuts.",
    plan: "Bet the pot or more on the turn: $75 makes it $201 with $300 behind. Then bet the pot or shove on the river. They only pay a big river if there's been a big turn.",
    streets: {
      turn: {
        they: "Tens, kings and little pairs, and about three in ten with something that likes this card: a new ace, king-ten, ace-ten, ace-king now and then. Nobody can beat you, and the only tie is another queen-jack.",
        want: "Two pair to build the pot with you, and one pair to come along for one more.",
        choices: [
          {
            act: "check",
            grade: "leak",
            say: "The ace scared you into being sneaky. They like aces. You had two streets to win $375 and now you have one.",
          },
          {
            act: "bet",
            size: [0, 0.3],
            grade: "leak",
            say: "It keeps everybody in, and everybody stays small. The river pot won't be worth the hand you've got.",
          },
          {
            act: "bet",
            size: [0.3, 0.85],
            grade: "fine",
            say: "A sound bet with a medium hand. With this hand and this much behind, it leaves you needing a river bet of two or three times the pot.",
          },
          {
            act: "bet",
            grade: "strong",
            say: "An ace pays, a king mostly pays, and two pair raises. The worst thing that happens is a pair of tens folds, and it was going to fold the river.",
          },
          {
            act: "raise",
            grade: "strong",
            say: "They've got two pair or a set. You know how they feel about two pair.",
          },
          {
            act: "call",
            grade: "fine",
            say: "You're not losing. The board pairing on the river is the one thing that could go wrong, so why wait for it?",
          },
          {
            act: "fold",
            grade: "leak",
            say: "Ten, jack, queen, king, ace. That's as high as they go.",
          },
        ],
      },
      river: {
        they: "Aces, kings, and the two pairs made from them. Nothing that could pass you got there.",
        want: "All of it, from ace-ten or king-ten. One pair pays something too.",
        choices: [
          {
            act: "check",
            grade: "leak",
            say: "With the nuts and position, there's nobody left to bet but you.",
          },
          {
            act: "bet",
            size: [0, 0.45],
            grade: "leak",
            say: "They'd have called three times that. You'll be told what they had, and it'll hurt.",
          },
          {
            act: "bet",
            size: [0.45, 0.8],
            grade: "fine",
            say: "Solid, and you'll be paid. Two pair would have gone a lot further.",
          },
          {
            act: "bet",
            size: [0.8, 9],
            grade: "strong",
            say: "Big. You lose a few kings and gain a stack each time they have two pair. That trade's worth making.",
          },
          {
            act: "raise",
            grade: "strong",
            say: "Everything. A straight can't be beaten here and two pair can't fold.",
          },
          {
            act: "call",
            facing: "raise",
            grade: "strong",
            say: "Of course. The very worst case is you split it.",
          },
          {
            act: "call",
            say: "If you could still raise, that was a present to them. If not, enjoy it.",
          },
          { act: "fold", grade: "leak", say: "Not possible. You have the nuts." },
        ],
      },
    },
    whatIf: [
      {
        ask: "What if you'd both started with $120?",
        think:
          "Then there's $95 behind and the job's easy: half the pot now, the rest on the river. Nobody has to do anything strange. Big hands need big bets only when there's a big stack to win.",
      },
      {
        ask: "What if the river is the [Ts], pairing the board?",
        think:
          "Now slow down. Ace-ten and king-ten were the hands you built the pot for, and both just filled up: about a dozen ways between them, if they called the turn. What's left to pay you is ace-king and a lone ace, looking at a paired board. Bet something they'd call, a third to a half of the pot. If you get raised, it isn't the easy call it was a card ago.",
      },
    ],
  },
  again: [
    { holds: { BB: "Kd Ts" } },
    {
      holds: { BB: "9h 9d" },
      luck: "They had nines and lost interest when the ace came. Nobody was paying a big bet or a small one. The turn size is for ace-ten, and you don't get to see which one you're up against first.",
    },
  ],
};

const deepAces: StackSetup = {
  id: "deep-aces",
  title: "Aces are still only one pair",
  level: 3,
  tests: ["pot-control", "deep", "reg"],
  spot: {
    id: "stack.deep-aces",
    hero: "CO",
    cards: "As Ac",
    stack: 400,
    villains: {
      BTN: {
        type: "reg",
        notes: "Raised a flop earlier with a draw, then checked when it missed.",
      },
    },
    line: { pre: "CO raise 10, BTN call", flop: { cards: "Js Td 6h", acts: "" } },
  },
  holds: { BTN: "6c 6d" },
  runout: "Js Td 6h 3c 8s",
  coach: {
    about:
      "Aces, and they called, and it's a pretty good flop. It's also $23 in the pot with $390 behind, you act first, and the other person knows what they're doing. You're winning. The question is how big a pot you're winning in.",
    plan: "Two bets, in the half-pot to pot range, then slow right down. Aces are worth about that much here. If they raise the flop, one call at a fair price is the most. If they raise later, or make it for stacks, let them have it.",
    streets: {
      flop: {
        they: "Tens, sixes, small pairs, jacks, queen-jack and ace-jack, straight draws like queen-nine and nine-eight. Two pair and sets are about one hand in ten. You're ahead of about nine in ten, and plenty of those can catch you.",
        want: "Calls from jacks, tens and draws, without inviting everything to the party.",
        choices: [
          {
            act: "check",
            grade: "fine",
            say: "Not weak, just quiet. They'll bet some of the time and you call. You do give nine-eight a free card when they don't.",
          },
          {
            act: "bet",
            size: [0, 0.35],
            grade: "fine",
            say: "Gets called by everything, and the draws like the price. It keeps the pot where you want it, at least.",
          },
          {
            act: "bet",
            size: [0.35, 1.8],
            grade: "strong",
            say: "Jacks, tens and straight draws all call. One good bet while there's plenty behind you in value.",
          },
          {
            act: "bet",
            grade: "leak",
            say: "Far too much. Tens fold, sets don't, and you've used aces to find out.",
          },
          {
            act: "call",
            say: "One raise on this board can be a draw, and you've seen them do it. Call once if the price is decent, then be ready to give up on a bad turn.",
          },
          {
            act: "fold",
            facing: "raise",
            say: "A bit soon against somebody who raises draws, and not a disaster. There's a lot of money still to come that you'd be guessing for.",
          },
          {
            act: "raise",
            say: "Fine against a small bet. If it means playing for $390 with one pair, the hands that say yes are sets and jack-ten.",
          },
          {
            act: "fold",
            grade: "leak",
            say: "One bet, and you have aces. Careful isn't the same as scared.",
          },
        ],
      },
      turn: {
        they: "The three's a blank. If they've called, it's jacks, tens and draws, with a set or jack-ten tucked in now and then.",
        want: "One more bet from a jack. After that you've had what aces can expect.",
        choices: [
          {
            act: "check",
            grade: "strong",
            say: "Good, especially if you've already been called once. It keeps the pot small, and it lets a missed draw bet at you.",
          },
          {
            act: "bet",
            size: [0, 1.1],
            grade: "strong",
            say: "Also good. Half the pot or so gets jacks and draws to pay while they can still improve.",
          },
          {
            act: "bet",
            grade: "fine",
            say: "Building a pot you won't enjoy. A reg folds tens to that and raises the hands you're afraid of.",
          },
          {
            act: "fold",
            facing: "raise",
            grade: "strong",
            say: "A turn raise, this deep, from a reg. Aces beat a draw or two in there and lose to the point of it. $300 is a lot to pay to be sure.",
          },
          {
            act: "call",
            facing: "bet",
            grade: "strong",
            say: "One ordinary bet, and you're still ahead of most of it.",
          },
          {
            act: "raise",
            say: "It says you'd like to play for everything. With one pair, you wouldn't.",
          },
          {
            act: "call",
            say: "A raise needs a very good price, and the river bet is coming right behind it.",
          },
          { act: "fold", say: "To one bet, too early." },
        ],
      },
      river: {
        they: "Queen-nine and nine-seven just got there, eights improved a little, and missed bluffs are thin on the ground. Jacks and tens are still most of what got this far.",
        want: "A small bet called by a jack, or a cheap showdown.",
        choices: [
          {
            act: "check",
            grade: "strong",
            say: "Fine. You lose a small bet from a jack and never have to face a raise on an ugly card.",
          },
          {
            act: "bet",
            size: [0, 0.42],
            grade: "strong",
            say: "Small enough for a jack to pay, and small enough that folding to a raise doesn't sting.",
          },
          {
            act: "bet",
            size: [0.42, 0.9],
            grade: "fine",
            say: "Some jacks still call. The straights and sets always do. It's getting thin.",
          },
          {
            act: "bet",
            grade: "leak",
            say: "A big bet with one pair on jack-ten-eight. Ask who calls, and ask who hopes you'll do it.",
          },
          {
            act: "fold",
            facing: "raise",
            grade: "strong",
            say: "Aces were good for three streets of thinking. A river raise is a straight or a set.",
          },
          {
            act: "call",
            facing: "raise",
            grade: "leak",
            say: '"But I have aces." They worked that out on the flop, and they raised anyway.',
          },
          {
            act: "call",
            say: "If it's small, or you've shown weakness and they've bet a missed draw, call. If it's big, a third of it is bluffs at best, and usually less.",
          },
          {
            act: "fold",
            say: "To a big bet, that's fine and hard to do. To a small one, you're beating enough.",
          },
          {
            act: "raise",
            say: "You'd be bluffing with aces. It might even work on two pair. It isn't something to do on purpose.",
          },
        ],
      },
    },
    luck: "They flopped a set of sixes. With this much behind, that's the exact hand that wins a whole stack from aces. If you lost two or three medium bets, you beat most of the people who've ever been in this seat.",
    whatIf: [
      {
        ask: "What if you'd both started with $120?",
        think:
          "Then get it in. There's $110 behind a $23 pot, and jacks, draws and tens all go along with that. The set still beats you, and it wins $110 instead of $390. You don't change your mind about aces, you change it about stacks.",
      },
      {
        ask: "What if it's the whale on the button?",
        think:
          "Three big bets, deep or not. The whale puts in $200 with a ten. How much one pair is worth depends on what the other person thinks one pair is worth.",
      },
    ],
  },
  again: [{ holds: { BTN: "Jh 9h" } }, { holds: { BTN: "Th 9h" } }],
};

export const VALUE_2: readonly StackSetup[] = [
  whaleRaiseAceKing,
  whaleNinetyBehind,
  whaleFourStraight,
  maniacKingsBlind,
  maniacChecks,
  maniacBottomTwo,
  threeWayStraight,
  strangerAceKing,
  shortKings,
  fourWaysTopPair,
  smallFlushLimped,
  queensTwoCallers,
  shortTopPairRaise,
  deepBroadway,
  deepAces,
];

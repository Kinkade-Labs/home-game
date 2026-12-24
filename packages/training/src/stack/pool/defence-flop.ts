/** They bet or raise the flop: leads, check-raises, small bets, draws at a price. */
import type { StackSetup } from "../types";

const comboDraw: StackSetup = {
  id: "combo-draw-out-of-the-blind",
  title: "Eight-high, and the favourite",
  level: 3,
  tests: ["combo-draw", "semi-bluff", "reg"],
  spot: {
    id: "stack.combo-draw-out-of-the-blind",
    hero: "BB",
    cards: "8h 7h",
    villains: { BTN: { type: "reg" } },
    line: {
      pre: "BTN raise 10, BB call",
      flop: { cards: "9h 6c 2h", acts: "BB check, BTN bet 14" },
    },
  },
  holds: { BTN: "Kd Kc" },
  runout: "9h 6c 2h Qs 3d",
  coach: {
    about:
      "You have eight-high, and with two cards to come you're ahead of a pair of kings. Nine hearts and six more tens and fives: fifteen cards that make you a straight or a flush. So a bet from them doesn't have to push you anywhere.",
    plan: "Raise to about $45 to $70, or call. Both are good. Raise when you think they can fold ace-king, call when they can't fold anything. If you raise and get called, a good card means bet, and a blank means decide whether they'll fold before you fire.",
    streets: {
      flop: {
        they: "A reg opens nearly half their hands from there and bets this flop with a lot of them: big pairs, nines, ace-high, king-queen that missed. More than half has no pair.",
        want: "The hands with no pair to fold, and everybody else to put money in at a price where you don't mind being called.",
        choices: [
          {
            act: "raise",
            size: [0, 1.6],
            grade: "strong",
            say: "Ace-king has the better hand right now and will often fold it. If they call with a big pair, you still win more than half the time by the end. That's what a semi-bluff is supposed to look like.",
          },
          {
            act: "raise",
            grade: "fine",
            say: "You're even money at worst, so it's no disaster. But ace-king was folding to $50. All the extra does is pick out the hands that aren't.",
          },
          {
            act: "call",
            grade: "strong",
            say: "$14 to win $35, with fifteen cards to help you. It keeps their bluffs in and the pot small when you miss. You just have to win it by getting there.",
          },
          {
            act: "fold",
            grade: "leak",
            say: "The number that matters isn't eight-high. It's that over half the time, by the river, you'll have the best hand.",
          },
        ],
      },
      turn: {
        they: "If they've called a raise: overpairs, good nines, bigger flush draws. If it's been smaller than that, still plenty of ace-high.",
        want: "One of your fifteen cards. If this wasn't one, you've gone from a favourite to about one in three, and the price starts to matter.",
        choices: [
          {
            act: "check",
            say: "When you missed and they weren't folding, take the free card if they'll give you one.",
          },
          {
            act: "bet",
            say: "If you got there, yes, and big. If you missed, it's a second bluff: good against ace-high, poor against somebody who's already called a raise.",
          },
          {
            act: "call",
            say: "You have about one in three to hit with one card to come. Up to about half the pot is fine on price alone, and a bit more if they'll pay you on the river.",
          },
          {
            act: "fold",
            say: "Fine if you missed and the bet's close to the pot. Not if you got there, obviously.",
          },
          {
            act: "raise",
            say: "With the straight or the flush, get it in. With the draw it still works against hands that can fold. You need to know which ones those are.",
          },
        ],
      },
      river: {
        they: "If they called along the way, a pair they've grown attached to.",
        want: "If you made it, all of it. If you didn't, an honest answer to one question: would the hands they have now fold?",
        choices: [
          {
            act: "check",
            say: "If you missed and they've been calling, right. Eight-high loses, and it loses the least this way.",
          },
          {
            act: "bet",
            say: "Made it: bet big, regs do pay with overpairs. Missed: it's a bluff with a hand that can't win any other way, so it can be right, but not into someone who's called a raise and a bet.",
          },
          {
            act: "call",
            say: "With the straight or flush, at least call. With eight-high there's nothing you beat.",
          },
          {
            act: "fold",
            say: "Without a pair, yes. That's what missing looks like, and it was still a good hand to play.",
          },
          {
            act: "raise",
            say: "With a flush, or a straight when the board hasn't flushed: raise. Otherwise it's a very expensive story.",
          },
        ],
      },
    },
    luck: "Fifteen cards twice, and none of them came. That's a bit less than half the time. The pot you lost was one you'd play the same way again against kings, face up.",
    whatIf: [
      {
        ask: "What if it's the station who bets the $14?",
        think:
          "Call, don't raise. A station has a pair when they bet and won't fold it, so the best half of the raise is gone. You still have fifteen cards, and they'll still pay when one comes.",
      },
      {
        ask: "What if you have [Ah 4h]?",
        think:
          "Nine hearts instead of fifteen cards, though it's the best flush, and an ace is often good too. That's a hand to call with at this price. Raise it now and then. You don't get to be the favourite against kings any more.",
      },
    ],
  },
  again: [
    {
      holds: { BTN: "Ac Kd" },
      luck: "Ace-king, which was ahead of you and could be made to go away. If you raised, that's the hand you were raising. If you called and missed, that's the cost of the other good plan.",
    },
    {
      runout: "9h 6c 2h Td 3s",
      luck: "A ten on the turn, and the kings didn't enjoy it. It'll come in about half the time from here, so don't let one good ending make you think it's more.",
    },
  ],
};

const monotoneAces: StackSetup = {
  id: "monotone-aces-facing-a-shove",
  title: "Aces without a heart",
  level: 3,
  tests: ["monotone", "overpair", "commitment"],
  spot: {
    id: "stack.monotone-aces-facing-a-shove",
    hero: "SB",
    cards: "As Ac",
    stack: 260,
    villains: {
      CO: { type: "rec", notes: "Loves suited cards. Called $35 without looking at the clock." },
    },
    line: {
      pre: "CO raise 10, SB raise 35, CO call",
      flop: { cards: "Jh Th 8h", acts: "SB bet 40, CO allin" },
    },
  },
  holds: { CO: "Kh Qh" },
  runout: "Jh Th 8h 2d 3c",
  coach: {
    about:
      "Aces, in a re-raised pot, and you've put in $75 of your $260. Everything about that says you can't fold. Then look at the board, and look at your aces: neither of them is a heart.",
    plan: "Fold and keep the $185. It's a hand good players argue about, so run the count with me. If one of your aces were the heart, I'd be arguing on the other side.",
    streets: {
      flop: {
        they: "Made flushes, about half of it: king-queen, king-nine, ace-queen of hearts. Sets and two pair. Then one big heart with a pair or a straight draw, and an odd jack that lost its head.",
        want: "The truth about the price. $185 to win $337 needs 35%. Against flushes you have about 2%. Against sets, 17%. Against the big draws it's a coin flip. Mixed the way a rec shoves, it comes to about one in five.",
        choices: [
          {
            act: "fold",
            grade: "strong",
            say: "$75 gone and $185 saved. Aces have already done well to be an overpair here. You're not folding aces, you're folding one pair on the worst board there is for it.",
          },
          {
            act: "call",
            grade: "leak",
            say: "\"It's a re-raised pot and I have aces\" is true, and it's about before the flop. For the call to be right, about two in three of their hands would have to be draws. Recs call with those and shove when it's made.",
          },
        ],
      },
      turn: {
        they: "The money's in. Whatever they had, they have.",
        want: "The board to pair if they have a flush, or nothing at all if they were drawing.",
        choices: [
          { act: "check", say: "There's nothing left to decide." },
          { act: "bet", say: "There's nothing left to bet." },
          { act: "call", say: "Already done." },
          { act: "fold", say: "Too late to change it." },
        ],
      },
      river: {
        they: "Same hands, fully dealt.",
        want: "To see it.",
        choices: [
          { act: "check", say: "Turn them over." },
          { act: "bet", say: "No chips left to bet with." },
          { act: "call", say: "Done on the flop." },
          { act: "fold", say: "Done on the flop." },
        ],
      },
    },
    whatIf: [
      {
        ask: "What if you have [Ah As]?",
        think:
          "Now I'd call, but count it first. A fourth heart usually wins it for you. Usually: [Kh Qh] makes a straight flush when the nine comes. If they only do this with flushes and sets, you're under 30% and you needed 35%, so even this is a fold. Put a few two pairs in there and you're over it. Add some hands with one big heart and you're well over. The question used to be whether you could win. Now it's how often they shove without the flush.",
      },
      {
        ask: "What if you'd both started with $120?",
        think:
          "You'd have $45 left with $197 in the middle. That needs fewer than one in five, and short stacks shove more draws and more plain pairs too. Close your eyes and call. The fold only exists because there's a real stack to protect.",
      },
    ],
  },
  again: [
    { holds: { CO: "Jc Js" } },
    {
      holds: { CO: "Ah Qs" },
      luck: "One heart, a big one, and a straight draw to go with it. That was a coin flip, and folding aces to it will annoy you all week. It was one of the good cases. There are more of the bad ones.",
    },
  ],
};

const nitRaisesABet: StackSetup = {
  id: "nit-raises-a-bet",
  title: "Top pair, third best",
  level: 1,
  tests: ["multiway", "nit", "kicker"],
  spot: {
    id: "stack.nit-raises-a-bet",
    hero: "BB",
    cards: "Kd 7d",
    stack: 260,
    villains: {
      UTG: { type: "rec" },
      HJ: {
        type: "nit",
        notes: 'Folded a king face up to one bet earlier. Said it was "only a pair".',
      },
    },
    line: {
      pre: "UTG raise 8, HJ call, BB call",
      flop: { cards: "Kc 9h 4s", acts: "BB check, UTG bet 20, HJ raise 60" },
    },
  },
  holds: { UTG: "Ah Kh", HJ: "9c 9d" },
  runout: "Kc 9h 4s 7c 2s",
  coach: {
    about:
      "You flopped top pair. By the time it's your turn, someone has bet into two people and someone else, who folds kings for fun, has raised the bet. Your hand hasn't changed. What it's up against has.",
    plan: "Fold, quickly and cheerfully. You're $8 in. If you did call, be ready to give up two pair as well, because a set doesn't care that you improved.",
    streets: {
      flop: {
        they: "The rec bet into two people: a king, most likely a better one, or a big pair. The nit raised a bet, with you still to act. That's nines or fours, and hardly anything else. A nit would only call with ace-king.",
        want: "Out. You need to beat both of them, and you probably don't beat either.",
        choices: [
          {
            act: "fold",
            grade: "strong",
            say: "It's top pair and it isn't close. One bet and one raise in front of you is worth more than any card in your hand.",
          },
          {
            act: "call",
            grade: "leak",
            say: "$60 to win $105 looks like a price until you count what helps. Against a set, king-seven wins about one time in fifty. And the rec can still raise behind you.",
          },
          { act: "raise", grade: "leak", say: "The nit isn't raising to be talked out of it." },
        ],
      },
      turn: {
        they: "The same two. A nit who raised the flop bets the turn too, because that's what sets do.",
        want: "To stop, even if the card looks friendly.",
        choices: [
          {
            act: "check",
            grade: "strong",
            say: "Yes. There's no hand you want to grow this pot with.",
          },
          {
            act: "bet",
            grade: "leak",
            say: "Two pair feels like the moment you've been waiting for. The nit has been waiting with three of a kind.",
          },
          {
            act: "call",
            grade: "leak",
            say: "Even with two pair, you're looking for a very small piece of the deck. There's no price that covers it once the whole stack goes in.",
          },
          {
            act: "fold",
            grade: "strong",
            say: "If you improved and still folded, that's the best play anybody will make tonight, and nobody will see it.",
          },
          {
            act: "raise",
            grade: "leak",
            say: "All the money, with the second-best hand, against the least mysterious person in the room.",
          },
        ],
      },
      river: {
        they: "A set. If the nit has stopped betting, maybe a nervous ace-king, and your two pair does beat that.",
        want: "To get to the end without paying for it.",
        choices: [
          {
            act: "check",
            grade: "strong",
            say: "Good. If it was ace-king you win, and if it was a set you've stopped paying it.",
          },
          { act: "bet", grade: "leak", say: "Everything worse than you left two streets ago." },
          {
            act: "call",
            grade: "leak",
            say: "You know what they have. You've known since the flop, which is what makes this one hurt.",
          },
          { act: "fold", grade: "strong", say: "Right, and it was even righter earlier." },
          { act: "raise", grade: "leak", say: "No." },
        ],
      },
    },
    whatIf: [
      {
        ask: "What if you have [4h 4c]?",
        think:
          "Take your own two fours out of the count first. If the nit raises nothing but sets, that leaves nines, and you're drawing to one card: a set, and it's a fold. Now let them do it with ace-king one time in three, only that, and you're the favourite and it all goes in. That's how much one hand matters on a list this short. I'd want to have seen this nit raise something that isn't a set.",
      },
      {
        ask: "What if it's only the rec's $20, and the nit folded?",
        think:
          "Then you call. One person, one bet, and a rec bets worse kings, nines and tens here. You're not thrilled about the kicker, so it's a call and a careful turn. The raise was what made it a fold.",
      },
    ],
  },
  again: [{ holds: { UTG: "As Js", HJ: "4c 4d" } }],
};

const recCheckRaiseQueens: StackSetup = {
  id: "rec-check-raise-queens",
  title: "A lovely pair on a horrible board",
  level: 2,
  tests: ["board-texture", "overpair", "rec"],
  spot: {
    id: "stack.rec-check-raise-queens",
    hero: "HJ",
    cards: "Qc Qd",
    stack: 240,
    villains: {
      BB: { type: "rec", notes: "Calls with draws. The one check-raise you've seen was a set." },
    },
    line: {
      pre: "HJ raise 10, BB call",
      flop: { cards: "9h 8h 7c", acts: "BB check, HJ bet 15, BB raise 60" },
    },
  },
  holds: { BB: "Jh Ts" },
  runout: "9h 8h 7c 2d 3s",
  coach: {
    about:
      "Queens on nine-eight-seven are an overpair, the way a tent is a house. Betting was right. Then somebody who likes to call raised to $60, on a flop that fits a blind's hand far better than it fits yours.",
    plan: "Fold to the raise. If you call, you're calling to see one safe card at a safe price, and with $170 behind and a rec who likes their hand you rarely get either.",
    streets: {
      flop: {
        they: "Straights first: jack-ten offsuit and suited, ten-six, six-five. Then two pair, which this flop hands out for free, and sets. A pair with a straight draw now and then. The draws mostly just call.",
        want: "To lose $25. $45 to win $96 needs about one in three, and against what raises here queens win about one time in five, with more bills to come.",
        choices: [
          {
            act: "fold",
            grade: "strong",
            say: "It's the board you're folding to as much as the person. The same raise on queen-high or nine-four-deuce is a different hand.",
          },
          {
            act: "call",
            grade: "leak",
            say: "To see what? A heart, a jack, a ten, a six, a five or a paired board all make it worse. That's more than half the deck, and they bet again on the rest as well.",
          },
          {
            act: "raise",
            grade: "leak",
            say: "Now you'll find out for sure. Against a straight you win about one time in twenty-five, and the hands you do beat are the ones a big raise gets rid of.",
          },
        ],
      },
      turn: {
        they: "The same hands, betting faster. People who raise a flop like this don't slow down because a small card fell.",
        want: "Out, unless they've stopped.",
        choices: [
          { act: "check", say: "If they've checked, take the free card and thank them." },
          {
            act: "bet",
            say: "They checked after raising, so it might be a pair and a draw that got nervous. A bet's all right then. Just don't call a second raise.",
          },
          {
            act: "call",
            say: "If you only called the flop, this is most of what you have left, with one pair, on a board where a ten or a six in their hand is trouble. If you raised it, you're already in, and the last few dollars go too.",
          },
          {
            act: "fold",
            grade: "strong",
            say: "The flop call was the mistake, if there was one. This keeps it a small one.",
          },
          {
            act: "raise",
            grade: "leak",
            say: "Nothing they raised the flop with and bet the turn with is worse than queens often enough.",
          },
        ],
      },
      river: {
        they: "If they're still betting, a straight or two pair. If they've gone quiet, one pair or a draw that missed.",
        want: "A look at it, for nothing.",
        choices: [
          { act: "check", say: "Good if it's checked to you. Queens do win some of these." },
          { act: "bet", say: "Only after two checks from them, and small. A nine might call." },
          {
            act: "call",
            say: "The missed hearts are in there somewhere, but this is a person who calls with draws. The ones who raised had it already.",
          },
          { act: "fold", grade: "strong", say: "Yes. The story has been the same since the flop." },
          {
            act: "raise",
            grade: "leak",
            say: "There's no worse hand that raised the flop and calls you now.",
          },
        ],
      },
    },
    whatIf: [
      {
        ask: "What if the flop is [9h 4c 2s] and they make the same raise?",
        think:
          "Now it's nine-something, a pair in between, a set, and somebody trying it on. No straights, hardly any two pair. Queens call and don't mind. You're holding exactly the same cards, and the whole answer came from the other three.",
      },
      {
        ask: "What if you have [Qh Qd]?",
        think:
          "One heart helps a bit. They have fewer flush draws, and two more hearts would give you a flush of your own. That's a long way round, so it's still a fold, only with more grumbling.",
      },
    ],
  },
  again: [
    { holds: { BB: "9s 8s" } },
    {
      holds: { BB: "Ts 9c" },
      luck: "A pair and a straight draw, so queens were a tiny favourite this time. That hand is in there. It just has a lot of straights and two pairs for company, and you can't call for one without paying off the others.",
    },
  ],
};

const regCheckRaiseKings: StackSetup = {
  id: "reg-check-raise-kings",
  title: "Some check-raises are only a draw",
  level: 2,
  tests: ["check-raise", "reg", "overpair"],
  spot: {
    id: "stack.reg-check-raise-kings",
    hero: "CO",
    cards: "Kc Kd",
    stack: 240,
    villains: {
      BB: {
        type: "reg",
        notes: "Check-raised a flop earlier and showed a flush draw when it missed.",
      },
    },
    line: {
      pre: "CO raise 10, BB call",
      flop: { cards: "Ts 7s 4d", acts: "BB check, CO bet 14, BB raise 45" },
    },
  },
  holds: { BB: "9s 8s" },
  runout: "Ts 7s 4d 2h Qc",
  coach: {
    about:
      "A check-raise makes people see sets. From the rec, that's a good instinct. From a reg, on a board with two spades and straight draws all over it, there's a lot in there that hasn't got a pair yet.",
    plan: "Call and keep going on a turn that doesn't fill a draw, or raise and get it in now. Kings are a big hand against this person here. What you can't do is fold because it feels like a set.",
    streets: {
      flop: {
        they: "Sets and two pair, about one in five. Tens with a good kicker. The rest is draws: spades, nine-eight, eight-six, jack-nine, and some that are both at once. You're ahead about six times in ten and closer to even against the best draws.",
        want: "To keep their draws paying. $31 to win $80 needs 28% and you've got twice that.",
        choices: [
          {
            act: "call",
            grade: "strong",
            say: "It keeps in all the stuff that was bluffing, and you act after them on the turn, when you'll know which cards came.",
          },
          {
            act: "raise",
            grade: "strong",
            say: "Good too. Draws have to pay full price for two cards, and tens get stubborn. You lose the pure bluffs, which had nearly nothing anyway.",
          },
          {
            act: "fold",
            grade: "leak",
            say: "You'd be folding the best overpair but one to somebody who's shown you they do this with draws. If kings go, what do you call with?",
          },
        ],
      },
      turn: {
        they: "If they fire again, it's sets, tens and draws that haven't arrived. A reg who's started this usually bets a blank turn with all of them.",
        want: "A card that isn't a spade, a six, an eight, a nine or a jack. Then to get the money in, or let them put it in.",
        choices: [
          {
            act: "call",
            facing: "bet",
            grade: "strong",
            say: "On a blank, yes. You called the flop knowing this bet was coming.",
          },
          {
            act: "call",
            facing: "raise",
            say: "You bet and got raised for most of a stack. It's often the real thing now, but with this much in there you're usually getting the price.",
          },
          {
            act: "raise",
            say: "On a blank it's fine to finish it: the draws have one card left and have to pay for it. If a spade came, just call.",
          },
          {
            act: "check",
            say: "If they've checked, the draws are asking for a free card. I'd bet.",
          },
          {
            act: "bet",
            grade: "strong",
            say: "Good. They showed strength, then stopped, and that's mostly draws. Charge them.",
          },
          {
            act: "fold",
            say: "On a blank it's too tight. If the turn put a third spade and a straight out there at the same time, I'd understand.",
          },
        ],
      },
      river: {
        they: "Draws that missed, draws that got there, and tens. Look at the last card and ask which pile just got bigger.",
        want: "To pay off a missed draw and not a made one.",
        choices: [
          {
            act: "call",
            say: "On a blank river, call. This is where the spades that missed have to bluff or lose. If a spade or an obvious straight card came, it gets much closer.",
          },
          {
            act: "fold",
            say: "Fine when the obvious draw comes in and they shove. On a blank, you've waited all hand for this bet and then left before it.",
          },
          {
            act: "check",
            grade: "strong",
            say: "If they've gone quiet, you usually win, and there isn't much worse that would pay you.",
          },
          {
            act: "bet",
            say: "A ten might pay a medium bet if the draws missed. The missed draws won't, and they're most of what's left.",
          },
          {
            act: "raise",
            say: "Calling beats all the bluffs already. A raise only hears from hands that beat you.",
          },
        ],
      },
    },
    whatIf: [
      {
        ask: "What if the rec makes this raise?",
        think:
          "Then fold. Recs mostly call with their draws and raise when they've already got it: tens and sevens, sevens, fours. Kings win less than one time in five against those, and the price asks for 28%, before the turn bet that's coming. If you've seen this rec raise a flush draw or a good ten, that's a different list, and you call. Same board, and the raise means something else.",
      },
      {
        ask: "What if the flop is [Tc 7s 4d], all different suits?",
        think:
          "Half the draws disappear and the sets don't. You're still calling with kings against this reg, but the raise is worth more respect, and a second big bet more again.",
      },
    ],
  },
  again: [
    { holds: { BB: "Qd Th" }, runout: "Ts 7s 4d 2h 3c" },
    {
      holds: { BB: "4c 4h" },
      luck: "They had the set. They do, sometimes, and against this person kings are losing a stack here when it happens. You called because of all the draws that take the same line, and those are still there next time.",
    },
  ],
};

const shoveAndCall: StackSetup = {
  id: "flush-draw-shove-and-call",
  title: "A draw with a better price than it looks",
  level: 2,
  tests: ["flush-draw", "pot-odds", "whale"],
  spot: {
    id: "stack.flush-draw-shove-and-call",
    hero: "CO",
    cards: "Ah Th",
    villains: { SB: { type: "rec", stack: 50 }, BB: { type: "whale" } },
    line: {
      pre: "CO raise 10, SB call, BB call",
      flop: { cards: "Kh 7h 4c", acts: "SB allin, BB call" },
    },
  },
  holds: { SB: "Kc Jc", BB: "7d 6d" },
  runout: "Kh 7h 4c 2s 9h",
  coach: {
    about:
      "A short stack has shoved $40, the whale has called because it was there, and you have nothing but nine hearts and an ace. It feels like you're chasing. Do the sum and you're the one with the bargain.",
    plan: "Get your $40 in. Raising to put the whale's money in too is about as good, no better. If you call and a heart comes, bet the whale for everything they'll put in. If it doesn't, check and don't pay a big bet.",
    streets: {
      flop: {
        they: "The short stack has a king, more often than not. The whale has a seven, a four, a gutshot, a king, or company. You're in rough shape for now against both, and it doesn't matter as much as you'd think.",
        want: "$40 to win $110 needs 27%. You make the best flush about 35% of the time if you see both cards, and an ace is often good on top of that.",
        choices: [
          {
            act: "call",
            grade: "strong",
            say: "A third of the time or more, with a price that needs a quarter. And the whale is still in with $150 to give you when the heart lands.",
          },
          {
            act: "raise",
            grade: "strong",
            say: "It looks wild and it's about even with calling. If the whale calls with a pair or a draw, you're close to a coin flip for the extra money. If they fold, their $40 stays in and you've only the short stack to beat. Just don't expect a whale to fold much.",
          },
          {
            act: "fold",
            grade: "leak",
            say: '"I only have a draw." So does everybody who wins this pot when the heart comes. Two people have put in $80 and are offering you a share.',
          },
        ],
      },
      turn: {
        they: "The short stack's hand is whatever it was. The whale has a pair, a draw or an opinion. None of that has narrowed.",
        want: "A heart, for as little as possible, or the whale's whole stack if it's here already.",
        choices: [
          {
            act: "check",
            grade: "strong",
            say: "Without the heart, a free card is lovely. Take it.",
          },
          {
            act: "bet",
            say: "With the flush, bet as big as you like. Without it, a normal bet isn't a disaster, since plenty of what the whale has is even worse. But they won't fold a pair, and the short stack can't fold at all.",
          },
          {
            act: "call",
            say: "You have about one in five for the flush, plus the odd ace, and they pay when it comes. Call a small bet or a medium one. A pot-sized one is too much.",
          },
          {
            act: "fold",
            say: "Fair if it's a huge bet and you missed. If the heart came, please look at your cards again.",
          },
          {
            act: "raise",
            say: "With the flush, yes. With the draw, no: the person you want to fold has already gone all in, and the other one doesn't fold.",
          },
        ],
      },
      river: {
        they: "The whale calls here with any pair and sometimes with less.",
        want: "With the flush, the last of the whale's money. Without it, to lose no more than you have.",
        choices: [
          {
            act: "check",
            say: "Without the heart, exactly right. You can't bluff somebody who's already all in. With it, you've let a whale off.",
          },
          {
            act: "bet",
            say: "With the flush: big, they call. Without it: even if the whale folds, the short stack still turns over a king.",
          },
          {
            act: "call",
            say: "With the flush, raise. With an ace, a small one is worth a look. With ace-high, no.",
          },
          {
            act: "fold",
            say: "If you missed, yes. Two times in three you do, and it was still a good call.",
          },
          { act: "raise", say: "With the flush only." },
        ],
      },
    },
    whatIf: [
      {
        ask: "What if the whale had folded?",
        think:
          "Now it's $40 to win $70, which needs 36%, and you're somewhere in the forties against a short stack's king. Still a call, just not a present. The whale's $40 is what turned a fair price into a great one.",
      },
      {
        ask: "What if you have [6h 5h] here?",
        think:
          "Fifteen cards on paper, with straights as well as hearts, and it's a clear call. But some of those flushes are small, and with the whale still behind you there could be a bigger one. The ace of hearts is what lets you enjoy it.",
      },
    ],
  },
  again: [
    {
      runout: "Kh 7h 4c 2s Jd",
      luck: "No heart. That happens nearly two times in three. You paid $40 for a share of $150 that was worth well over $40, and the share came up empty this time.",
    },
  ],
};

const smallBetSecondPair: StackSetup = {
  id: "small-bet-second-pair",
  title: "Call the little one, fold the big one",
  level: 2,
  tests: ["c-bet", "bluff-catcher", "population-read"],
  spot: {
    id: "stack.small-bet-second-pair",
    hero: "BB",
    cards: "7d 6d",
    stack: 180,
    villains: {
      CO: {
        type: "unknown",
        notes: "Bought in for $180 and has bet the flop every time they've raised. Four times now.",
      },
    },
    line: { pre: "CO raise 10, BB call", flop: { cards: "Ac 7s 2h", acts: "BB check, CO bet 7" } },
  },
  holds: { CO: "As Jd" },
  runout: "Ac 7s 2h 9d Kc",
  coach: {
    about:
      "They raised, the flop has an ace on it, and they've bet $7. Everybody's first thought is \"they have the ace.\" About one time in five, they do. The interesting part is what you do when they bet again.",
    plan: "Call the $7. Fold if they bet the turn for real. If they check the turn, your seven is probably good: a small bet, or a cheap showdown.",
    streets: {
      flop: {
        they: "Aces, about a fifth of it. Pocket pairs bigger than your seven, another fifth. More than half is king-queen, jack-ten and friends, betting because there's an ace and you might not have it.",
        want: "A cheap look at whether they bet twice. $7 to win $28 needs one in five, and your seven is the best hand right now about six times in ten.",
        choices: [
          {
            act: "call",
            grade: "strong",
            say: "The first bet hardly means anything from someone who's bet four flops out of four. The second one will, so pay a little and wait for it.",
          },
          {
            act: "raise",
            say: "Small, it works: king-queen goes away and it costs you little. King-queen wasn't beating you, though, and it would often have put in more. What stays is the ace. It makes money, and it's a harder way to make it than calling.",
          },
          {
            act: "fold",
            grade: "leak",
            say: "If second pair folds to $7, they can raise and bet $7 with anything they're dealt. By the sound of it they've noticed.",
          },
        ],
      },
      turn: {
        they: "If they bet again, king-queen has mostly given up, and what's left is an ace, a big pair, or better. If they check, it's the other way round.",
        want: "To believe the second bet and take over from the check.",
        choices: [
          {
            act: "check",
            grade: "strong",
            say: "Good. You're asking the question you called the flop to ask.",
          },
          {
            act: "bet",
            say: "Leading into them is odd but not bad: it charges king-queen for its next card. Keep it small, and if it gets called, you're done putting money in.",
          },
          {
            act: "fold",
            grade: "strong",
            say: "A second bet from somebody new is mostly real. You've seen them bet four flops. You haven't seen them bet four turns.",
          },
          {
            act: "call",
            say: "Reasonable if it's tiny. For half the pot or more, most of their nothing has already dropped out, and there's a river bet on its way.",
          },
          {
            act: "raise",
            grade: "leak",
            say: "An ace doesn't fold to this, and king-queen was drawing thin. You're spending a lot to tell them you have a seven.",
          },
        ],
      },
      river: {
        they: "If it's gone quiet, high cards that missed and small pairs. If they've bet all the way, a good ace or better.",
        want: "A showdown, with a pair of sevens that's earned it.",
        choices: [
          {
            act: "check",
            grade: "strong",
            say: "Yes. A seven beats everything that gave up, and nothing that didn't.",
          },
          {
            act: "bet",
            say: "A small one if the turn went quiet. Pocket fours and ace-nothing... no, an ace would have bet. Pocket fours, then. They might look.",
          },
          {
            act: "call",
            say: "If the turn was checked, a normal bet is worth a call: that's often somebody having one last go. If they've bet all three streets, no.",
          },
          {
            act: "fold",
            say: "Right against a third bet. A bit scared if they checked the turn first.",
          },
          {
            act: "raise",
            grade: "leak",
            say: "You have a hand that wins some showdowns. Raising turns it into one that wins none.",
          },
        ],
      },
    },
    whatIf: [
      {
        ask: "What if they bet $20 on the flop instead of $7?",
        think:
          "Then you need a third instead of a fifth, and people who bet that much on an ace-high board have the ace more often. Folding is fine now. The price and the read moved the same way.",
      },
      {
        ask: "What if it's the maniac?",
        think:
          "Then the second bet doesn't mean much either. Call the flop, call the turn, and think about the river, where a seven beats every bluff and there are lots of them.",
      },
    ],
  },
  again: [
    {
      holds: { CO: "Ks Qd" },
      runout: "Ac 7s 2h 4d 3c",
      luck: "King-queen, with nothing. If they bet the turn and you folded, you folded the best hand. That'll happen. New people bet twice with an ace far more often than with king-queen, so the fold still makes money over time.",
    },
  ],
};

const stationMinRaise: StackSetup = {
  id: "station-min-raise",
  title: "The smallest raise is still a raise",
  level: 3,
  tests: ["bet-sizing-tell", "station", "pot-odds"],
  spot: {
    id: "stack.station-min-raise",
    hero: "UTG",
    cards: "Ac Kc",
    villains: {
      BB: { type: "station", notes: "The first raise from them since you all sat down." },
    },
    line: {
      pre: "UTG raise 10, BB call",
      flop: { cards: "Kh 8d 4s", acts: "BB check, UTG bet 15, BB raise 30" },
    },
  },
  holds: { BB: "Kd 4c" },
  runout: "Kh 8d 4s 6h 2c",
  coach: {
    about:
      "They've doubled your bet, which is the least a raise can be. It feels like a question. But this is somebody who calls with everything and has just, for the first time tonight, not called.",
    plan: "Call the $15, because the price is silly. Then fold the turn if they bet, unless you've made two pair or better. If they check, check too, or bet small once.",
    streets: {
      flop: {
        they: "Two pair, king-eight or king-four, and sets of eights and fours: about three quarters of it. The rest is a king that got excited. Two pair is very possible because a station calls a raise with king-four and doesn't see a problem.",
        want: "To see one more card for almost nothing, without mistaking that for having the best hand.",
        choices: [
          {
            act: "call",
            grade: "strong",
            say: "$15 to win $66 is a one-in-five price, and you're good or get there more often than that. An ace helps against two pair. The deal is that you stop here.",
          },
          {
            act: "fold",
            grade: "strong",
            say: "Folding top pair, top kicker for $15 looks silly, but against this one person it's close to even. If you know you'd call the turn as well, this is better.",
          },
          {
            act: "raise",
            grade: "leak",
            say: "\"I'll find out where I am.\" You've been told where you are. Now you're paying $60 or more to hear it again.",
          },
        ],
      },
      turn: {
        they: "A station who raises and then bets has the hand. One who raises and then checks has a king and second thoughts.",
        want: "An ace. Failing that, for them to lose interest.",
        choices: [
          {
            act: "fold",
            grade: "strong",
            say: "This is what makes the flop call all right. You paid $15 for a card, the card came, and nothing changed.",
          },
          {
            act: "call",
            grade: "leak",
            say: "The bets get big from here. Against two pair you have about six cards that help, and against a set you basically have none.",
          },
          { act: "check", grade: "strong", say: "If they've slowed down, good. Let them." },
          {
            act: "bet",
            say: "If they check, a small one is fine: a worse king calls. If they raise again, it isn't a worse king.",
          },
          {
            act: "raise",
            grade: "leak",
            say: "Only an ace makes this reasonable, and even then a set is laughing.",
          },
        ],
      },
      river: {
        they: "Two pair, a set, or a king that couldn't decide. If they bet, take away the last one.",
        want: "A free look.",
        choices: [
          {
            act: "check",
            grade: "strong",
            say: "Top pair, top kicker, and happy to check. It's that sort of hand.",
          },
          {
            act: "bet",
            say: "If they've checked twice since raising, a small one gets called by a worse king. If they haven't, don't.",
          },
          {
            act: "call",
            grade: "leak",
            say: "They call with a pair and bet with better than a pair. That's been true since the evening began.",
          },
          {
            act: "fold",
            grade: "strong",
            say: "You were beaten by the smallest raise on the table and it cost you very little. Good.",
          },
          { act: "raise", grade: "leak", say: "There isn't a worse hand here that would call it." },
        ],
      },
    },
    whatIf: [
      {
        ask: "What if the maniac makes the same small raise?",
        think:
          "Then it's draws, eights, kings and a bit of theatre, and ace-king is well in front. Call and let them bet, or raise it properly. A small raise only means something from a person who doesn't make them.",
      },
      {
        ask: "What if the board is [Kh Qh Jd] and not [Kh 8d 4s]?",
        think:
          "More of everything: straights, two pair and a pile of draws. You also have a ten to make the best straight. Call, and be readier to go on, because a station raises some big draws there. On the dry board, there's nothing to be drawing at.",
      },
    ],
  },
  again: [{ holds: { BB: "8s 8h" } }],
};

const whaleLeads: StackSetup = {
  id: "whale-leads-top-pair",
  title: "They bet into you. Say thank you",
  level: 1,
  tests: ["donk-bet", "whale", "value-bet"],
  spot: {
    id: "stack.whale-leads-top-pair",
    hero: "BTN",
    cards: "Kd Qs",
    stack: 300,
    villains: {
      BB: {
        type: "whale",
        notes: "Bets into the raiser whenever the mood takes them. It's been a good mood.",
      },
    },
    line: { pre: "BTN raise 12, BB call", flop: { cards: "Qh 8c 5d", acts: "BB bet 20" } },
  },
  holds: { BB: "8d 6d" },
  runout: "Qh 8c 5d 3s Td",
  coach: {
    about:
      "You raised, they called, and now they've bet before you could. From some people that's a warning. From this one it's a customer with their wallet already open, and you have top pair with a king.",
    plan: "Raise to $60 to $95, then keep betting while they keep calling. If they put in another big raise on the turn or river, that's when you listen.",
    streets: {
      flop: {
        they: "Any queen, any eight, a five, seven-six, two overcards, or a feeling. About half of it hasn't got as far as second pair. You beat about three quarters of it.",
        want: "Their $300. You have $288 left and there's $45 out there, so three polite calls won't do it.",
        choices: [
          {
            act: "raise",
            facing: "bet",
            grade: "strong",
            say: "They bet because they like something, and a whale who likes something calls raises. Do it now, while an eight still looks good to them.",
          },
          {
            act: "call",
            grade: "fine",
            say: "You'll make money. You'd have made more. They might not bet again on the turn, and then you've got $65 out there and two streets to fix it.",
          },
          {
            act: "fold",
            facing: "bet",
            grade: "leak",
            say: '"They must have something." They have something like seventy percent of the deck.',
          },
          {
            act: "fold",
            facing: "raise",
            say: "If they've come back over the top for a huge amount, two pair and sets are most of it. Letting go isn't a crime, even here.",
          },
          {
            act: "raise",
            say: "Now it's for everything, with one pair. Against this person that's not mad, but their third bet is a lot better than their first.",
          },
        ],
      },
      turn: {
        they: "Still any pair and any draw. Calling doesn't narrow a whale down much, because calling is what they do.",
        want: "Another big one. They're not folding an eight, so don't ask an eight for a small amount.",
        choices: [
          {
            act: "check",
            grade: "leak",
            say: "A free card for a person who was happy to buy one.",
          },
          {
            act: "bet",
            size: [0, 0.45],
            grade: "fine",
            say: "They call, and you've left some behind. The size barely changes who calls you, so there's no discount to give.",
          },
          {
            act: "bet",
            grade: "strong",
            say: "Same people call, and the river can be for the rest.",
          },
          {
            act: "call",
            facing: "bet",
            grade: "strong",
            say: "If they bet again, calling keeps in all the nonsense. Raising is fine too.",
          },
          {
            act: "call",
            facing: "raise",
            say: "You bet and they raised. That's the best part of what they have. Once, if the price is good.",
          },
          {
            act: "fold",
            facing: "raise",
            say: "Against a big raise it's sound. Against a plain bet it's too early.",
          },
          {
            act: "fold",
            facing: "bet",
            grade: "leak",
            say: "Top pair, good kicker, against somebody who bets on moods.",
          },
          {
            act: "raise",
            say: "Good against their first bet. After you've bet and been raised, calling is plenty.",
          },
        ],
      },
      river: {
        they: "A pair, or the ruins of a draw. Whales do take a last swing with those.",
        want: "One more payment from the eight that's been here since the flop.",
        choices: [
          {
            act: "check",
            grade: "leak",
            say: "They'd have called. They'd have said \"I knew it\" and called.",
          },
          {
            act: "bet",
            size: [0, 0.4],
            grade: "fine",
            say: "Fine, and shy. A pair of eights pays more than that.",
          },
          {
            act: "bet",
            grade: "strong",
            say: "Second pair doesn't fold for this person, so charge what it'll bear.",
          },
          {
            act: "call",
            say: "If they bet the river first, look them up unless it's enormous. If it's a raise, that's nearly always better than one pair.",
          },
          {
            act: "fold",
            say: "Good against a raise. Against a bet, they've been bluffing somebody all night, and it might as well be you who gets paid.",
          },
          {
            act: "raise",
            say: "After they bet, top pair isn't quite enough for a raise. Call and take the pot.",
          },
        ],
      },
    },
    whatIf: [
      {
        ask: "What if the nit bets $20 into you?",
        think:
          "Fold. A nit who bets into the raiser has checked twice in their head that they've got it: a set, two pair, ace-queen on a wild night. King-queen wins about one time in six against that, and $20 to win $45 needs nearly one in three. If you've seen them do it with a smaller queen, call once.",
      },
      {
        ask: "What if you have [Ac Jc]?",
        think:
          "Call, or let it go. You can beat a lot of what they have by pairing, but a raise wants folds or worse hands that call, and with ace-high against a whale you get neither.",
      },
    ],
  },
  again: [
    { holds: { BB: "Qc 4c" } },
    {
      holds: { BB: "8h 5h" },
      luck: "Eights and fives. They bet the way they'd bet anything, so you couldn't have known, and you'd raise again next time. If you slowed down when they got loud, you did it right twice.",
    },
  ],
};

export const DEFENCE_FLOP: readonly StackSetup[] = [
  comboDraw,
  monotoneAces,
  nitRaisesABet,
  recCheckRaiseQueens,
  regCheckRaiseKings,
  shoveAndCall,
  smallBetSecondPair,
  stationMinRaise,
  whaleLeads,
];

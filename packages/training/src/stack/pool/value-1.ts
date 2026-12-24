/** Getting paid, part one: how much a good hand is worth to each kind of player. */
import type { StackSetup } from "../types";

const secondPairTwoStreets: StackSetup = {
  id: "second-pair-two-streets",
  title: "Second pair gets paid twice, not three times",
  level: 2,
  tests: ["thin-value", "station", "showdown-value"],
  spot: {
    id: "stack.second-pair-two-streets",
    hero: "BTN",
    cards: "Kd Jd",
    villains: {
      BB: {
        type: "station",
        notes: "Called all the way down with a pair of fives earlier and shrugged when it lost.",
      },
    },
    line: { pre: "BTN raise 10, BB call", flop: { cards: "Qc Jh 5s", acts: "BB check" } },
  },
  holds: { BB: "Js 8s" },
  runout: "Qc Jh 5s 3d 2h",
  coach: {
    about:
      "Second pair is a real value bet against somebody like this. The hard part is counting how many times. They don't fold fives, and they don't fold queens either.",
    plan: "Bet the flop and the turn, somewhere around half to two-thirds of the pot, and then check the river. If a street gets checked along the way, the river can take that second bet instead.",
    streets: {
      flop: {
        they: "Most of the deck called from the big blind. Around a quarter of it has a jack or something smaller to call you with, and one hand in seven has a queen. The rest is ace-high, king-high and hope.",
        want: "Calls from fives, worse jacks, small pairs and gutshots, while there are plenty of them.",
        choices: [
          {
            act: "check",
            grade: "fine",
            say: "You're not in danger, and you'll still win most of these. But a pair of fives was ready to pay for a card, and you let them have it.",
          },
          {
            act: "bet",
            size: [0, 1.1],
            grade: "strong",
            say: "A worse jack calls, a five calls, ace-high might. That's a value bet, even with a queen sitting up there.",
          },
          {
            act: "bet",
            grade: "fine",
            say: "They'll call this with the same pairs, so it isn't silly. It does make a big pot early with a hand that only wants a medium one.",
          },
          {
            act: "fold",
            facing: "raise",
            grade: "strong",
            say: "Somebody who only calls has raised. Second pair isn't in that conversation.",
          },
          {
            act: "call",
            say: "One more card costs money and you have five that help. They don't raise with a worse jack.",
          },
          {
            act: "raise",
            grade: "leak",
            say: "The hands you were beating all just called. You'd be raising the ones that don't.",
          },
        ],
      },
      turn: {
        they: "A three changes nothing. If they called the flop, about a quarter of them have a queen or better now, and more than half have a worse pair or nothing but ace-high.",
        want: "One more bet from the worse pairs, at a size that leaves the river cheap.",
        choices: [
          {
            act: "check",
            grade: "fine",
            say: "Reasonable, and it keeps the pot small. You can pick the bet up on the river instead. You get one more either way, so don't skip both.",
          },
          {
            act: "bet",
            size: [0, 1.1],
            grade: "strong",
            say: "This is the second and last helping. Fives and jack-eight are still here, still calling, still behind.",
          },
          {
            act: "bet",
            say: "Now the pot's about as big as your whole stack and you have second pair. Queens love this. So do you, until the river.",
          },
          {
            act: "fold",
            facing: "raise",
            grade: "strong",
            say: "Easy. They've told you, and it cost nothing extra to hear it.",
          },
          {
            act: "fold",
            say: "When this person bets, second pair usually isn't good. You can look once if it's cheap.",
          },
          {
            act: "call",
            say: "A small bet, all right, once. After a raise, you're paying to be shown a queen with a friend.",
          },
          {
            act: "raise",
            grade: "leak",
            say: "Ask what worse hand calls a raise after betting. You'll be asking for a while.",
          },
        ],
      },
      river: {
        they: "It depends how much has gone in. After two calls the weak stuff has thinned out and the queens are all still there. If there's been one bet or none, it's as wide and as hopeless as it was on the flop.",
        want: "After two paid streets, to turn your cards over for free. After fewer, one modest bet from a five.",
        choices: [
          {
            act: "check",
            say: "Right if they've called you twice: the hands that call a third time beat you more often than not. If the betting has been quieter than that, there was a call out there you didn't ask for.",
          },
          {
            act: "bet",
            size: [0, 0.7],
            say: "Good as the second bet of the hand. As the third it's a small mistake that feels like a value bet: count the queens that call next to the jacks and fives that call.",
          },
          {
            act: "bet",
            say: "Big on the end with second pair. Stations don't fold queens, so all you've done is raise the price of being behind.",
          },
          {
            act: "fold",
            grade: "strong",
            say: "Their bets on the river are the honest kind. A hand worth two calls isn't worth paying off a bet they rarely make.",
          },
          {
            act: "call",
            say: "It'll be a queen or better nearly every time you look. If it was tiny, fine, call it a ticket to the show.",
          },
          { act: "raise", grade: "leak", say: "Nothing you beat is left to call that." },
        ],
      },
    },
    whatIf: [
      {
        ask: "What if the river is the [Qd] instead of a deuce?",
        think:
          "Then go ahead and bet a third time. One of the queens you were afraid of is lying on the table, so there are fewer of them in their hand, and the fives and worse jacks haven't gone anywhere. A card that looks scary made your hand better.",
      },
      {
        ask: "What if it's a reg in the big blind?",
        think:
          "One small bet on the flop, and probably a check after that. The reg folds fives by the turn and keeps queens, so your second customer never turns up.",
      },
    ],
  },
  again: [
    { holds: { BB: "5h 4h" } },
    {
      holds: { BB: "Qh 8h" },
      luck: "They had a queen from the start. Two bets and a check is still the right amount against everything they call with, and the check on the end is what kept it from being three.",
    },
  ],
};

const limpedPotSmallSet: StackSetup = {
  id: "limped-pot-small-set",
  title: "A big hand in a tiny pot",
  level: 1,
  tests: ["limp", "set", "slowplay"],
  spot: {
    id: "stack.limped-pot-small-set",
    hero: "SB",
    cards: "4d 4c",
    villains: {
      UTG: { type: "rec" },
      BTN: { type: "station", notes: "Has seen a flop nearly every hand for an hour." },
    },
    line: { pre: "UTG call, BTN call, SB call", flop: { cards: "Ks 9s 4h", acts: "" } },
  },
  holds: { UTG: "Kd 8d", BTN: "9d 7d" },
  runout: "Ks 9s 4h 2c Jh",
  coach: {
    about:
      "You flopped a set for $1. The good news ends there, because there's $8 in the pot and $198 behind it. If you want the $198, somebody has to start building, and nobody else has a reason to.",
    plan: "Bet, and bet a lot for the size of this pot: $8 or more now, then about the pot again on the turn and river. Three half-pot bets with one caller put in $28. Three pot-sized ones put in over $100.",
    streets: {
      flop: {
        they: "Limpers, so any king that didn't look like a raise, any nine, spades, queen-ten, jack-ten. The button would have come along with even less than that.",
        want: "Two calls. Around a third of the time each of them has something they won't fold for $10.",
        choices: [
          {
            act: "check",
            grade: "leak",
            say: "The clever play. Then it goes check, check, a spade falls, and you've made $8 with a set. If you were going to check-raise, somebody has to bet first, and these two mostly wait.",
          },
          {
            act: "bet",
            size: [0, 0.8],
            grade: "fine",
            say: "Better than checking. They'd have paid more, though, and in a pot this small every dollar now is worth three by the river.",
          },
          {
            act: "bet",
            grade: "strong",
            say: "It looks like somebody trying to buy a limped pot, which is exactly what you want it to look like. Kings, nines and spades are all staying.",
          },
          {
            act: "raise",
            grade: "strong",
            say: "Now there's something to raise. Make it big: whoever bet has a piece, and the other one doesn't need much to tag along.",
          },
          {
            act: "call",
            facing: "bet",
            grade: "fine",
            say: "They did your work for you and you let it go at that. A raise gets called by the same king.",
          },
          {
            act: "call",
            facing: "raise",
            grade: "strong",
            say: "Fine. Kings and nines can beat you, and there are very few of those next to all the king-nines and spades.",
          },
          { act: "fold", grade: "leak", say: "You have three fours. Sit back down." },
        ],
      },
      turn: {
        they: "Still kings, nines and spades. The deuce was nobody's card.",
        want: "This is the bet that decides whether the river is for $30 or for the lot.",
        choices: [
          {
            act: "check",
            grade: "leak",
            say: "You had them paying. A flush draw gets a free go and a pair of nines gets to feel relieved.",
          },
          {
            act: "bet",
            size: [0, 0.8],
            grade: "fine",
            say: "It keeps everybody in. They were staying in for more than that.",
          },
          {
            act: "bet",
            grade: "strong",
            say: "About the pot, or over it. The draws still call, the kings still call, and the river bet just doubled.",
          },
          {
            act: "raise",
            grade: "strong",
            say: "They like their hand enough to bet it. Find out how much they like it.",
          },
          {
            act: "call",
            say: "You won't lose the hand by calling. You'll just leave some of their stack where it was.",
          },
          {
            act: "fold",
            grade: "leak",
            say: "A bigger set is possible, in the way that rain indoors is possible.",
          },
        ],
      },
      river: {
        they: "One pair that never got a reason to leave, some two pair that crept up, and missed spades that are out of it.",
        want: "A last bet that a king can't resist. The missed draws aren't paying whatever you say, so set the price for the king.",
        choices: [
          {
            act: "check",
            grade: "leak",
            say: "Now it's over and nobody else will bet for you. A king was going to call.",
          },
          {
            act: "bet",
            size: [0, 0.45],
            grade: "fine",
            say: "Paid, politely. A king calls twice that from somebody who's been shoving money at a limped pot.",
          },
          {
            act: "bet",
            grade: "strong",
            say: "Good. Neither of these two spends long on what a big bet means.",
          },
          {
            act: "raise",
            grade: "strong",
            say: "Hardly anything beats you, and a king with a second pair is thrilled with itself. Raise.",
          },
          {
            act: "call",
            say: "If they raised you, calling is right and folding isn't. If they only bet, there was more to get.",
          },
          {
            act: "fold",
            grade: "leak",
            say: "Now and then somebody got there. Two pair is there more often, and it plays the same way.",
          },
        ],
      },
    },
    whatIf: [
      {
        ask: "What if you have [Kc 3c] instead?",
        think:
          "Still a bet, still about the pot, once. After that you want it small. A king with a three for company is good against nines and spades and miserable against anybody who's happy to put in $198.",
      },
      {
        ask: "What if the pot had been raised to $12 before the flop, same two callers?",
        think:
          "Then there's nearly $40 out there and ordinary bets do the job. Two-thirds of the pot three times gets the stacks in by itself. It's the tiny pot that calls for the oversized bet, not the set.",
      },
    ],
  },
  again: [
    { holds: { UTG: "Qs Ts", BTN: "Kh 6h" }, runout: "Ks 9s 4h 2c 5d" },
    {
      holds: { UTG: "Ah 7h", BTN: "Jd 6c" },
      luck: "Neither of them had a thing. Most limped pots end like this, with $8 and a quiet table. Bet it the same way next time, because the time somebody has a king pays for all of these.",
    },
  ],
};

const stationNutFlush: StackSetup = {
  id: "station-nut-flush",
  title: "The size they don't look at",
  level: 1,
  tests: ["overbet", "inelastic", "station"],
  spot: {
    id: "stack.station-nut-flush",
    hero: "HJ",
    cards: "As 9s",
    stack: 300,
    villains: {
      BTN: {
        type: "station",
        notes: "Called $60 into a $40 pot with second pair last orbit. Didn't ask how much it was.",
      },
    },
    line: {
      pre: "HJ raise 10, BTN call",
      flop: { cards: "Qs 7s 2d", acts: "HJ bet 14, BTN call" },
      turn: { card: "5s", acts: "" },
    },
  },
  holds: { BTN: "Qh Th" },
  runout: "Qs 7s 2d 5s 8c",
  coach: {
    about:
      "You just made the best hand there is. $51 in the pot, $276 behind, and one person to get it from. The question isn't whether to bet, it's whether you dare to pick the number this person deserves.",
    plan: "Bet more than the pot on the turn, $70 to $100, and put the rest in on the river. If you bet the usual half and half again, you finish the hand with most of $276 still sitting there.",
    streets: {
      turn: {
        they: "Queens, sevens, pocket pairs, ace-high with a spade, ace-high without one. Well over half of it has a pair. Hardly any of it has two spades.",
        want: "A call from a pair, for as much as a pair will pay. You've seen what that is.",
        choices: [
          {
            act: "check",
            grade: "leak",
            say: "They don't bet for you. Checking the nuts to a caller means one bet goes in where there should have been two.",
          },
          {
            act: "bet",
            size: [0, 0.45],
            grade: "leak",
            say: "\"I don't want to scare them.\" They aren't scared. They called one and a half times the pot with second pair, and you've offered them a discount.",
          },
          {
            act: "bet",
            size: [0.45, 1.15],
            grade: "fine",
            say: "A perfectly normal bet, and against most people it's the one. Here it leaves the river needing a bet nobody has ever made with a straight face.",
          },
          {
            act: "bet",
            grade: "strong",
            say: "Same calls, half as much money again, and what's left fits neatly into a river bet. This is what a player who ignores the size is for.",
          },
          {
            act: "raise",
            grade: "strong",
            say: "They have something real and you have something better. All of it.",
          },
          {
            act: "call",
            grade: "fine",
            say: "They've finally put a big bet in and you didn't touch it. There's one street left to fix that.",
          },
          {
            act: "fold",
            grade: "leak",
            say: "You have the ace-high flush and the board isn't paired.",
          },
        ],
      },
      river: {
        they: "The same pairs, with the odd two pair. If they called a big turn bet, they've decided, and deciding again isn't something they do.",
        want: "Whatever's left. Even a pair of sevens has a look at it.",
        choices: [
          {
            act: "check",
            grade: "leak",
            say: "The best hand, last chance, and you asked for nothing. Somebody who only calls can't pay you when you check.",
          },
          {
            act: "bet",
            size: [0, 0.5],
            grade: "fine",
            say: "Gets called. The hand that called this was calling the big one, and there's no next street to make it up on.",
          },
          {
            act: "bet",
            grade: "strong",
            say: "Yes. Put out the number that would make a careful player fold, because you're not playing a careful player.",
          },
          {
            act: "raise",
            grade: "strong",
            say: "Short of a full house, nothing beats you. They bet, you raise, they sigh and call.",
          },
          {
            act: "call",
            say: "If all the money's in, good. If there was more to raise, that was the moment.",
          },
          { act: "fold", grade: "leak", say: "There isn't a story where this is a fold." },
        ],
      },
    },
    whatIf: [
      {
        ask: "What if it's a nit on the button?",
        think:
          "The big number folds sevens and jacks and leaves you with a few sets. Half the pot now and something similar on the river keeps top pair in. You make less, because there's less to be made.",
      },
      {
        ask: "What if the river pairs the board?",
        think:
          "Still bet. Trips and two pair pay you, and a full house is a small part of what they have. What changes is a raise: a big raise from a station on a paired river is the one thing that should make you put the chips down slowly.",
      },
    ],
  },
  again: [
    { holds: { BTN: "7h 6h" } },
    {
      holds: { BTN: "Ah 3h" },
      luck: "Ace-high, and nothing to pay you with. After that flop call it happens about one time in three. The big bet didn't chase them off, there was just nobody home.",
    },
  ],
};

const nitSmallBets: StackSetup = {
  id: "nit-small-bets",
  title: "Small enough for a nit to call",
  level: 2,
  tests: ["value-target", "nit", "elastic"],
  spot: {
    id: "stack.nit-small-bets",
    hero: "HJ",
    cards: "As Js",
    villains: {
      BB: {
        type: "nit",
        notes: "Folded a pair of nines face up to a pot-sized bet, on a board of small cards.",
      },
    },
    line: { pre: "HJ raise 10, BB call", flop: { cards: "Jh 8d 3c", acts: "BB check" } },
  },
  holds: { BB: "Qd Jd" },
  runout: "Jh 8d 3c 6s 2h",
  coach: {
    about:
      "Top pair, top kicker, against the person who pays the least of anybody. There's money here, but it's in a short list of hands: king-jack, queen-jack, jack-ten, tens and nines. Your job is to keep that list at the table.",
    plan: "Around half the pot on the flop, half again on the turn, and a small one on the river. Stop the second they raise. The mistakes sit on both sides: betting like it's a station, or giving up on value because it's a nit.",
    streets: {
      flop: {
        they: "They call tight even from the big blind. About one in six has a good jack or better, a third has a smaller pair, and the rest is ace-high and king-high that's leaving.",
        want: "To hear from the jacks, tens and nines. Ace-queen folds to anything, so don't set the price for ace-queen.",
        choices: [
          {
            act: "check",
            grade: "fine",
            say: "Your hand isn't in much danger, so it's not a disaster. But they aren't going to bet tens for you, and a street with a nit is hard to get back.",
          },
          {
            act: "bet",
            size: [0, 0.75],
            grade: "strong",
            say: "Tens call this and grumble. That's the hand you're after, along with the worse jacks.",
          },
          {
            act: "bet",
            grade: "fine",
            say: "You've seen them fold nines to this. The jacks may still call, and that's all you've left yourself.",
          },
          {
            act: "fold",
            grade: "strong",
            say: "A nit's check-raise on this board is two pair or a set. Top pair was good right up until then.",
          },
          {
            act: "call",
            say: "You'd need them to do this with king-jack, and they wouldn't. Eights, threes and jack-eight would.",
          },
          {
            act: "raise",
            grade: "leak",
            say: "They only have hands that beat you now, and you've doubled the stakes on it.",
          },
        ],
      },
      turn: {
        they: "If they called the flop, close to half of it is top pair, and nearly all of those kickers are worse than yours. Tens and nines are hanging on. If nothing's gone in yet, they're mostly small pairs and ace-high.",
        want: "One more from queen-jack. Tens will probably leave now, and that's all right.",
        choices: [
          {
            act: "check",
            grade: "fine",
            say: "Safe, and a bit too polite. Queen-jack had another call in it.",
          },
          {
            act: "bet",
            size: [0, 0.75],
            grade: "strong",
            say: "You can finish the sentence: king-jack and queen-jack call this. Half the pot is about what they can stand.",
          },
          {
            act: "bet",
            grade: "fine",
            say: "Queen-jack is now thinking about it, and a nit who thinks about it folds. You're left with sets and the odd ace-jack.",
          },
          {
            act: "fold",
            facing: "raise",
            grade: "strong",
            say: "Quickly and cheerfully. They've been waiting since noon for a hand to do that with.",
          },
          {
            act: "fold",
            say: "To a bet, a little early: nits do bet king-jack. To a raise, just right.",
          },
          {
            act: "call",
            say: "To one ordinary bet, fine. Against a raise you're hoping for a hand they don't raise with.",
          },
          {
            act: "raise",
            say: "Turning top pair into a question only a set wants to answer.",
          },
        ],
      },
      river: {
        they: "After two calls they have a jack nearly every time, and most of those jacks are worse than yours. If it's been quieter, a small pair that would like to go home.",
        want: "A last bet small enough that queen-jack calls without a meeting.",
        choices: [
          {
            act: "check",
            grade: "fine",
            say: "Nothing terrible about it. You're ahead about three times in four here, so there was a small bet in it.",
          },
          {
            act: "bet",
            size: [0, 0.5],
            grade: "strong",
            say: "A third of the pot or so. They tell themselves it's a good price, which it isn't.",
          },
          {
            act: "bet",
            grade: "fine",
            say: "Some of the jacks still pay. Every step up from here trims the worse ones and keeps the sets.",
          },
          {
            act: "fold",
            grade: "strong",
            say: "River money from this person is two pair or better. You beat the hands that check.",
          },
          {
            act: "call",
            say: "After a raise, no. After a small bet when it's been quiet, all right, but don't expect to like it.",
          },
          {
            act: "raise",
            grade: "leak",
            say: "No worse hand calls. There's barely a worse hand here.",
          },
        ],
      },
    },
    whatIf: [
      {
        ask: "What if it's the station instead?",
        think:
          "Same cards, three big bets. A station calls the pot with eights, threes and ace-high, so the small size that kept a nit in is just money left on the table.",
      },
      {
        ask: "What if you have [Jc Tc]?",
        think:
          "One bet on the flop, one small one at most after that. Your list of customers was worse jacks, and now king-jack and queen-jack are on the other list.",
      },
    ],
  },
  again: [
    { holds: { BB: "Tc Td" } },
    {
      holds: { BB: "8h 8c" },
      luck: "They flopped a set, so your top pair was never good. If you bet small and folded when they raised, you lost about as little as this hand can cost. The small bets were for your wallet too.",
    },
  ],
};

const acesBehindANit: StackSetup = {
  id: "aces-behind-a-nit",
  title: "Aces, and the wish to be sneaky",
  level: 2,
  tests: ["3-bet", "nit", "overpair"],
  spot: {
    id: "stack.aces-behind-a-nit",
    hero: "BTN",
    cards: "Ah Ad",
    stack: 240,
    villains: {
      HJ: { type: "nit", notes: "First hand they've raised in about an hour." },
    },
    line: { pre: "HJ raise 10" },
  },
  holds: { HJ: "Qs Qd" },
  runout: "Js 8c 4d 2h 7c",
  coach: {
    about:
      "The person who only plays big hands has raised, and you have the biggest. It's tempting to just call so you don't scare them. Ask who'd be scared: ace-jack would. Queens, kings and ace-king wouldn't, and those are the ones with money for you.",
    plan: "Raise to somewhere between $30 and $50. After the flop, bet about half the pot and keep going while they call. A nit with queens will go a long way in a pot that got big before the flop, and not very far in a small one.",
    streets: {
      pre: {
        they: "Middle pairs and up, the good suited aces, king-queen, ace-queen, ace-king. About a third of it is happy to see your raise, and that third is where the money is.",
        want: "A big pot against queens, while queens still think they're in front.",
        choices: [
          {
            act: "raise",
            to: [24, 62],
            grade: "strong",
            say: "Jacks, queens and ace-king call. Kings raise you back. You lose the hands that were going to fold the flop anyway.",
          },
          {
            act: "raise",
            to: [18, 24],
            grade: "fine",
            say: "Everything comes along, for not much. It's a raise in name, and the pot stays the size it was.",
          },
          {
            act: "raise",
            facing: "raise",
            grade: "strong",
            say: "They've got kings, queens or ace-king, and they've said so. Say it back.",
          },
          {
            act: "raise",
            say: "A nit folds jacks and queens to a number like that and calls with kings. You wanted all three.",
          },
          {
            act: "call",
            facing: "raise",
            grade: "strong",
            say: "Lovely. The pot's already big enough that everything goes in by the river, and they'll think kings are good on most flops.",
          },
          {
            act: "call",
            facing: "bet",
            say: "The trap. You'll win, but look at the pot: $23. A nit doesn't put $230 into a $23 pot without a set, so you've hidden your hand and hidden from the money as well.",
          },
          { act: "fold", grade: "leak", say: "These are the aces. There isn't a next pair up." },
        ],
      },
      flop: {
        they: "Jack-high, and it misses ace-king. Queens, kings, tens and nines are all still there. Jacks and eights just got there, and there aren't many ways to have either.",
        want: "Tens, queens and kings to feel good about this flop. They should. It's a fine flop for them, just not good enough.",
        choices: [
          {
            act: "check",
            grade: "fine",
            say: "They may bet queens for you. They may also check, and then a street's gone and an overcard to queens can end the payday.",
          },
          {
            act: "bet",
            size: [0, 0.35],
            grade: "fine",
            say: "Nobody folds, so it's fine. You just need a bigger pot by the river than this makes.",
          },
          {
            act: "bet",
            grade: "strong",
            say: "Half the pot to all of it. An overpair can't fold on a jack-high board, and a nit's overpair is still an overpair.",
          },
          {
            act: "raise",
            facing: "bet",
            grade: "strong",
            say: "If they're betting, it's queens or kings nearly as often as it's anything. Take the money while the board's friendly.",
          },
          {
            act: "call",
            say: "Good enough. You're ahead of everything here but sets, and you'll see what they do next. In the big pot, a call and a raise come to much the same.",
          },
          {
            act: "raise",
            say: "In a reraised pot with not much behind, get it in and don't look back. In a small pot, a nit raising you on the flop is a different matter.",
          },
          {
            act: "fold",
            say: "Only worth a thought in a small pot, after they've raised you twice. In a big one you're too far ahead of kings and queens to leave.",
          },
        ],
      },
      turn: {
        they: "The deuce does nothing. Whoever liked the flop likes the turn exactly as much.",
        want: "The bet that makes the river an easy one. Around half to two-thirds of the pot.",
        choices: [
          {
            act: "check",
            grade: "fine",
            say: "You're still way in front. It's the river bet you've made smaller, not the risk.",
          },
          {
            act: "bet",
            size: [0, 1.2],
            grade: "strong",
            say: "Queens call again. They don't love it, and they can't think of a reason to stop that isn't your hand.",
          },
          {
            act: "bet",
            say: "In a big pot that's all in, and that's fine. In a small one it folds the tens you were being so careful with.",
          },
          {
            act: "call",
            facing: "bet",
            grade: "strong",
            say: "They're doing the work. Let them, and be ready for one more.",
          },
          {
            act: "call",
            facing: "raise",
            say: "Now you do have to look at it. A nit raising the turn is jacks or eights more than it's kings. The more that's already in, the more you call.",
          },
          {
            act: "raise",
            say: "It gets kings and queens in before a scary card, and it loses jacks and tens. Fine in a big pot, a bit much in a small one.",
          },
          {
            act: "fold",
            say: "To a bet, no. To a big raise in a pot that's still small, a nit has earned that much respect.",
          },
        ],
      },
      river: {
        they: "One pair that's come this far. The set of jacks is in there too, a couple of combinations of it, and it'll let you know.",
        want: "One last call from kings or queens at a price they can live with.",
        choices: [
          {
            act: "check",
            grade: "fine",
            say: "Your aces win nearly all of these. They'd have won a bit more.",
          },
          {
            act: "bet",
            size: [0, 0.75],
            grade: "strong",
            say: "A third to a half of the pot. Nits hate folding queens and hate big bets, so don't make them choose the second one.",
          },
          {
            act: "bet",
            say: "Fine if there wasn't much left anyway. If it's a big jump, you've shown a careful person a very big hand and they'll believe you.",
          },
          {
            act: "call",
            facing: "bet",
            say: "Aces are too good to fold to a normal bet, even here. If it's for a very big number after a quiet hand, take your time.",
          },
          {
            act: "call",
            facing: "raise",
            say: "Not often a winner. At a tiny price, look. Otherwise a nit's river raise means the board, not the hand they started with.",
          },
          {
            act: "raise",
            say: "Kings might pay it. Most of what calls a raise on this river is a set.",
          },
          {
            act: "fold",
            say: "To a raise, that's discipline. To an ordinary bet, it's fear: they have kings and queens too.",
          },
        ],
      },
    },
    whatIf: [
      {
        ask: "What if you have [Qh Qc] instead?",
        think:
          "Now a call is as good as a raise, and simpler. What's happy to put a lot in against you is kings, aces and ace-king, so a big pot is mostly their idea. The raise was for the hands aces beat and queens don't.",
      },
      {
        ask: "What if the maniac had raised to $10?",
        think:
          "Raise anyway, a bit bigger, because they'll call with king-seven and raise back with ace-five. Then ease off after the flop and let them do the betting. The hand's the same. Which street the money comes from isn't.",
      },
    ],
  },
  again: [
    { holds: { HJ: "Ks Kd" } },
    {
      holds: { HJ: "Jc Jd" },
      luck: "They flopped a set of jacks. You had aces, got a good pot going, and ran into one of the few hands that could hurt you. There's nothing to fix. Raise the next pair as well.",
    },
  ],
};

const nitTripKings: StackSetup = {
  id: "nit-trip-kings",
  title: "Your hand is huge, so make the bet small",
  level: 2,
  tests: ["elastic", "nit", "trips"],
  spot: {
    id: "stack.nit-trip-kings",
    hero: "BTN",
    cards: "Kh Qh",
    stack: 160,
    villains: {
      UTG: { type: "nit", notes: "Checked and folded jacks when an ace came, an hour ago." },
    },
    line: {
      pre: "UTG raise 10, BTN call",
      flop: { cards: "Kd Kc 8s", acts: "UTG bet 12, BTN call" },
      turn: { card: "3h", acts: "UTG check" },
    },
  },
  holds: { UTG: "Js Jd" },
  runout: "Kd Kc 8s 3h 5d",
  coach: {
    about:
      "Three kings, and hardly anything beats you. So the whole hand is about somebody else's jacks. They bet once, you called, and now they've checked because they've started to wonder.",
    plan: "Bet about half the pot, small enough that jacks and tens can talk themselves into it. Then a small one on the river. There's nothing here to protect, so the size only has one job. If they raise it, that's the end of the good news.",
    streets: {
      turn: {
        they: "Two groups. Pocket pairs, nines up to jacks and sometimes aces, that are worried and could still call. And ace-queen or ace-jack that bet the flop, missed and is done, which is nearly half of it.",
        want: "A call from the pairs. The ace-highs aren't paying a dime, so leave them out of it.",
        choices: [
          {
            act: "check",
            grade: "fine",
            say: "Not scary, since nothing can catch up much. You give up a bet from tens to save nothing. If they check the river as well, you've been paid once for trips.",
          },
          {
            act: "bet",
            size: [0, 0.25],
            grade: "fine",
            say: "Called by everything with a pair, and a few ace-highs. It's nearly right. Jacks had a bit more than that in them.",
          },
          {
            act: "bet",
            size: [0.25, 1.05],
            grade: "strong",
            say: "Jacks look at this and think you could have an eight. That's the thought you're charging for.",
          },
          {
            act: "bet",
            grade: "leak",
            say: "Now you have a king, and they know it. This person folded jacks to an ace. They'll fold them to this too.",
          },
          {
            act: "call",
            facing: "raise",
            say: "Eights full or ace-king, mostly. Both beat you, and you win about one time in seven. A raise to double your bet is close to a price for one look. A raise for the stack asks for one in three, and you haven't got it.",
          },
          {
            act: "fold",
            grade: "strong",
            say: "A nit check-raising into a pair of kings isn't doing it with jacks. It feels terrible with trips, and against ace-king and eights it's right.",
          },
          {
            act: "raise",
            say: "What worse hand comes along? There's one king left in the deck, and it's usually sitting next to an ace.",
          },
          { act: "call", grade: "strong", say: "Call, and look unhappy about it." },
        ],
      },
      river: {
        they: "If they called the turn it's a pair of jacks or tens, hoping you have an eight. If the turn was checked, it's still about half ace-high, and they won't bet it.",
        want: "One more small call.",
        choices: [
          {
            act: "check",
            grade: "fine",
            say: "You win the same pot you had. A pair that called before would probably have called again.",
          },
          {
            act: "bet",
            size: [0, 0.7],
            grade: "strong",
            say: "A third to a half. By now they've paid enough to want to see it, and this is a price that lets them.",
          },
          {
            act: "bet",
            say: "If they stay, wonderful. They mostly don't: a big river bet on a board with two kings says one thing, and they've been folding to it since they learned to play.",
          },
          {
            act: "raise",
            say: "Aces and queens might pay a small one. Go big and only full houses and ace-king stay.",
          },
          {
            act: "call",
            facing: "bet",
            say: "Trips is plenty for a call. It's often aces or queens making a last stand, so a small raise might even have been paid.",
          },
          {
            act: "call",
            facing: "raise",
            say: "You're looking at a full house or ace-king. If the price is silly, pay it. If it's a real raise, you know the answer.",
          },
          {
            act: "fold",
            facing: "raise",
            say: "Letting go of trips feels wrong and is often right here. A nit doesn't raise a river with a pair.",
          },
          {
            act: "fold",
            grade: "leak",
            say: "To one bet, with three kings? You do have to call that.",
          },
        ],
      },
    },
    whatIf: [
      {
        ask: "What if it's a rec who raised first and checked the turn?",
        think:
          "Go bigger, three-quarters of the pot or all of it. A rec with jacks doesn't ask what your size means. They ask whether they've got a pair. Same trips, same board, twice the money.",
      },
      {
        ask: "What if you have [8h 7h] instead?",
        think:
          "Then check, happily. The pairs you were getting calls from now beat you, and the ace-highs fold. A hand can win at showdown and still have nobody to bet against.",
      },
    ],
  },
  again: [
    { holds: { UTG: "Ts Tc" } },
    {
      holds: { UTG: "Ad Qs" },
      luck: "Ace-queen, missed, going nowhere. Whatever you bet, they weren't paying it. The half-pot bet is for the times they have a pair, which is about as often.",
    },
  ],
};

const regQueensStacks: StackSetup = {
  id: "reg-queens-stacks",
  title: "Plan three bets before you make one",
  level: 2,
  tests: ["geometric", "3-bet-pot", "reg"],
  spot: {
    id: "stack.reg-queens-stacks",
    hero: "SB",
    cards: "Qh Qs",
    stack: 300,
    villains: {
      BTN: {
        type: "reg",
        notes: "Calls reraises from the button with pairs instead of folding them.",
      },
    },
    line: {
      pre: "BTN raise 10, SB raise 40, BTN call",
      flop: { cards: "9c 6d 2h", acts: "" },
    },
  },
  holds: { BTN: "Ts Td" },
  runout: "9c 6d 2h 4s Kc",
  coach: {
    about:
      "You reraised with queens and got a flop about as good as they come. There's $82 in the pot and $260 behind, a little over three pots. So before you pick a number, work out how it all goes in by the river.",
    plan: "Three ordinary bets do it. $55 now makes the pot $192, about $125 on the turn makes it $440, and what's left is small change. No heroics on any street, and you can't be talked out of the hand.",
    streets: {
      flop: {
        they: "Pairs, mostly sevens up to jacks, ace-king, ace-queen, a few suited things. You're ahead of nearly all of it. What beats you is nines, a set of sixes or deuces now and then, and the odd slow-played kings.",
        want: "Tens, jacks and eights to pay three times. Ace-king to pay once or go away, and you don't mind which.",
        choices: [
          {
            act: "check",
            grade: "fine",
            say: "They'll bet some of the time and you won't lose the hand. But tens like to check back and see a cheap turn, and about one card in six is an ace or a king that kills your action.",
          },
          {
            act: "bet",
            size: [0, 0.2],
            grade: "fine",
            say: "It gets called and it wins. It's also a tiny piece of $260, and it leaves two big bets to find where you could have had three ordinary ones.",
          },
          {
            act: "bet",
            size: [0.2, 1.7],
            grade: "strong",
            say: "Pairs aren't folding to this on a nine-high board. From a third of the pot up, what's left fits into two more normal bets. Around two-thirds makes the river the easy one.",
          },
          {
            act: "bet",
            say: "All of it at once. Tens may well call, which is why it isn't awful. The ace-kings and sevens that would have paid something pay nothing.",
          },
          {
            act: "raise",
            grade: "strong",
            say: "Get it in. In a reraised pot this size, an overpair on a dry board is a hand to go with.",
          },
          {
            act: "call",
            grade: "strong",
            say: "Good. They've put money in with tens or ace-king, and there's room to let them do it again.",
          },
          {
            act: "fold",
            grade: "leak",
            say: "Queens on nine-six-deuce. If this is a fold, stop reraising with them.",
          },
        ],
      },
      turn: {
        they: "The four did nothing for anybody. Whoever called with a pair still has it, and ace-king is running out of excuses.",
        want: "The big middle bet. After this one, the river takes care of itself.",
        choices: [
          {
            act: "check",
            grade: "fine",
            say: "Playable, if you then call. It hands the plan to somebody who might just check it down.",
          },
          {
            act: "bet",
            size: [0, 0.25],
            grade: "fine",
            say: "A pair of tens would have paid more, and most of your stack is still waiting.",
          },
          {
            act: "bet",
            size: [0.25, 0.4],
            say: "Good if the flop went bet, call: the river is still an ordinary bet for the rest. If the flop was checked, there's a lot of stack left and this doesn't move much of it.",
          },
          {
            act: "bet",
            grade: "strong",
            say: "Nobody got better on that card. Two-thirds of the pot leaves a river bet nobody folds to.",
          },
          {
            act: "raise",
            grade: "strong",
            say: "The rest. You're a long way ahead of what bets twice here.",
          },
          {
            act: "call",
            grade: "strong",
            say: "Either way it's going in. Calling keeps their ace-high bluffs coming.",
          },
          {
            act: "fold",
            grade: "leak",
            say: "They can have nines. They can have tens, jacks, ace-king and an idea first.",
          },
        ],
      },
      river: {
        they: "Mostly pairs that have decided you have ace-king. If a king has landed, that story got a bit worse for both of you.",
        want: "The last of it. The pot's so big next to what's left that a pair can't get away.",
        choices: [
          {
            act: "check",
            grade: "fine",
            say: "One card can make this feel right. Ask how many ace-kings called you twice with nothing, though. Tens and jacks are far more likely.",
          },
          {
            act: "bet",
            size: [0, 0.6],
            grade: "strong",
            say: "The rest of it, or a price a pair can live with. They need a good reason to fold tens for this, and one king isn't quite it.",
          },
          {
            act: "bet",
            size: [0.6, 1.1],
            say: "If two streets have been bet and this is what's left, fine, it was going in anyway. If there's still a lot behind, look at the river first: ace-king just got there, and tens need a smaller number than this to look at a king.",
          },
          {
            act: "bet",
            say: "If the streets before were checked, this is a lot to ask a pair of tens for. Something nearer half the pot was on offer.",
          },
          {
            act: "call",
            say: "You're getting a big price with a big hand. Reg rivers have bluffs in them and value bets that queens beat.",
          },
          {
            act: "raise",
            say: "If there's hardly anything left, sure. If there is, a call wins against the same bluffs.",
          },
          {
            act: "fold",
            say: "Only if nearly nothing went in earlier and the bet is huge. Once the pot's built, you're here to the end.",
          },
        ],
      },
    },
    whatIf: [
      {
        ask: "What if the flop is [Ac 6d 2h] instead?",
        think:
          "Now a third to two-thirds of the pot, once, and then have a think. Sevens through jacks still pay you a street. After that it's mostly aces, so the stacks stay where they are. The plan came from the board, not from the queens.",
      },
      {
        ask: "What if you'd both started with $140?",
        think:
          "Then there's $100 behind and $82 in the pot. Bet half now, the rest on the turn, and don't bother planning the river. It's the depth that decides how many bets you need.",
      },
    ],
  },
  again: [
    { holds: { BTN: "Jc Jh" } },
    {
      holds: { BTN: "Ah Kh" },
      luck: "They called along with ace-king and the king came on the last card. From the turn that's about one time in seven. The money went in good, which is the only part you were in charge of.",
    },
  ],
};

const regTopSetCheck: StackSetup = {
  id: "reg-top-set-check",
  title: "A trap somebody will actually walk into",
  level: 2,
  tests: ["slowplay", "reg", "check-raise"],
  spot: {
    id: "stack.reg-top-set-check",
    hero: "HJ",
    cards: "Qs Qc",
    villains: {
      BTN: {
        type: "reg",
        tendencies: ["stabs-when-checked-to"],
        notes: "Four times tonight somebody checked a flop to them. Four bets.",
      },
    },
    line: { pre: "HJ raise 10, BTN call", flop: { cards: "Qh 7d 2s", acts: "" } },
  },
  holds: { BTN: "Jh Th" },
  runout: "Qh 7d 2s 5c Tc",
  coach: {
    about:
      "Top set on a board where nobody can have much. You're holding most of the queens, so there's hardly anybody to call you. If you bet, you hear folds. But this person bets when people check, and that's a kind of money too.",
    plan: "Check, call their bet, and spring it later: check-raise the turn if they fire again, or bet the river yourself if they don't. Betting the flop is fine as well. What costs you is checking and then raising the first small bet, or checking twice and getting nothing.",
    streets: {
      flop: {
        they: "Small pairs, sevens, jack-ten, ace-high. More than half has missed completely. There's one queen left in the deck, so don't wait for somebody to have it.",
        want: "A bet from a hand that would have folded to yours, and then another one from it later.",
        choices: [
          {
            act: "check",
            grade: "strong",
            say: "Three things make this work, and you have all three: no scary cards to come, nothing much that could call you, and somebody who can't leave a checked flop alone.",
          },
          {
            act: "bet",
            grade: "fine",
            say: "Also good, just not as good. Eights and sevens call, and the pot gets going for the two bets after it. You do lose jack-ten, who was about to try something.",
          },
          {
            act: "call",
            facing: "bet",
            grade: "strong",
            say: "Just call. They bet with nothing and nothing can't call a raise.",
          },
          {
            act: "raise",
            facing: "bet",
            grade: "fine",
            say: "You got them to bet with air and then told them to stop. The sevens may stay. The rest was going to try the turn too.",
          },
          {
            act: "call",
            facing: "raise",
            grade: "strong",
            say: "They've raised into top set. Don't interrupt.",
          },
          {
            act: "raise",
            grade: "fine",
            say: "They might have sevens or deuces and love it. If it's a bluff, you just let it off the hook.",
          },
          { act: "fold", grade: "leak", say: "Nothing on this board beats you. Nothing at all." },
        ],
      },
      turn: {
        they: "If they bet the flop, they're somewhere between a seven and a daydream. If you bet and they called, it's sevens, small pairs and a few stubborn ones.",
        want: "The pot to grow now. One street of being quiet was the trap. Two is just quiet.",
        choices: [
          {
            act: "check",
            grade: "fine",
            say: "Good if they've been betting: they often go again, and then you raise. If the flop went check, check, this gives away a second street and the joke's on you.",
          },
          {
            act: "bet",
            grade: "strong",
            say: "Fine. Betting out after check-calling looks odd, and odd gets looked up by a seven.",
          },
          {
            act: "raise",
            grade: "strong",
            say: "Now's the time. They've put in two bets, and there's one card left for them to pay you on.",
          },
          {
            act: "call",
            grade: "strong",
            say: "Still fine if you think they'll fire the river as well. Then raise that one.",
          },
          { act: "fold", grade: "leak", say: "You have the best hand it's possible to have." },
        ],
      },
      river: {
        they: "Pairs that wouldn't mind seeing it, and missed junk that can either bluff or give up.",
        want: "A bet in the pot from one of you. If they won't, you do.",
        choices: [
          {
            act: "check",
            grade: "fine",
            say: "If they bluff, you look brilliant. More often they check behind with a seven and you've won the smallest pot a set can win.",
          },
          {
            act: "bet",
            size: [0, 1.2],
            grade: "strong",
            say: "Around the pot or a bit under. Tens and sevens have to decide whether you're the kind of person who checks a set. Most people decide you aren't.",
          },
          {
            act: "bet",
            say: "It can work on somebody who thinks you're bluffing. Against pairs of sevens, a more ordinary number gets more calls.",
          },
          {
            act: "raise",
            grade: "strong",
            say: "The whole hand was for this. Put the rest in.",
          },
          {
            act: "call",
            facing: "bet",
            grade: "fine",
            say: "You trapped them, they walked in, and you held the door. Two pair and sevens would sometimes have paid a raise.",
          },
          { act: "call", grade: "strong", say: "Yes, of course." },
          { act: "fold", grade: "leak", say: "No." },
        ],
      },
    },
    whatIf: [
      {
        ask: "What if the flop is [Qh Jh 9s]?",
        think:
          "Bet, and don't be clever. Straights are already possible, half the deck changes things, and plenty of hands can call you. Two of the three reasons for checking just disappeared.",
      },
      {
        ask: "What if it's the station on the button?",
        think:
          "Bet all three streets. A station doesn't bet when you check, they check too, and they'd have called with sevens the whole way. A trap needs somebody who moves.",
      },
    ],
  },
  again: [
    { holds: { BTN: "7h 6h" } },
    {
      holds: { BTN: "5h 4h" },
      luck: "They took one stab with five-high and wouldn't have paid a real bet at any point. You got a little from a hand that owed you nothing, and that's as good as it gets here.",
    },
  ],
};

const regAceTen: StackSetup = {
  id: "reg-ace-ten-river",
  title: "How many times will a reg pay you?",
  level: 3,
  tests: ["value-bet", "thin-value", "reg"],
  spot: {
    id: "stack.reg-ace-ten-river",
    hero: "CO",
    cards: "Ac Tc",
    villains: {
      BB: {
        type: "reg",
        notes: "Called a flop and a turn earlier, then folded the river to a big bet.",
      },
    },
    line: {
      pre: "CO raise 10, BB call",
      flop: { cards: "Td 6h 3s", acts: "BB check, CO bet 12, BB call" },
      turn: { card: "8h", acts: "BB check" },
    },
  },
  holds: { BB: "Ks Ts" },
  runout: "Td 6h 3s 8h Qc",
  coach: {
    about:
      "Top pair, best kicker, against somebody who can fold. You've had one bet called. Everyone agrees you're ahead. How many more times you can say so and still get called by worse is where it gets interesting.",
    plan: "One more proper bet, turn or river, and at most a small one after that. Half the pot now and a cheap river is a good line. So is checking now and betting later. Three big ones isn't: by the third, the tens you beat have mostly gone.",
    streets: {
      turn: {
        they: "One in three has a ten or an overpair they've been careful with. About as many have a small pair that's wearing thin. The rest is sixes, eights, straight draws and a little ace-high. Two pair and sets are only a sliver.",
        want: "A call from king-ten, eight-seven and nine-eight, without building a pot only two pair wants to play.",
        choices: [
          {
            act: "check",
            grade: "strong",
            say: "It costs less than you'd think. The small pairs were about to fold, and on the river an eight will call you to see if you gave up. Just make sure you do bet then.",
          },
          {
            act: "bet",
            size: [0, 1.1],
            grade: "strong",
            say: "Tens, eights with a draw and hearts can all call. You're using one of your two bets on the street with the most hands left to pay it.",
          },
          {
            act: "bet",
            size: [1.1, 2],
            grade: "fine",
            say: "Now it's a ten or a good draw or nothing. It isn't losing money, it's just talking to fewer people.",
          },
          {
            act: "bet",
            grade: "leak",
            say: "An enormous bet with one pair. King-ten can fold, and this one can count. The straights and sets are delighted.",
          },
          {
            act: "fold",
            facing: "raise",
            grade: "strong",
            say: "A reg who calls the flop and raises this turn has two pair, a set, a straight or a big draw. One pair does badly against three of those.",
          },
          {
            act: "call",
            say: 'They do raise a few draws, so at a good price it\'s close. You need a plan for the river, and "hope" is most of it.',
          },
          {
            act: "raise",
            grade: "leak",
            say: "All the worse hands fold. You've bluffed with top pair.",
          },
          {
            act: "fold",
            say: "To one bet it's too early. Top pair, best kicker is in good shape.",
          },
        ],
      },
      river: {
        they: "After a turn bet: tens, a few that caught something, and draws that missed and won't call. After a quiet turn: sixes, eights and small pairs that suspect you.",
        want: "If the turn went bet, call: a cheap end to it. If it went check, check: the second bet you saved.",
        choices: [
          {
            act: "check",
            say: "After they've called twice, good. You beat the tens and lose to what improved, and they cancel out. After a quiet turn it's fine, but there was a small bet waiting to be called.",
          },
          {
            act: "bet",
            size: [0, 0.4],
            grade: "strong",
            say: "A small one works on every road here. King-ten and a curious eight pay it, and it doesn't cost much when somebody has better.",
          },
          {
            act: "bet",
            size: [0.4, 0.8],
            say: "All right as the second bet of the hand. As the third, a reg folds their weaker tens to it, and those were the reason to bet.",
          },
          {
            act: "bet",
            say: "You've seen what they do with a big river bet. The tens and eights you beat go away, and the queens and straights stay. If you wanted a bluff, you'd want it to move a queen, and it won't.",
          },
          {
            act: "call",
            facing: "bet",
            say: "If they lead into you after a quiet turn, call a normal size: it can be a thin eight or a missed draw. After they've called twice and then bet, you're beaten more than you'd like.",
          },
          {
            act: "fold",
            facing: "raise",
            grade: "strong",
            say: "Regs find river raises with the goods and hardly anything else.",
          },
          {
            act: "fold",
            say: "Fine when they've called twice and wake up. After a check-check turn it's too tight.",
          },
          {
            act: "call",
            grade: "leak",
            say: "You're hoping for a bluff on the street where even the brave ones have stopped.",
          },
          {
            act: "raise",
            say: "It can move somebody off a queen. That isn't what top pair is for, and a call was enough.",
          },
        ],
      },
    },
    whatIf: [
      {
        ask: "What if it's the station in the big blind?",
        think:
          "Then there's no counting to do. Close to the pot now, and the same again on the river. The station keeps sixes and threes all the way, so the third bet has as many worse hands behind it as the first.",
      },
      {
        ask: "What if you have [Tc 9c] instead?",
        think:
          "Two things move. King-ten, queen-ten and jack-ten were your best customers, and now they beat you. But a seven gives you a straight. So a half-pot turn bet has something to fall back on, and a free card is worth having too. Either's fine. What you can't do any more is bet three times and call it value.",
      },
    ],
  },
  again: [
    { holds: { BB: "9d 8d" } },
    {
      holds: { BB: "Qh Th" },
      luck: "Queen-ten, and the queen arrives. You had them until the last card. If the river cost you a small bet or nothing, that's exactly what the careful size was for.",
    },
  ],
};

const recFlushCard: StackSetup = {
  id: "rec-flush-card-two-pair",
  title: "The flush came. They probably don't have it",
  level: 2,
  tests: ["scare-card", "rec", "value-bet"],
  spot: {
    id: "stack.rec-flush-card-two-pair",
    hero: "CO",
    cards: "Ah Ks",
    stack: 250,
    villains: {
      HJ: {
        type: "rec",
        notes: "Called two bets with a weak ace earlier and looked surprised to lose.",
      },
    },
    line: {
      pre: "HJ call, CO raise 12, HJ call",
      flop: { cards: "Ad Kd 6c", acts: "HJ check, CO bet 18, HJ call" },
      turn: { card: "9d", acts: "HJ check" },
    },
  },
  holds: { HJ: "Kc Tc" },
  runout: "Ad Kd 6c 9d 3s",
  coach: {
    about:
      "Top two pair, and the third diamond lands. Everybody's first thought is the flush. Before you slow down, count how much of what they'd call with is two diamonds, and how much is a weak ace that's as nervous as you are.",
    plan: "Keep betting, at least half the pot and up to all of it. Bet the river too if it's another blank. If they raise you at any point, that's when the diamonds have arrived.",
    streets: {
      turn: {
        they: "A flush is about one hand in twelve. Four in ten have a pair of aces or kings, most of the rest have a smaller pair or one diamond they'd like to improve.",
        want: "Weak aces, kings and single diamonds to pay to see the river.",
        choices: [
          {
            act: "check",
            grade: "leak",
            say: "You've checked because of one hand in twelve, and the other eleven got a free card. Some of them have one diamond and just drew to a flush for nothing.",
          },
          {
            act: "bet",
            size: [0, 0.48],
            grade: "fine",
            say: "It gets calls, and a single diamond gets a bargain. You're letting the scary card pick your size.",
          },
          {
            act: "bet",
            size: [0.48, 2],
            grade: "strong",
            say: "A weak ace calls this because it's an ace. So does anybody with the queen of diamonds and a dream. Both are behind.",
          },
          {
            act: "bet",
            say: "Now the weak aces do start to believe in diamonds. You're ahead when you make it, and less often when it's called.",
          },
          {
            act: "call",
            facing: "raise",
            say: "Recs don't raise this card with one pair. You have four outs to a full house and a bit of hope that it's a smaller two pair. The price decides.",
          },
          {
            act: "fold",
            say: "Hard to do and often right. A raise on this card is the flush saying so.",
          },
          {
            act: "raise",
            say: "Over a bet, that's fine: they bet aces too. Over a raise, you're putting in the rest against diamonds.",
          },
          {
            act: "call",
            grade: "fine",
            say: "They've bet into you. A call is safe, and there was room for a raise against a pair of aces.",
          },
        ],
      },
      river: {
        they: "If they called the turn, aces, kings and missed single diamonds. If it was checked, all of that plus the stuff that would have folded.",
        want: "One more from the weak ace. They've got top pair and a story about it.",
        choices: [
          {
            act: "check",
            grade: "leak",
            say: "A flush would usually have raised by now. You beat nearly everything they've been calling with.",
          },
          {
            act: "bet",
            size: [0, 0.45],
            grade: "fine",
            say: "Called by any ace. Any ace was calling a bit more.",
          },
          {
            act: "bet",
            grade: "strong",
            say: "Top pair pays here more than it should. That's the habit you're betting on.",
          },
          {
            act: "fold",
            facing: "raise",
            say: "Usually right. They've had two chances to raise and waited for the last card, which is what somebody with a flush they weren't sure about does.",
          },
          {
            act: "call",
            facing: "raise",
            say: "Two pair beats their aces, and their aces don't raise. You can look if it's cheap.",
          },
          {
            act: "call",
            facing: "bet",
            grade: "strong",
            say: "They'll do this with an ace often enough. Raising mostly hears from flushes.",
          },
          {
            act: "raise",
            say: "Some weak aces pay it. Flushes pay it too, and they were never folding.",
          },
          {
            act: "fold",
            grade: "leak",
            say: "Top two, one bet. Pay the man, or more likely get paid.",
          },
        ],
      },
    },
    whatIf: [
      {
        ask: "What if they'd bet the turn themselves, for the size of the pot?",
        think:
          "Different animal. A rec who checked the flop and then fires big when the third diamond lands likes the diamond. Call, because aces and kings do it sometimes and you can still fill up. Don't raise.",
      },
      {
        ask: "What if you have [As Qs] instead of ace-king?",
        think:
          "Still a bet, a bit smaller, and probably check the river. Weak aces still pay you. What you've lost is the cushion: ace-king had their two pairs beaten, and ace-queen doesn't.",
      },
    ],
  },
  again: [
    { holds: { HJ: "As 7s" } },
    {
      holds: { HJ: "8d 7d" },
      luck: "This was the one in twelve. They had the flush and you paid for finding out. If you bet the turn and let it go to a raise, you played it well. The other eleven are why you bet.",
    },
  ],
};

const quadsNobodyKnows: StackSetup = {
  id: "quads-nobody-knows",
  title: "Four of a kind and nobody to tell",
  level: 1,
  tests: ["nuts", "slowplay", "value-target"],
  spot: {
    id: "stack.quads-nobody-knows",
    hero: "HJ",
    cards: "8c 8d",
    villains: {
      BB: {
        type: "unknown",
        notes: "New to the table. Bought in for the usual amount and posted straight away.",
      },
    },
    line: { pre: "HJ raise 10, BB call", flop: { cards: "Js 8h 8s", acts: "BB check" } },
  },
  holds: { BB: "Kh Jh" },
  runout: "Js 8h 8s 5d Tc",
  coach: {
    about:
      "You will not have a better hand this month. Now the hard part: next to nobody can catch you, so there's nothing to protect, and everybody's instinct is to check and hope. But the pot is $21, and hands like jacks, spades and pocket pairs would pay right now.",
    plan: "Bet it like you'd bet ace-jack or a flush draw: a normal bet on the flop, a normal one on the turn, a big one on the river. The eights are all yours, but the jacks aren't.",
    streets: {
      flop: {
        they: "Jacks, spade draws, ten-nine, small pairs: about a third of what they called with has some reason to stay. The rest is two cards that missed, and no size keeps those.",
        want: "To start a pot with that third. The other two-thirds was going to give up on the turn too.",
        choices: [
          {
            act: "check",
            say: "Everyone does it, and now and then they catch a pair and pay you. More often you've turned three bets into two, or one. The jack that would have called didn't get asked.",
          },
          {
            act: "bet",
            size: [0, 0.45],
            grade: "fine",
            say: "In the pot, at least, and nobody's frightened. A jack was good for more.",
          },
          {
            act: "bet",
            grade: "strong",
            say: "It looks like any bet on a board with a flush draw. That's the disguise: do what you'd do with a hand that needed protecting.",
          },
          {
            act: "call",
            grade: "strong",
            say: "They're putting money in by themselves. You can stand there.",
          },
          {
            act: "raise",
            grade: "strong",
            say: "Against a jack or a big draw, more money now is more money later. It's hard to lose value when they already like it.",
          },
          { act: "fold", grade: "leak", say: "Check your cards again." },
        ],
      },
      turn: {
        they: "Jacks and draws, if there's been a bet. Most of the deck, if there hasn't.",
        want: "A pot by the river that's worth having the nuts in.",
        choices: [
          {
            act: "check",
            say: "One free card, maybe, to let them make something. Two in a row and you'll be showing quads to win $21 and hearing about it for a year.",
          },
          {
            act: "bet",
            size: [0, 0.45],
            grade: "fine",
            say: "Small keeps in a few more. Jacks and spades didn't need the help.",
          },
          {
            act: "bet",
            grade: "strong",
            say: "Draws have one card left and will pay for it. Charge them, since they hardly ever win even when they get there.",
          },
          {
            act: "raise",
            grade: "strong",
            say: "They've got something. A spade that makes their flush would be the best card in the deck for you, but the money's here now.",
          },
          {
            act: "call",
            grade: "strong",
            say: "Fine too, if you think they'll bet again. Just don't let the river go check, check.",
          },
          { act: "fold", grade: "leak", say: "There's being careful and there's this." },
        ],
      },
      river: {
        they: "A jack, a pair that turned up late, or a busted draw that can only pay if it bluffs.",
        want: "A call from a jack. Think about what a jack can afford, then ask for that.",
        choices: [
          {
            act: "check",
            grade: "leak",
            say: "You're waiting for a bluff from somebody who has mostly been checking. A jack calls a bet and it doesn't make one.",
          },
          {
            act: "bet",
            size: [0, 0.4],
            grade: "fine",
            say: "Gets a look from small pairs. If they've been calling, though, they were good for a proper one.",
          },
          {
            act: "bet",
            grade: "strong",
            say: "No street after this. The draws missed, and that's the story a jack will tell while it reaches for chips.",
          },
          { act: "raise", grade: "strong", say: "Everything. Slowly, if you can manage it." },
          {
            act: "call",
            say: "If there's nothing left to raise with, great. If there is, you've just been kind to a stranger.",
          },
          { act: "fold", grade: "leak", say: "This would be a first." },
        ],
      },
    },
    whatIf: [
      {
        ask: "What if you have [Jd Jc] on this flop?",
        think:
          "Nearly as strong, and it plays the other way for a reason. You hold two of the jacks, so the hand that pays quads hardly exists any more. Bet for the draws and the odd eight if you like. If you ever want to check a monster once, that's the better one.",
      },
      {
        ask: "What if it's the maniac in the big blind?",
        think:
          "Now a check is a real play, because they'll bet with anything and keep going. The hand didn't change. You check when somebody else will do the betting, not when your cards are pretty.",
      },
    ],
  },
  again: [
    { holds: { BB: "Ts 9s" } },
    {
      holds: { BB: "Ad 6d" },
      luck: "Ace-high, no spade, no interest. Quads usually win a small pot, sadly. Checking might have scraped a few dollars off them this time, and it'd still cost you the jacks and draws the rest of the time.",
    },
  ],
};

const freeFlopWeakKing: StackSetup = {
  id: "free-flop-weak-king",
  title: "Top pair you got for free",
  level: 2,
  tests: ["kicker", "limp", "pot-control"],
  spot: {
    id: "stack.free-flop-weak-king",
    hero: "BB",
    cards: "Kc 4d",
    stack: 120,
    villains: {
      UTG: { type: "station", notes: "Hasn't raised a hand since they sat down." },
      SB: { type: "whale" },
    },
    line: { pre: "UTG call, SB call", flop: { cards: "Kh 7s 2d", acts: "SB check" } },
  },
  holds: { UTG: "7h 6h", SB: "Jd 9c" },
  runout: "Kh 7s 2d Ts 3h",
  coach: {
    about:
      "Nobody raised, so you're here with king-four and top pair. It's a good hand and a bad one at once. Good against the sevens and pocket pairs that these two call with. Bad the moment somebody wants to play for $118.",
    plan: "Bet the flop, about the pot, because it's only $6. After that go easy: one more small bet, turn or river, and check the other. If either of them raises, throw it away and lose $10.",
    streets: {
      flop: {
        they: "Limpers. The station has kings with better kickers in there, sevens, pocket pairs, ace-high. The whale could have anything at all, which mostly means nothing.",
        want: "A seven or a small pair to call. $6 is nothing to win, so give it a reason to grow while you're most likely best.",
        choices: [
          {
            act: "check",
            grade: "leak",
            say: "\"It's only king-four.\" It's also top pair against two people who call with sevens, and a free card for all the nothing out there.",
          },
          {
            act: "bet",
            size: [0, 0.75],
            grade: "fine",
            say: "Right idea. $3 into $6 is what people put in the jar for a laugh, and a seven was good for more.",
          },
          {
            act: "bet",
            size: [0.75, 2.2],
            grade: "strong",
            say: "Any pair calls and it still only costs a few dollars. Limped pots are where a full-sized bet is cheapest.",
          },
          {
            act: "bet",
            say: "Too much of a statement for one weak pair. The hands that call this one have a better king.",
          },
          {
            act: "fold",
            facing: "raise",
            grade: "strong",
            say: "Your four isn't beating anything that raises. A few dollars, no regrets.",
          },
          {
            act: "call",
            facing: "raise",
            say: "The whale, maybe once. The station doesn't raise, so when they do, listen.",
          },
          {
            act: "raise",
            say: "Somebody's bet, and you may well be ahead. But a raise mostly keeps in the kings that have you beaten.",
          },
          { act: "call", grade: "strong", say: "Top pair, small bet, cheap look. Good." },
          {
            act: "fold",
            say: "To a small bet from either of them, too soon. Top pair is a real hand in a limped pot.",
          },
        ],
      },
      turn: {
        they: "If you've been called: a king now and then, but more often sevens, little pairs and ace-high that want to see one more.",
        want: "A small pot and a showdown. You've been paid once, and one more small one would be nice.",
        choices: [
          {
            act: "check",
            say: "Good after a flop bet: your kicker is a four and there's no hurry. If nobody's bet yet, you've let the sevens off twice.",
          },
          {
            act: "bet",
            size: [0, 0.8],
            grade: "strong",
            say: "Still ahead of most of what called, and it's still a small number. Leave it there if they come along again.",
          },
          {
            act: "bet",
            size: [0.8, 1.1],
            grade: "fine",
            say: "You're ahead of what called, so it makes money. It also makes a pot where the next bet is a third of your stack, and your kicker's a four.",
          },
          {
            act: "bet",
            say: "The pot was small for a reason. Make it big and you'll be playing for stacks with a four.",
          },
          {
            act: "fold",
            facing: "raise",
            grade: "strong",
            say: "Quick and cheap. Limped pots don't get raised by worse kings.",
          },
          {
            act: "call",
            say: "From the whale, or for a few dollars, all right. From the station, a bet is a better king or two pair more than it's a seven.",
          },
          {
            act: "raise",
            say: "Over a tiny stab from the whale, fair enough. Otherwise you had a nice little hand in a nice little pot. Now you have a nice little hand in a big one.",
          },
          {
            act: "fold",
            say: "To a normal bet it depends who. The station, sure. The whale takes too many swings for that.",
          },
        ],
      },
      river: {
        they: "Sevens, a ten that turned up, tiny pairs, and nothing. Better kings too, and they've usually just been calling.",
        want: "To show the king and collect. A small bet if there's only been one so far.",
        choices: [
          {
            act: "check",
            say: "Right after two paid streets: that was the plan, and you win most of these. If only one bet has gone in, or none, a pair of sevens would have called a few dollars more.",
          },
          {
            act: "bet",
            size: [0, 0.6],
            grade: "strong",
            say: "Fine, keep it modest. These two call to see it, and most of what sees it loses.",
          },
          {
            act: "bet",
            size: [0.6, 1.1],
            say: "As the second bet of the hand, it's still only a few dollars. As the third it's most of what you sat down with, on a king with a four next to it, and that was never the plan.",
          },
          {
            act: "bet",
            say: "Even here, a bet much bigger than the pot gets the best of what they have. Your king isn't up to that.",
          },
          {
            act: "fold",
            facing: "raise",
            grade: "strong",
            say: "Right. A river raise from people who call.",
          },
          {
            act: "call",
            facing: "raise",
            grade: "leak",
            say: "They've got the king with a kicker, or better. You knew that before you put the chips in.",
          },
          {
            act: "call",
            say: "Cheap, and you're curious: the whale bluffs enough, the station doesn't. Judge it by who's betting.",
          },
          { act: "raise", grade: "leak", say: "King-four isn't a hand you raise a river with." },
          {
            act: "fold",
            say: "Against the station it saves money. Against the whale it gives some away.",
          },
        ],
      },
    },
    whatIf: [
      {
        ask: "What if you have [Kc Jh] instead?",
        think:
          "Now bet all three. The jack beats most of the kings that limp, so when somebody calls the river with king-six you're pleased. The kicker decides how many streets you get, and nothing else about the hand changed.",
      },
      {
        ask: "What if the station raises your flop bet to $30?",
        think:
          "Fold, and don't even sigh. Hasn't raised a hand since sitting down, remember. You'll have lost one small bet.",
      },
    ],
  },
  again: [
    { holds: { UTG: "Ad 7d", SB: "9h 2h" } },
    {
      holds: { UTG: "Ks 8s", SB: "Qd 4s" },
      luck: "A better king, by a kicker nobody's proud of. If you bet small and stopped, it cost a few dollars. That's the price of getting sevens to pay you all the other times.",
    },
  ],
};

const recSmallLead: StackSetup = {
  id: "rec-small-lead",
  title: "Eight dollars is an invitation",
  level: 1,
  tests: ["donk-bet", "bet-sizing-tell", "rec"],
  spot: {
    id: "stack.rec-small-lead",
    hero: "HJ",
    cards: "Qd Jd",
    stack: 250,
    villains: {
      BB: {
        type: "rec",
        notes: "Bet $6 into $25 earlier with a weak pair, got raised, and called.",
      },
    },
    line: {
      pre: "HJ raise 10, BB call",
      flop: { cards: "Qh Js 4c", acts: "BB bet 8" },
    },
  },
  holds: { BB: "Ks Qc" },
  runout: "Qh Js 4c 6h Ac",
  coach: {
    about:
      "You flopped top two and somebody bet $8 at you before you could do anything. A little bet like that is a little hand asking to see the next card cheaply. You don't have to give it that price.",
    plan: "Raise to $30 or more, and then bet the turn and river. They've told you they have something and told you they're not sure about it, and this is the person who calls when they're not sure.",
    streets: {
      flop: {
        they: "A queen with a so-so kicker, a jack, king-ten, ten-nine, a four, ace-high having a poke. Sets and two pair usually bet more than this, or wait to raise you.",
        want: "Their pair in a bigger pot, before a king, an ace or a ten makes everybody nervous.",
        choices: [
          {
            act: "raise",
            size: [0, 0.45],
            grade: "fine",
            say: "A raise, so they pay something. They'd have paid twice this to find out whether a jack is good.",
          },
          {
            act: "raise",
            facing: "bet",
            grade: "strong",
            say: "Queens call, jacks call, king-ten calls. $8 was the price they wanted. This is the price you want.",
          },
          {
            act: "call",
            facing: "bet",
            grade: "fine",
            say: "You're not in trouble, but you've agreed to their price with the best hand. Plenty of the deck puts a straight or a scare on this board, and then it's hard to get the money in.",
          },
          {
            act: "raise",
            grade: "strong",
            say: "They came over the top with $250 stacks. Fours can beat you, and so can a couple of others. King-queen and ace-queen do this too, on a good night for you.",
          },
          {
            act: "call",
            grade: "strong",
            say: "Fine. Top two is well ahead of most hands that get excited here.",
          },
          { act: "fold", grade: "leak", say: "Two pair, eight dollars, and a rec. No." },
        ],
      },
      turn: {
        they: "The six is nobody's friend. Queens, jacks and straight draws, and none of them caught up.",
        want: "A big one while the straights are still only draws.",
        choices: [
          {
            act: "check",
            grade: "leak",
            say: "King-ten and ten-nine get a free look at the card that beats you, and a queen gets out of paying.",
          },
          {
            act: "bet",
            size: [0, 0.45],
            grade: "fine",
            say: "They call, and the draws are pleased with the price.",
          },
          {
            act: "bet",
            grade: "strong",
            say: "Two-thirds of the pot or more. A queen isn't leaving, and the draws are paying too much.",
          },
          {
            act: "raise",
            grade: "strong",
            say: "They've bet again. A raise now gets most of the stack in with one card to come, and you're ahead.",
          },
          {
            act: "call",
            facing: "bet",
            grade: "fine",
            say: "It works out if the river's harmless. You're giving a draw the price it asked for, again.",
          },
          {
            act: "call",
            facing: "raise",
            say: "A turn raise from a rec has real hands in it, fours above all. You still beat ace-queen and the big draws, and you can fill up. Call more than you fold.",
          },
          {
            act: "fold",
            say: "Against a bet, much too soon. Against a very big raise it's only close, and close isn't a fold with two pair.",
          },
        ],
      },
      river: {
        they: "Whoever's left has a queen, a jack, or a draw that either got there or didn't. An ace is the bad one: it fills king-ten, and it puts ace-queen and ace-jack in front of you as well. Then it's about even whether you're still best.",
        want: "One more call from one pair. They've been paying since the flop.",
        choices: [
          {
            act: "check",
            say: "Good if the last card is an ace or a king: a lot of what calls beats you now, and you've been paid already. On a harmless one, you've let a queen see it for nothing.",
          },
          {
            act: "bet",
            size: [0, 1.1],
            say: "On a harmless card, yes, most of the pot: a queen has called everything else. On an ace, a third of the pot is about all a queen will pay, and ace-queen will pay whatever you like.",
          },
          {
            act: "bet",
            say: "It works on a blank. On a card that fills a straight, you're asking a lot of a pair of queens.",
          },
          {
            act: "call",
            facing: "bet",
            say: "On a blank, call: a queen is betting for you. On an ace, the size decides. A small one is their usual small hand. A big one, from somebody who bets small when they're unsure, is king-ten or a better two pair.",
          },
          {
            act: "call",
            facing: "raise",
            say: "A river raise from a rec is a very good hand, usually better than two pair. If the price is tiny, fine.",
          },
          {
            act: "fold",
            facing: "raise",
            say: "Good. They called and called, and now they've raised. That's a straight or a set far more than it's ace-queen.",
          },
          {
            act: "raise",
            say: "On a blank, yes: a queen will call. When the card is an ugly one, call instead.",
          },
          {
            act: "fold",
            say: "To a small bet, no: you've got two pair and they like pairs. To a big one on an ace, it's a real option.",
          },
        ],
      },
    },
    whatIf: [
      {
        ask: "What if they'd bet $25 instead of $8?",
        think:
          "Still raise, just expect better company. Big from a rec is a hand they like: ace-queen, fours, a two pair of their own. You're ahead of most of it, so nothing changes in what you do. What changes is how relaxed you are when they come back at you.",
      },
      {
        ask: "What if you have [Ad 9d]?",
        think:
          "Then fold, or raise once as a bluff if you've seen them give up. $8 is a good price, but you have nothing and no draw. Cheap isn't the same as good.",
      },
    ],
  },
  again: [
    { holds: { BB: "Jh Th" }, runout: "Qh Js 4c 6h 2s" },
    {
      holds: { BB: "Kd Th" },
      luck: "King-ten, and the ace came. They were drawing to eight cards and paid far too much for them. If you got the money in on the flop and turn, you'd like to play this one again every night.",
    },
  ],
};

const jacksUnderAQueen: StackSetup = {
  id: "jacks-under-a-queen",
  title: "One overcard isn't a reason to stop",
  level: 3,
  tests: ["overcard", "thin-value", "rec"],
  spot: {
    id: "stack.jacks-under-a-queen",
    hero: "UTG",
    cards: "Jd Jc",
    stack: 160,
    villains: {
      BTN: {
        type: "rec",
        notes: "Called a turn bet with fourth pair a few hands ago, then folded the river.",
      },
    },
    line: {
      pre: "UTG raise 10, BTN call",
      flop: { cards: "9s 5c 3h", acts: "UTG bet 14, BTN call" },
      turn: { card: "Qd", acts: "" },
    },
  },
  holds: { BTN: "As Qs" },
  runout: "9s 5c 3h Qd 7c",
  coach: {
    about:
      "Jacks were an overpair until a second ago. Now there's a queen, you're first to act, and checking feels responsible. First ask what called you on nine-five-three. Not many of those hands have a queen in them.",
    plan: "Bet again, a normal amount, half the pot to all of it. If they call, a smaller bet on a quiet river is fine and so is checking. If they raise, jacks are finished. Don't let one card do the work of a raise.",
    streets: {
      turn: {
        they: "Nines, fives, threes, small pocket pairs and ace-high that didn't believe you. That's more than nine hands in ten. The queens are ace-queen, king-queen and friends, and most of the other overcards folded the flop.",
        want: "Nines and pocket pairs to pay again. They think the queen scared you, so it can scare them a bit too and still leave you ahead.",
        choices: [
          {
            act: "check",
            grade: "fine",
            say: "It keeps things small, and you can call a bet. It also lets ace-high draw for free and lets a nine off. The queen did hardly any of what you're giving it credit for.",
          },
          {
            act: "bet",
            size: [0, 0.4],
            grade: "fine",
            say: "Better than a check. If you're ahead nearly nine times in ten, though, you can ask for more than this.",
          },
          {
            act: "bet",
            size: [0.4, 1.7],
            grade: "strong",
            say: "A nine calls. Eights and sevens call. Ace-high pays or leaves. The one hand in ten with a queen calls as well, and you can live with that.",
          },
          {
            act: "bet",
            grade: "fine",
            say: "All in is a lot for one pair with a card over it. Nines do call this sometimes, so it isn't a disaster, but queens call it every time.",
          },
          {
            act: "fold",
            facing: "raise",
            grade: "strong",
            say: "There it is. Two pair, a set or a queen that's very pleased. Jacks beat none of it.",
          },
          {
            act: "call",
            facing: "raise",
            say: "You're looking for two cards in the deck, and that's before the river bet.",
          },
          {
            act: "call",
            grade: "strong",
            say: "You checked, they bet, you're still ahead of a lot of it. One call is right.",
          },
          {
            act: "raise",
            say: "It gets worse pairs to fold and queens to stay. If you wanted money in, betting first was the way.",
          },
          {
            act: "fold",
            grade: "leak",
            say: "To one bet, because a queen exists? They bet nines and nothing here too.",
          },
        ],
      },
      river: {
        they: "Nines and smaller pairs, mainly. If they've called two streets, the share with a queen or better has crept up to about one in five.",
        want: "A cheap last call from a nine, or a free showdown. Either's fine by now.",
        choices: [
          {
            act: "check",
            grade: "fine",
            say: "Perfectly sensible with jacks. You give up a little from nines and you never have to face a raise.",
          },
          {
            act: "bet",
            size: [0, 0.75],
            grade: "strong",
            say: "Thin, and good. This person doesn't like folding a nine, and there are more than two worse pairs for every hand that beats you.",
          },
          {
            act: "bet",
            say: "The nines start folding about here, and then only queens are left to call. Less would have made more.",
          },
          {
            act: "call",
            facing: "bet",
            say: "A small bet, yes. A big one from a rec who's been calling has moved past nines. Check how much it is before you decide.",
          },
          {
            act: "fold",
            facing: "bet",
            say: "To something big, that's a good fold. To a little one, you're too far ahead of nines and missed ace-high.",
          },
          {
            act: "fold",
            grade: "strong",
            say: "They raised the river. Whatever that is, it isn't a nine.",
          },
          {
            act: "call",
            grade: "leak",
            say: "Recs don't raise rivers with hands that jacks beat.",
          },
          { act: "raise", grade: "leak", say: "Queens call and nines go. Just call, or don't." },
        ],
      },
    },
    luck: "They had one of the few queens, and a good one. Betting the turn was still right against everything that called that flop. If you stopped after that, or folded when it got expensive, you got off lightly.",
    whatIf: [
      {
        ask: "What if the turn is the [Ad] instead of the queen?",
        think:
          "Now slow down: check, or bet very small. Ace-high was a big part of what called the flop, and it just stopped being ace-high. It's the hands they had that matter, not how tall the card is.",
      },
      {
        ask: "What if it's the nit who called the flop?",
        think:
          "One small bet at most. A nit called with tens, eights and sets. The tens and eights won't stand another real bet, and the sets will.",
      },
    ],
  },
  again: [{ holds: { BTN: "9h 8h" } }, { holds: { BTN: "Ah 5h" } }],
};

const whaleKingNine: StackSetup = {
  id: "whale-king-nine",
  title: "Top pair, bad kicker, best customer",
  level: 1,
  tests: ["inelastic", "whale", "kicker"],
  spot: {
    id: "stack.whale-king-nine",
    hero: "BTN",
    cards: "Ks 9s",
    stack: 160,
    villains: {
      CO: {
        type: "whale",
        notes: "Paid off three streets with a pair of fours and said it was close.",
      },
    },
    line: {
      pre: "CO call, BTN raise 12, CO call",
      flop: { cards: "Kd 8h 2c", acts: "CO check" },
    },
  },
  holds: { CO: "8d 5d" },
  runout: "Kd 8h 2c Qs 4d",
  coach: {
    about:
      "King-nine isn't much of a kicker, and most nights you'd bet it once or twice and go home. This isn't most nights. The person across from you limps with half the deck and calls with any pair on it.",
    plan: "Bet all three streets, close to the pot each time. There's $148 behind and it fits. Slow down if they raise big, and otherwise don't invent reasons to.",
    streets: {
      flop: {
        they: "Two cards. About one in five has an eight or a deuce or a pocket pair, one in twenty has a king, and lots of the others will call once because it's early.",
        want: "Three bets from an eight. The better kings are out there, but there are three or four worse pairs for every one of them.",
        choices: [
          {
            act: "check",
            grade: "leak",
            say: "Checking to be careful about your nine. They don't know about your nine. They know they've got an eight.",
          },
          {
            act: "bet",
            size: [0, 0.45],
            grade: "fine",
            say: "Called, sure. The pot was $27 and you had a chance to make it triple that.",
          },
          {
            act: "bet",
            grade: "strong",
            say: "Pot or thereabouts. If the size doesn't change who calls, pick the size that pays you.",
          },
          {
            act: "call",
            say: "Whale raises are wider than anybody's. Top pair can see one more card without embarrassment.",
          },
          {
            act: "fold",
            say: "Not yet, to this person. They raise with eights when they're in a good mood, and they're usually in a good mood.",
          },
          {
            act: "raise",
            say: "They could have worse, and they could have two pair. A call keeps the worse in and costs less when it's the other thing.",
          },
        ],
      },
      turn: {
        they: "Eights, deuces, ace-high, and a queen now and then that's just become a hand. All of it's staying.",
        want: "The second big one. The queen helps you more than it hurts, because king-queen would mostly have raised before the flop.",
        choices: [
          {
            act: "check",
            grade: "leak",
            say: 'You saw a queen and thought of king-queen. They saw a queen and thought "I still have an eight."',
          },
          {
            act: "bet",
            size: [0, 0.45],
            grade: "fine",
            say: "Money in, less than there was. The river's going to need a bigger bet than it should.",
          },
          {
            act: "bet",
            grade: "strong",
            say: "Two-thirds of the pot, the whole pot, all of it: they call with the same hands. You're ahead of about six in seven.",
          },
          {
            act: "call",
            facing: "bet",
            grade: "fine",
            say: "They've taken the lead. Could be a queen, could be a mood. You're fine, though an eight would have called a raise too.",
          },
          {
            act: "call",
            facing: "raise",
            say: "Two pair or better mostly, with some fun in it. If the rest of your stack isn't much, go with it.",
          },
          {
            act: "raise",
            say: "Over a bet, that's good: an eight calls anyway. Over a raise, they've usually got it.",
          },
          {
            act: "fold",
            say: "To a single bet, no. To a big raise it's close, and you won't be wrong often enough to feel clever.",
          },
        ],
      },
      river: {
        they: "Any pair that got this far is going to the end. That's them, not a guess.",
        want: "The rest of it, from an eight.",
        choices: [
          {
            act: "check",
            grade: "leak",
            say: "They were going to call. You could have shown them king-nine and been paid for the privilege.",
          },
          {
            act: "bet",
            size: [0, 0.45],
            grade: "fine",
            say: "A fair price for a fair hand. You're not dealing with somebody who asks for a fair price.",
          },
          {
            act: "bet",
            grade: "strong",
            say: "Big, and calmly. Fours, eights and queens all want to know.",
          },
          {
            act: "call",
            facing: "bet",
            grade: "strong",
            say: "Call a whale's river bet with top pair. Some of them are real and some are weather.",
          },
          {
            act: "call",
            facing: "raise",
            say: "A raise on the end leans strong even from here. If it's only a few more dollars, pay to see it.",
          },
          {
            act: "raise",
            say: "They do call with worse, so it's not mad. A plain call loses less on the days they've got it.",
          },
          {
            act: "fold",
            say: "To one bet, you'd be folding the hand you've been betting. To a big raise, that's allowed.",
          },
        ],
      },
    },
    whatIf: [
      {
        ask: "What if it's a reg in that seat?",
        think:
          "One bet, maybe a small second one, and check the rest. A reg folds eights by the turn. What's still calling then is king-ten and up, and your nine loses to every one of those.",
      },
      {
        ask: "What if they lead out for the pot on the turn?",
        think:
          "Call. From a rec that's a hand they like. From a whale it's a queen, an eight, a gutshot or boredom, and top pair is ahead of enough of it. You'd just stop raising.",
      },
    ],
  },
  again: [
    { holds: { CO: "Ah 2h" } },
    {
      holds: { CO: "Kh Tc" },
      luck: "King-ten. Your kicker was one pip short, and it cost you a stack that three bets would usually have won. Next time it's an eight, and you'll want to have bet it the same way.",
    },
  ],
};

export const VALUE_1: readonly StackSetup[] = [
  secondPairTwoStreets,
  limpedPotSmallSet,
  stationNutFlush,
  nitSmallBets,
  acesBehindANit,
  nitTripKings,
  regQueensStacks,
  regTopSetCheck,
  regAceTen,
  recFlushCard,
  quadsNobodyKnows,
  freeFlopWeakKing,
  recSmallLead,
  jacksUnderAQueen,
  whaleKingNine,
];

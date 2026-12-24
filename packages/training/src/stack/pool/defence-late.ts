/** They bet or raise the turn or river: second bets, big bets, tiny bets, and believing them. */
import type { StackSetup } from "../types";

const aceHighVsStab: StackSetup = {
  id: "ace-high-against-a-stab",
  title: "Ace-high is a hand",
  level: 2,
  tests: ["stab", "showdown-value", "reg"],
  spot: {
    id: "stack.ace-high-against-a-stab",
    hero: "HJ",
    cards: "As Jd",
    stack: 120,
    villains: {
      BB: {
        type: "reg",
        tendencies: ["stabs-when-checked-to"],
        notes:
          "You check, they bet. It's happened three times tonight and you haven't seen a hand yet.",
      },
    },
    line: {
      pre: "HJ raise 10, BB call",
      flop: { cards: "9c 6d 2h", acts: "BB check, HJ check" },
      turn: { card: "4s", acts: "BB bet 12" },
    },
  },
  holds: { BB: "Kd Td" },
  runout: "9c 6d 2h 4s Qc",
  coach: {
    about:
      "You missed, you checked, and they took that as an invitation. Easy to shrug and let $21 go. But they'd bet here with any two cards that hadn't won yet, and ace-jack beats most of those as it stands.",
    plan: "Call, and act last on the river. If they give up, turn your ace over, or bet most of the pot: they come out about level. If they bet the river too, you can let it go. Raising to about $40 now is all right, it just spends more to chase off hands you were mostly beating.",
    streets: {
      turn: {
        they: "Nines, sixes and the occasional trap. Then king-ten, queen-ten, jack-ten, and straight draws like eight-seven and five-three. About half of it hasn't got a pair.",
        want: "The pot, from somebody who doesn't much want it either. $12 to win $33 needs about one in four, and you win nearly half the time.",
        choices: [
          {
            act: "call",
            grade: "strong",
            say: "You beat the king-highs right now, and you have six cards that make top pair. Act last on the river and see what they do.",
          },
          {
            act: "raise",
            grade: "fine",
            say: "Half of it folds, and that's nice. But the half that folds is mostly king-highs and straight draws you were ahead of, and you've put $40 at risk to win $33. Calling keeps those in, with a stab at the river still in them.",
          },
          {
            act: "fold",
            grade: "leak",
            say: '"I have nothing." You have the best hand quite a lot. Let this go and they\'ll do it to you until closing time.',
          },
        ],
      },
      river: {
        they: "If they check, they've given up or they have a small pair that wants a showdown. If they bet again, it's a pair or better more often, plus a few that won't let go.",
        want: "To win it quietly.",
        choices: [
          {
            act: "bet",
            size: [0.5, 1.3],
            grade: "strong",
            say: "Be clear what it's for. The king-highs fold, and you were beating those. It pays when about four in ten of their pairs let go as well, and sixes and fours do that for a real bet. It comes out about level with checking.",
          },
          {
            act: "bet",
            grade: "fine",
            say: "Small, a six calls and the king-highs you were beating leave. Huge, you're risking most of your stack to move a pair that would have moved for less.",
          },
          {
            act: "check",
            grade: "strong",
            say: "Good. Ace-high beats everything they were only trying on, and nothing worse was calling a bet. A pair of sixes takes it off you sometimes, and that's part of the price.",
          },
          {
            act: "call",
            say: "If you've paired, yes. With ace-high still, a second bet is asking a lot of it. Close when it's small.",
          },
          {
            act: "fold",
            say: "With ace-high, fine. One stab is a habit. Two is more like a hand.",
          },
          {
            act: "raise",
            say: "It can work on somebody who stabs. It's also your stack, and they do have nines.",
          },
        ],
      },
    },
    whatIf: [
      {
        ask: "What if it's the station who bets the turn?",
        think:
          "Fold. A station who bets has a pair, and won't fold it to your raise either. Ace-high beats people who bet with nothing. It doesn't beat people who only bet with something.",
      },
      {
        ask: "What if you have [Kc Qd]?",
        think:
          "Closer. King-high loses to their ace-highs and beats fewer of their misses. You still have six cards to pair. Raising is better than calling now, because you need the fold more.",
      },
    ],
  },
  again: [
    {
      holds: { BB: "9h 8h" },
      luck: "This time they had the nine. If you called and gave up when they kept going, you lost $12 finding out. The habit you saw is still a habit.",
    },
  ],
};

const acesUpBeaten: StackSetup = {
  id: "aces-up-and-a-river-shove",
  title: "Two pair, on a board with one of its own",
  level: 2,
  tests: ["paired-board", "rec", "underbluff"],
  spot: {
    id: "stack.aces-up-and-a-river-shove",
    hero: "CO",
    cards: "Ah Jd",
    stack: 250,
    villains: {
      BB: { type: "rec", notes: "Paid off a river with third pair earlier. Has never raised one." },
    },
    line: {
      pre: "CO raise 10, BB call",
      flop: { cards: "Jc 8s 4d", acts: "BB check, CO bet 14, BB call" },
      turn: { card: "Ad", acts: "BB check, CO bet 35, BB call" },
      river: { card: "8h", acts: "BB check, CO bet 60, BB allin" },
    },
  },
  holds: { BB: "As 8c" },
  runout: "Jc 8s 4d Ad 8h",
  coach: {
    about:
      "Aces and jacks looked unbeatable on the turn, and nearly was. Then the eight came again, you bet for value, and somebody who only calls has pushed in $131 more. They checked, waited for you, and raised.",
    plan: "Fold. You've put in $119 and it still isn't close. The bet was a good one. The answer to it was \"I have an eight.\"",
    streets: {
      river: {
        they: "Ace-eight, jack-eight, king-eight, a set of fours that filled up. They called the flop with an eight, called the turn because that's what they do, and then the best card in the deck landed.",
        want: "To notice that your hand shrank. $131 to win $370 needs 26%, and you win this about once in thirty.",
        choices: [
          {
            act: "fold",
            grade: "strong",
            say: "There's a lot out there with your name on it, and none of it changes what they have. A rec who raises a river has the goods, even when the story's annoying.",
          },
          {
            act: "call",
            grade: "leak",
            say: '"I have two pair." So does the board, nearly: an eight now beats aces and jacks. For them to be bluffing, they\'d have to be a different person from the one who sat down.',
          },
        ],
      },
    },
    whatIf: [
      {
        ask: "What if the river is the [2h] and they shove?",
        think:
          "Still scary, but now it's jack-eight, ace-eight, ace-four and sets against your aces and jacks, and you beat all the two pairs. Call. The eight took you from ahead of those hands to behind them.",
      },
      {
        ask: "What if they'd only called your $60?",
        think:
          "Then you win most of the time, and the bet was right. An ace, a jack, even a stubborn pair of tens pays it. Betting for value and folding to the raise go together. You don't have to pick one.",
      },
    ],
  },
  again: [{ holds: { BB: "Kc 8c" } }],
};

const dearDraw: StackSetup = {
  id: "flush-draw-too-dear",
  title: "The draw that costs too much",
  level: 2,
  tests: ["implied-odds", "flush-draw", "pot-odds"],
  spot: {
    id: "stack.flush-draw-too-dear",
    hero: "BB",
    cards: "6s 5s",
    stack: 140,
    villains: {
      HJ: {
        type: "unknown",
        notes: "Bet $12, then $55 the moment the king came. Hasn't looked at the board since.",
      },
    },
    line: {
      pre: "HJ raise 10, BB call",
      flop: { cards: "As 8s 3d", acts: "BB check, HJ bet 12, BB call" },
      turn: { card: "Kc", acts: "BB check, HJ bet 55" },
    },
  },
  holds: { HJ: "Ah Qd" },
  runout: "As 8s 3d Kc 2s",
  coach: {
    about:
      "Nine spades and one card to come. The flop price was good, so you took it. Now it's $55, and the old habit says you've come this far. This one you can settle with a sum, before the river gets a vote.",
    plan: "Fold. Even if they paid you their whole stack each time a spade came, it wouldn't cover the $55.",
    streets: {
      turn: {
        they: "A good ace, two pair, a set. New people bet this much on the second street with a hand. Whatever it is, it's beating six-high.",
        want: "One card, at a price that makes sense. A spade comes about one time in five. $55 to win $100 needs better than one in three.",
        choices: [
          {
            act: "fold",
            grade: "strong",
            say: "You'd have $63 left if you called, so the most this can ever win you is $163. One time in five you win that. The other four you lose $55, which is $220. That's the whole argument, and it's a good one.",
          },
          {
            act: "call",
            grade: "leak",
            say: "\"I'll make it back when I hit.\" With $63 behind you can't, not even if they pay it off with their eyes shut. And six-high spades aren't the best ones out there.",
          },
          {
            act: "raise",
            grade: "leak",
            say: "All in needs folds, and they've just made it plain that they like this board. Called, you're one in five for your stack.",
          },
        ],
      },
      river: {
        they: "The same good hand, wondering whether you were on spades.",
        want: "If the spade came: your money in. If it didn't: nothing you do now can win.",
        choices: [
          {
            act: "check",
            say: "Without the spade, right. With it, they might not bet for you, so I'd rather do it myself.",
          },
          {
            act: "bet",
            say: "With the spade, all of it: there isn't much left and a good ace finds it hard to fold. Without it, you're bluffing somebody who has just told you they like their hand.",
          },
          { act: "call", say: "With the flush, of course. Without it you have six-high." },
          { act: "fold", say: "Without the spade, yes." },
          {
            act: "raise",
            say: "With the flush, whatever's left. Bigger spades exist, but not often enough to worry with this much in there.",
          },
        ],
      },
    },
    luck: "The spade came. It'll feel as if the fold cost you a stack. It comes one time in five, and the other four you'd be out $55. Folds don't get graded by the next card.",
    whatIf: [
      {
        ask: "What if you'd both started with $400?",
        think:
          "Now there's $323 behind after a call. One in five, and you need about $125 more on average when the spade comes. From a good ace that's possible, so it's close to a call. It'd be a proper one if your spades were bigger.",
      },
      {
        ask: "What if they'd bet $20?",
        think:
          "$20 to win $65 needs a bit under one in four. You're one in five, and there's enough behind to make up the gap. Call. The hand isn't good or bad: the price is.",
      },
    ],
  },
  again: [{ runout: "As 8s 3d Kc Jh" }],
};

const flushOnPairedBoard: StackSetup = {
  id: "flush-on-a-paired-river",
  title: "A big flush that isn't big enough",
  level: 3,
  tests: ["nuts", "nit", "deep"],
  spot: {
    id: "stack.flush-on-a-paired-river",
    hero: "BTN",
    cards: "Kd Jd",
    stack: 400,
    villains: {
      CO: { type: "nit", notes: "Two hours in. Hasn't been all in, and hasn't been close." },
    },
    line: {
      pre: "CO raise 12, BTN call",
      flop: { cards: "Td 7d 3s", acts: "CO bet 18, BTN call" },
      turn: { card: "2d", acts: "CO bet 45, BTN raise 120, CO call" },
      river: { card: "Ts", acts: "CO allin" },
    },
  },
  holds: { CO: "Tc Th" },
  runout: "Td 7d 3s 2d Ts",
  coach: {
    about:
      "You made your flush on the turn, raised it, and got called by a person who folds for a living. Then the ten paired and they've put in $250. A king-high flush is a wonderful hand. It's also second or third on the list of hands in this pot.",
    plan: "Fold. You're $150 in and $250 deep in trouble. The same shove with $50 behind would be a call, and that's what the extra money changes.",
    streets: {
      river: {
        they: "Start with what a nit calls $120 with: a set, or the ace of diamonds with another one. Then ask which of those shoves when the ten pairs. Sevens and threes just filled up. Tens have four of them. Ace-high flushes were ahead of you all along.",
        want: "To find something they'd do this with that you beat. $250 to win $553 needs 31%. There's queen-nine of diamonds, some nights, and not much else.",
        choices: [
          {
            act: "fold",
            grade: "strong",
            say: "A flush this good, folded for this much, by somebody who knows why. The nit was never going to risk $250 on something that a king-high flush beats.",
          },
          {
            act: "call",
            grade: "leak",
            say: '"I can\'t fold a flush." Plenty of deep stacks have moved across the table after that sentence. You lose to each full house and each flush with the ace, and those are the hands that shove.',
          },
        ],
      },
    },
    whatIf: [
      {
        ask: "What if you'd both started with $200?",
        think:
          "Then there's $50 left to call into about $350, and you need one in eight. There are seven ways to have the tens, sevens and threes, so one or two smaller flushes that go in for the last $50 are enough. For $50, even a nit puts in a queen-high flush. Call. For $250 they don't, and that's the whole difference.",
      },
      {
        ask: "What if you have [Ad Jd] here?",
        think:
          "Now it's only the full houses and four tens, seven ways in all. But $250 to win $553 still needs 31%, so you want three or four worse flushes that shove. Which ones? This nit raised before the flop with [Kd Qd] and not many others. If they'd shove that and nothing smaller, it's still a fold. Against somebody who can't slow down with any flush, call.",
      },
    ],
  },
  again: [{ holds: { CO: "7s 7h" } }, { holds: { CO: "Ad 8d" } }],
};

const limpedOverbet: StackSetup = {
  id: "overbet-in-a-limped-pot",
  title: "Nobody bets that much at nothing",
  level: 1,
  tests: ["overbet", "population-read", "kicker"],
  spot: {
    id: "stack.overbet-in-a-limped-pot",
    hero: "SB",
    cards: "Td 8d",
    stack: 120,
    villains: {
      BTN: {
        type: "unknown",
        notes: "Limped, bet $6, and then reached for a much taller stack of chips.",
      },
      UTG: { type: "rec" },
    },
    line: {
      pre: "UTG call, BTN call, SB call, BB check",
      flop: {
        cards: "Ts 6c 2h",
        acts: "SB check, BB check, UTG check, BTN bet 6, SB call, BB fold, UTG fold",
      },
      turn: { card: "Qc", acts: "SB check, BTN bet 35" },
    },
  },
  holds: { BTN: "2c 2s" },
  runout: "Ts 6c 2h Qc 3d",
  coach: {
    about:
      "Four people limped in and there was $8 to fight over. You had top pair for a street. Now there's $20 in the middle, and somebody you don't know has bet $35 at it. Ask who does that, and with what.",
    plan: "Fold, and lose $8. You were never going to win much here with a ten and an eight, so there's no reason to lose much either.",
    streets: {
      turn: {
        they: "Limpers have odd two pairs and small sets that a raiser wouldn't: queen-ten, deuces, sixes, ten-six. Then a few good queens. People who are bluffing at $20 don't usually risk $35 to do it.",
        want: "To keep a small pot small. $35 to win $55 needs nearly four in ten.",
        choices: [
          {
            act: "fold",
            grade: "strong",
            say: "It might be a bluff. With an average stranger and a bet that size, it needs to be one four times in ten, and it's closer to one.",
          },
          {
            act: "call",
            grade: "leak",
            say: "\"It's too big, it must be a bluff.\" Sometimes, from somebody clever. From most people a strange big bet is a big hand that's worried you'll leave.",
          },
          {
            act: "raise",
            grade: "leak",
            say: "Your whole stack over a pot of limps, with a pair that's now second pair and a bad kicker.",
          },
        ],
      },
      river: {
        they: "Exactly what they had. A blank card doesn't change two pair or a set.",
        want: "Not to turn one mistake into two.",
        choices: [
          { act: "check", grade: "strong", say: "Yes. If they check behind, you got a cheap one." },
          {
            act: "bet",
            grade: "leak",
            say: "They've told you they have it. You're now telling them you don't believe it, with a ten.",
          },
          {
            act: "call",
            grade: "leak",
            say: "They bet more than the pot and then bet again. You need them to be making it all up, and nobody makes up two of those in a limped pot.",
          },
          {
            act: "fold",
            grade: "strong",
            say: "Right. The turn was dearer than it needed to be, and the river's free.",
          },
          {
            act: "raise",
            grade: "leak",
            say: "There's no hand that bets twice like this and then folds.",
          },
        ],
      },
    },
    whatIf: [
      {
        ask: "What if they'd bet $10 instead of $35?",
        think:
          "Then call. It could be a queen, a worse ten, a six, or them poking at a small pot to see if anybody minds. $10 to win $30 needs one in four, and you can look at a river.",
      },
      {
        ask: "What if you have [Th 6h] here?",
        think:
          "Two pair, but queen-ten and three sets still beat you, and those are most of what does this. Against $35 it's close to a coin flip on a good day. Call once and don't raise. Limped pots are where two pair goes to lose.",
      },
    ],
  },
  again: [{ holds: { BTN: "Qh Tc" } }],
};

const maniacThirdBullet: StackSetup = {
  id: "maniac-third-bullet",
  title: "Second pair, and all your chips",
  level: 3,
  tests: ["hero-call", "maniac", "bluff-catcher"],
  spot: {
    id: "stack.maniac-third-bullet",
    hero: "BTN",
    cards: "Ts 9s",
    stack: 240,
    villains: {
      UTG: {
        type: "maniac",
        notes:
          "Has shoved three rivers tonight and been called each time. King-high, jack-high, and a set.",
      },
    },
    line: {
      pre: "UTG raise 15, BTN call",
      flop: { cards: "Qd Tc 4h", acts: "UTG bet 20, BTN call" },
      turn: { card: "6c", acts: "UTG bet 50, BTN call" },
      river: { card: "2h", acts: "UTG allin" },
    },
  },
  holds: { UTG: "Kd Qs" },
  runout: "Qd Tc 4h 6c 2h",
  coach: {
    about:
      "Second pair, a nine for a kicker, and $155 to call. You'd fold it to nearly anybody. This is the nearly. All the straight draws missed, and the person betting is the one who bets those.",
    plan: "Call. You need to be right about one time in three. Count the misses, count the queens, and this person doesn't have to bluff with all of the first pile to get you there. Then turn over whatever it is with good grace.",
    streets: {
      river: {
        they: "King-jack, ace-jack, jack-nine, jack-eight, nine-eight: the draws that never came, around fifty to seventy ways to have them. Queens, big pairs and sets come to about the same. If they shove all the good ones, they need to shove a bit under half of the misses for this to be a call. The note says they do.",
        want: "To pay for the bluffs without needing them to be bluffing each time. $155 to win $328 needs 32%.",
        choices: [
          {
            act: "call",
            grade: "strong",
            say: "Your ten beats every draw that missed, and it's the same as holding ace-ten here: you're not beating a queen either way. This is what calling the first two bets was for.",
          },
          {
            act: "fold",
            grade: "fine",
            say: "Three showdowns isn't a lot to put $155 on, so I understand it. You'd be right against nearly everybody else. Just notice that all the obvious draws missed, and that this is the person who bets them.",
          },
        ],
      },
    },
    luck: "King-queen. They had it, and it cost you the lot. You'll be shown something like that about half the time, and you only needed to be good one time in three. If you only call when you can't lose, you're not catching bluffs, you're just calling with the best hand.",
    whatIf: [
      {
        ask: "What if it's the nit who shoves?",
        think:
          "Fold it, and fold a good queen as well. A nit with a missed king-jack checks the river and sighs. The bet's the same size, and it's made of completely different cards.",
      },
      {
        ask: "What if you have [Js Th] instead?",
        think:
          "Same pair, slightly worse call. You're holding a jack, and nearly all of their missed draws have a jack in them. It's still enough against this person. Against somebody closer to the line, it'd be the reason to fold.",
      },
    ],
  },
  again: [{ holds: { UTG: "Jd 8d" } }, { holds: { UTG: "Kh Jh" } }],
};

const maniacTurnRaise: StackSetup = {
  id: "maniac-raises-the-turn",
  title: "Raised on the turn by the wrong person",
  level: 2,
  tests: ["maniac", "range", "commitment"],
  spot: {
    id: "stack.maniac-raises-the-turn",
    hero: "HJ",
    cards: "Ad Qh",
    stack: 250,
    villains: {
      BB: {
        type: "maniac",
        notes: "Raised a turn half an hour ago, got called, and turned over a gutshot.",
      },
    },
    line: {
      pre: "HJ raise 10, BB call",
      flop: { cards: "Qs 9c 4d", acts: "BB check, HJ bet 15, BB call" },
      turn: { card: "6h", acts: "BB check, HJ bet 40, BB raise 110" },
    },
  },
  holds: { BB: "Td 8d" },
  runout: "Qs 9c 4d 6h 2s",
  coach: {
    about:
      "Fold one pair to a turn raise. It's one of the best rules in low-stakes poker, and it's a rule about who's doing the raising. This is the person it wasn't written for.",
    plan: "Call, and expect to call the rest on the river unless it's a card that fills the straights. All in now charges the draws, but it lets go of the ones with nothing, and those are why you're still here.",
    streets: {
      turn: {
        they: "Two pair for real, like queen-six and nine-six, about four in ten. Then ten-eight, jack-ten, jack-eight: draws, with a drawer's optimism. A queen with a worse kicker, and a few that are just noise.",
        want: "To get to the end against all of that. $70 to win $201 needs 26%. If the last $115 always goes in too, it's 37% for the lot. You're ahead of more than half of it, so both are fine.",
        choices: [
          {
            act: "call",
            grade: "strong",
            say: "You're not saying they have nothing. You're saying they do this with enough of nothing. Calling lets those keep firing.",
          },
          {
            act: "raise",
            grade: "fine",
            say: "You're ahead of what they raise with, so it isn't wrong, and a ten-eight that calls is putting its money in with about eight good cards. But the gutshots and the noise fold, and they were going to bet the river for you.",
          },
          {
            act: "fold",
            grade: "leak",
            say: "Right against five people out of six. You'd be using the nit's rulebook on the one who hasn't read it.",
          },
        ],
      },
      river: {
        they: "Two pair that's still there, and draws that got here empty-handed with a pot this size to look at. This person bets both.",
        want: "To call and not enjoy it.",
        choices: [
          {
            act: "call",
            grade: "strong",
            say: "There's a lot in the middle, and most rivers miss most of the draws. If they've got queen-six, they've got queen-six.",
          },
          {
            act: "fold",
            say: "If a seven, an eight or a jack landed, a lot of those draws just got there, and I can see it. Otherwise you called the turn for this bet.",
          },
          {
            act: "check",
            grade: "strong",
            say: "If they've gone quiet, take it. A free win against somebody who usually charges.",
          },
          {
            act: "bet",
            say: "They checked, so a worse queen might pay a small one. The missed draws won't.",
          },
          { act: "raise", say: "There'll be nothing left to raise. Call." },
        ],
      },
    },
    whatIf: [
      {
        ask: "What if the rec makes this raise?",
        think:
          "Fold. When a caller stops calling on the turn, it's two pair or a set. With a draw they'd have just called. Same board, same $110, and top pair goes from ahead of half to ahead of hardly any.",
      },
      {
        ask: "What if you have [Jc Jd]?",
        think:
          "You still beat the draws and lose to the two pairs, but now worse queens have you beaten as well. It's still a call against this person, by less, and I wouldn't shove it.",
      },
    ],
  },
  again: [
    {
      holds: { BB: "Qc 6c" },
      luck: "Queen-six. They raised with the thing they were supposed to have. About four times in ten that's what you'll see, and you can afford it: even for the whole stack you only had to be right a bit over one time in three.",
    },
  ],
};

const regThirdBet: StackSetup = {
  id: "reg-bets-the-queen",
  title: "One in three, and nobody's sure",
  level: 3,
  tests: ["bluff-to-value", "reg", "bluff-catcher"],
  spot: {
    id: "stack.reg-bets-the-queen",
    hero: "BB",
    cards: "Kc Jc",
    villains: {
      BTN: {
        type: "reg",
        notes: "You've seen two river bets from them. One thin top pair, one missed flush draw.",
      },
    },
    line: {
      pre: "BTN raise 10, BB call",
      flop: { cards: "Js 8s 4d", acts: "BB check, BTN bet 12, BB call" },
      turn: { card: "3h", acts: "BB check, BTN bet 35, BB call" },
      river: { card: "Qh", acts: "BB check, BTN bet 80" },
    },
  },
  holds: { BTN: "As 5s" },
  runout: "Js 8s 4d 3h Qh",
  coach: {
    about:
      "Top pair until the queen, second pair since. The spades missed. They've bet three times, and this is somebody who can have it or not have it. No trick to this one: you count both sides and see which is bigger than the price.",
    plan: "Call. It's close, and nobody sensible will shout at you for folding. The missed spades and small straight draws are just about enough, and the note says they'll use them.",
    streets: {
      river: {
        they: "Ahead of you: ten-nine, which the queen filled, queens, aces and kings, two pair and sets, about two in three. Behind you: missed spades, seven-six, six-five, ace-five, a worse jack now and then. That's the other third, if they fire most of what missed.",
        want: "To be right 29% of the time. $80 to win $195, and by my count you're a few points over it.",
        choices: [
          {
            act: "call",
            grade: "strong",
            say: "You'll be wrong more often than right and still make money, which is an odd feeling worth getting used to.",
          },
          {
            act: "fold",
            grade: "fine",
            say: "Not much in it. If you'd never seen them bet a missed draw, I'd be folding with you, because most people check those.",
          },
          {
            act: "raise",
            grade: "leak",
            say: "They'd have $63 to call for a pot of over $400. Nobody folds a queen at that price, let alone two pair. A call already beats all the bluffs, so all this does is pay the better hands another $63.",
          },
        ],
      },
    },
    whatIf: [
      {
        ask: "What if the river is the [3d], pairing the board?",
        think:
          "Easier. The queen gave them ten-nine, and all those queens. On the three, those are misses too, and nothing that was drawing got there. It's bluffs against overpairs, ace-jack and sets, and there are now plenty of the first. Call and hardly think.",
      },
      {
        ask: "What if you have [Ks Jd] instead?",
        think:
          "It looks better and it calls worse. You're holding one of the spades you want them to have missed with, so there are fewer bluffs left. It's close to nothing either way now.",
      },
    ],
  },
  again: [
    { holds: { BTN: "7s 6s" } },
    {
      holds: { BTN: "Tc 9c" },
      luck: "Ten-nine, and the queen was the card. About two times in three you're shown something better here. The call is for the other one.",
    },
  ],
};

const secondBarrel: StackSetup = {
  id: "second-barrel-on-the-king",
  title: "The king that helps them, not you",
  level: 3,
  tests: ["barrel", "population-read", "scare-card"],
  spot: {
    id: "stack.second-barrel-on-the-king",
    hero: "BTN",
    cards: "9s 8s",
    villains: {
      CO: { type: "unknown", notes: "First night here. Polite, quiet, and hasn't shown a hand." },
    },
    line: {
      pre: "CO raise 10, BTN call",
      flop: { cards: "9d 6h 3c", acts: "CO bet 12, BTN call" },
      turn: { card: "Kc", acts: "CO bet 35" },
    },
  },
  holds: { CO: "Ad Jh" },
  runout: "9d 6h 3c Kc 2s",
  coach: {
    about:
      "Top pair on the flop became second pair on the turn, because the card that came was a king and they're the one who raised before the flop. It's a great card to bluff. The question is whether this person does.",
    plan: "Fold. It's close, and a call isn't a blunder. But an average stranger who bets twice, with a king out there, has you beaten more than the price can stand.",
    streets: {
      turn: {
        they: "Overpairs from tens up, which were ahead all along. Ace-king and king-queen, which just got there. Sets. On the other side, ace-jack, queen-jack and the odd eight-seven. From the average person it's about one in five that you're beating.",
        want: "To be sure you're not just being stubborn. $35 to win $82 needs 30%, and there's a river bet to come.",
        choices: [
          {
            act: "fold",
            grade: "strong",
            say: "They'll sometimes have ace-jack, and you'll never know. Against somebody new, a second bet is a hand until you've seen it not be one.",
          },
          {
            act: "call",
            grade: "fine",
            say: "I get it, and against a reg it's what I'd do. If you do call, know now what you're doing when they bet the river, because that's where it gets expensive.",
          },
          {
            act: "raise",
            grade: "leak",
            say: "You're trying to push somebody off a king with a pair of nines. It'd be a better bluff with a hand that couldn't win any other way.",
          },
        ],
      },
      river: {
        they: "If they bet a third time, it's a king or an overpair or better, nearly all of it. If they check, it's a pocket pair that hates the king, or ace-high that ran out of nerve.",
        want: "A free showdown.",
        choices: [
          {
            act: "check",
            grade: "strong",
            say: "After they check, take it. Nines win a fair amount of these.",
          },
          {
            act: "bet",
            grade: "leak",
            say: "Tens and jacks don't fold as often as you'd like, and nothing worse than a nine calls.",
          },
          {
            act: "call",
            say: "Unless it's tiny, no. Three bets from a stranger is the clearest thing they've said all night.",
          },
          { act: "fold", grade: "strong", say: "Right. Calling twice was already generous." },
          {
            act: "raise",
            grade: "leak",
            say: "They bet three times. They're not about to have a change of heart.",
          },
        ],
      },
    },
    luck: "They had ace-jack. You folded the best hand, and they got away with one. If they do this with ace-jack as often as they do it with a king, you should call, and you'll find that out by watching. Not by paying $35 to guess.",
    whatIf: [
      {
        ask: "What if it's the maniac betting the king?",
        think:
          "Call, and expect to call again. A king is just another card they're happy to bet at. You go from beating one hand in five to beating more than half.",
      },
      {
        ask: "What if the turn is [4c] and not [Kc]?",
        think:
          "Closer, and it turns on what they do with ace-king now it's missed twice. If they bet it again, you're beating a big part of this and you call. If they stop, and most strangers do, what's still betting is tens and up, and it's the same fold on a friendlier-looking card.",
      },
    ],
  },
  again: [{ holds: { CO: "Ks Qs" } }, { holds: { CO: "Ah As" } }],
};

const setOnAStraight: StackSetup = {
  id: "bottom-set-on-a-straight-board",
  title: "Behind, and still allowed to call",
  level: 3,
  tests: ["out", "set", "reverse-implied-odds"],
  spot: {
    id: "stack.bottom-set-on-a-straight-board",
    hero: "BTN",
    cards: "6c 6d",
    stack: 300,
    villains: {
      BB: {
        type: "rec",
        notes:
          "Made a straight earlier and bet it. The board paired on the river and they still paid off $120.",
      },
    },
    line: {
      pre: "BTN raise 10, BB call",
      flop: { cards: "Th 9d 6s", acts: "BB check, BTN bet 18, BB call" },
      turn: { card: "8c", acts: "BB bet 60" },
    },
  },
  holds: { BB: "Qc Jc" },
  runout: "Th 9d 6s 8c 2h",
  coach: {
    about:
      "Three sixes on ten-nine-six was a lovely flop. The eight is the ugliest card in the deck: a lone seven has a straight, and so does queen-jack. They were checking to you. Now they've stopped.",
    plan: "Call the $60, as somebody drawing to a full house and not as somebody with a big hand. If the board pairs, get it all in. If it doesn't and they bet big again, fold.",
    streets: {
      turn: {
        they: "Straights, more than eight times in ten. Queen-jack most of all, then the sevens. A pair with a seven to its name now and then. They called the flop with exactly those hands, and this is the card they were waiting for.",
        want: "Ten cards: three tens, three nines, three eights and the last six. That's a bit better than one in five to have a full house, and there's money behind for when it happens.",
        choices: [
          {
            act: "call",
            grade: "strong",
            say: "$60 to win $117 isn't enough on its own. You need to win about $100 more when the board pairs. There's $212 behind, and you've watched them pay with a straight on a paired board. That's what makes it a call.",
          },
          {
            act: "fold",
            grade: "fine",
            say: "You've read it perfectly, and that's the hard part. You've just missed that a set can still get there. Against somebody who'd shut down when the board pairs, folding would be right.",
          },
          {
            act: "raise",
            grade: "leak",
            say: "\"I have to protect my set.\" From what? They're already there. All a raise does is put more in while you're one in five.",
          },
        ],
      },
      river: {
        they: "Still the straight. If the board paired, they may not have noticed what it did for you.",
        want: "A paired board and their stack. If it hasn't paired, to lose nothing more.",
        choices: [
          {
            act: "fold",
            say: "If the board didn't pair, this is the other half of the plan, and the half people skip. Three sixes beat nothing they bet twice. If it paired, you have the full house: don't you dare.",
          },
          {
            act: "call",
            say: "If it paired, raise if there's anything left, and call if there isn't. If it didn't pair, you're paying to look at queen-jack.",
          },
          { act: "raise", say: "Full house: everything, now. No pair on the board: please no." },
          {
            act: "check",
            say: "If it didn't pair and they've checked, take the free showdown and be pleased. If it paired, you need to bet.",
          },
          {
            act: "bet",
            say: "Paired board: as big as you like, straights call. Otherwise nothing worse calls and nothing better folds.",
          },
        ],
      },
    },
    luck: "The board didn't pair. Nearly four times in five it won't, and you lose the $60 and stop. That was the right $60 to lose, as long as it was only $60.",
    whatIf: [
      {
        ask: "What if you'd both started with $130?",
        think:
          "Then after calling $60 there's about $42 left to win, and against a straight you needed about $100. If you're sure it's a straight, it's a fold: drawing to a full house needs a pile behind it. You do have to be sure. With so little left, one hand in ten that's only two pair is enough to turn it back into a call.",
      },
      {
        ask: "What if you have [9c 9s] and they have the same straight?",
        think:
          "A bigger set has the same ten cards here, so it's the same call. The size of your three of a kind stopped mattering when the straight arrived. Now you're all just hoping for a pair on the board.",
      },
    ],
  },
  again: [
    {
      runout: "Th 9d 6s 8c Ts",
      luck: "The ten paired the board and their straight got very expensive. That's the one time in five. Notice what paid for it: not the $60, but everything they put in afterwards.",
    },
  ],
};

const stationFourDiamonds: StackSetup = {
  id: "station-bets-four-diamonds",
  title: "Four diamonds and no diamond",
  level: 1,
  tests: ["station", "scare-card", "overpair"],
  spot: {
    id: "stack.station-bets-four-diamonds",
    hero: "CO",
    cards: "Ac As",
    villains: { BB: { type: "station", notes: "Has bet one river all night. It was a straight." } },
    line: {
      pre: "CO raise 10, BB call",
      flop: { cards: "Td 6d 2s", acts: "BB check, CO bet 15, BB call" },
      turn: { card: "4d", acts: "BB check, CO bet 30, BB call" },
      river: { card: "Qd", acts: "BB bet 75" },
    },
  },
  holds: { BB: "Ad 9c" },
  runout: "Td 6d 2s 4d Qd",
  coach: {
    about:
      "You had the best hand for two streets and charged for it properly. Now there are four diamonds on the table, none in your hand, and the person who only calls has bet first. The hand didn't go wrong. It just ended.",
    plan: "Fold, and don't look for a reason not to. One diamond of any size beats you, and nobody was easier to read.",
    streets: {
      river: {
        they: "A diamond. It takes only one now, and they called two bets on a board that already had two and then three of them. About nine times in ten, that's what bets here.",
        want: "To leave with $145. $75 to win $186 needs 29%, and you have about half of that.",
        choices: [
          {
            act: "fold",
            grade: "strong",
            say: "You bet when you were ahead and stopped when you weren't. That's the entire job, even when the pot goes the other way.",
          },
          {
            act: "call",
            grade: "leak",
            say: "\"I have aces, though.\" You have two pretty cards that don't include a diamond. A station bets the river about once a night, and it's when this happens.",
          },
          {
            act: "raise",
            grade: "leak",
            say: "There's no bluffing a person who has a flush and has never folded a pair.",
          },
        ],
      },
    },
    whatIf: [
      {
        ask: "What if they check the river to you?",
        think:
          "Check behind. They'd call a bet with a small diamond and fold very little you beat. Aces win a fair few of those showdowns, and it costs nothing to find out.",
      },
      {
        ask: "What if one of your aces is the [Ad]?",
        think:
          "Then you have the best flush there is on this board and it's a different evening. Raise all in. They have a diamond, they like it, and they'll call with a five of them.",
      },
    ],
  },
  again: [{ holds: { BB: "Kd Th" } }],
};

const stationTrips: StackSetup = {
  id: "station-leads-the-paired-card",
  title: "The quiet one bets when the eight pairs",
  level: 1,
  tests: ["trips", "station", "paired-board"],
  spot: {
    id: "stack.station-leads-the-paired-card",
    hero: "HJ",
    cards: "Ah Ad",
    villains: {
      BB: {
        type: "station",
        notes: "Checked and called every street of the last three pots, winning or losing.",
      },
    },
    line: {
      pre: "HJ raise 10, BB call",
      flop: { cards: "Ks 8d 6c", acts: "BB check, HJ bet 15, BB call" },
      turn: { card: "8h", acts: "BB bet 50" },
    },
  },
  holds: { BB: "9s 8s" },
  runout: "Ks 8d 6c 8h 2d",
  coach: {
    about:
      "Aces, an ordinary flop, a call. The turn pairs the eight, and a person who has checked every street for an hour puts $50 in first. You have a big hand. They have a big clue.",
    plan: "Fold. It's $25 lost with aces, which is a fine result against three eights. If you call, a check on the river is the end of it: don't bet it for them.",
    streets: {
      turn: {
        they: "Eights. All of them: ace-eight, king-eight, queen-eight, nine-eight, eight-seven. That's most of what a station calls the flop with and suddenly bets. A king would just have checked and called again.",
        want: "To hear what they said. $50 to win $101 needs a third, and against an eight, aces win one time in twenty.",
        choices: [
          {
            act: "fold",
            grade: "strong",
            say: "The bet wouldn't mean much from most people. From somebody who doesn't bet, it's as good as seeing the cards.",
          },
          {
            act: "call",
            grade: "leak",
            say: "\"They could have a king.\" They could, and they'd check it. You're also paying for the river, where they bet again and you wonder again.",
          },
          {
            act: "raise",
            grade: "leak",
            say: "Now it's a big pot, and the only hands in it are three eights and yours.",
          },
        ],
      },
      river: {
        they: "The eight, still. If they've checked, it might have been a king having a moment.",
        want: "A cheap ending.",
        choices: [
          {
            act: "check",
            grade: "strong",
            say: "Good. If it was a king you win, and if it was an eight they've let you off.",
          },
          {
            act: "bet",
            say: "They call with anything, so with aces that's usually a bet. But they led the turn, and that turned most of their anything into eights. Small, if at all.",
          },
          {
            act: "call",
            grade: "leak",
            say: "Two bets from somebody who doesn't bet. What would a third clue look like?",
          },
          { act: "fold", grade: "strong", say: "Yes. Aces lose their charm around here." },
          {
            act: "raise",
            grade: "leak",
            say: "They don't fold. That's their whole thing. And this time they're right.",
          },
        ],
      },
    },
    whatIf: [
      {
        ask: "What if the maniac leads for $50 on that card?",
        think:
          "Call. A maniac bets the paired card because it's scary, with a six, a king, or a draw to nothing. You have aces, and that's plenty against a person whose bets don't come with a reason.",
      },
      {
        ask: "What if the turn is [2h] and they bet $50 anyway?",
        think:
          "Still a warning, a quieter one. Now it's two pair, a set, or a good king that got brave, and you beat that last one. Call once, and fold if they do it again.",
      },
    ],
  },
  again: [{ holds: { BB: "Qc 8c" } }],
};

const thirdDiamond: StackSetup = {
  id: "whale-bets-the-third-diamond",
  title: "The scary card and the person who isn't",
  level: 2,
  tests: ["scare-card", "whale", "overpair"],
  spot: {
    id: "stack.whale-bets-the-third-diamond",
    hero: "UTG",
    cards: "Kh Ks",
    stack: 160,
    villains: {
      BB: {
        type: "whale",
        notes: "Bet a third heart earlier, got called, and had a pair of fours.",
      },
    },
    line: {
      pre: "UTG raise 10, BB call",
      flop: { cards: "Jd 7d 3c", acts: "BB check, UTG bet 15, BB call" },
      turn: { card: "2d", acts: "BB bet 30" },
    },
  },
  holds: { BB: "Jc 9s" },
  runout: "Jd 7d 3c 2d 8h",
  coach: {
    about:
      "Third diamond, and the person who was calling has just bet. It's the most obvious story at the table, and against the right person you'd believe it. A whale tells that story with a jack, a seven, or no cards worth mentioning.",
    plan: "Call the $30, and call a normal bet on the river too if it isn't another diamond. No need to raise: you'd fold out the rubbish and hear from the flushes.",
    streets: {
      turn: {
        they: "Flushes about three times in ten. A whale plays any two diamonds, so they do have them. The rest is jacks, sevens, one big diamond, and a surprising number of hands with nothing in particular.",
        want: "To beat the seven in ten that isn't a flush. $30 to win $81 needs 27%.",
        choices: [
          {
            act: "call",
            grade: "strong",
            say: "You're ahead more often than not and the price only asks for a quarter. Two kings that don't include a diamond are still two kings.",
          },
          {
            act: "raise",
            grade: "fine",
            say: "It charges the lone diamond, which is something. It also ends things with everyone you beat by a mile, and those people were about to bet again.",
          },
          {
            act: "fold",
            grade: "leak",
            say: "The third diamond scared you, and it's supposed to. But for this to be a fold, they'd need to have it nearly three times in four.",
          },
        ],
      },
      river: {
        they: "The same mix, one card on. If a fourth diamond came, any single diamond beats you now. If it didn't, plenty of pairs are still hoping.",
        want: "A showdown, at whatever a whale thinks is a fair price.",
        choices: [
          {
            act: "check",
            grade: "strong",
            say: "Fine. You have a good hand on a board where people do have better, and they've stopped asking for money.",
          },
          {
            act: "bet",
            say: "If they've checked and there's no fourth diamond, a medium bet gets called by any pair. A big one starts to pick out the flushes.",
          },
          {
            act: "call",
            say: "On a safe card, a normal bet, yes: a whale takes a stab at this pot with all sorts. On a fourth diamond, no.",
          },
          {
            act: "fold",
            say: "Good if there are four diamonds out there. On a blank, you called the turn to see this bet.",
          },
          {
            act: "raise",
            grade: "leak",
            say: "The people who call a raise here have five diamonds.",
          },
        ],
      },
    },
    whatIf: [
      {
        ask: "What if it's the nit who bets the third diamond?",
        think:
          "Fold and don't think about it for long. A nit has been waiting for that card and is telling you it came. The card's the same one. Only one of these people means it.",
      },
      {
        ask: "What if you have [Kd Ks]?",
        think:
          "Better all round. You have the second-best diamond, so there are fewer flushes about, and a fourth one gives you nearly the best. Call without a worry, and now a raise is reasonable too.",
      },
    ],
  },
  again: [
    { holds: { BB: "Ad 9c" } },
    {
      holds: { BB: "Qd 5d" },
      luck: "They had the flush. Three times in ten they will, and it doesn't mean the call was brave or wrong. The other seven pay for it.",
    },
  ],
};

const tinyRiverBet: StackSetup = {
  id: "tiny-river-bet",
  title: "The bet that hopes you'll go away",
  level: 1,
  tests: ["block-bet", "pot-odds", "showdown-value"],
  spot: {
    id: "stack.tiny-river-bet",
    hero: "BTN",
    cards: "8c 8h",
    stack: 150,
    villains: {
      BB: { type: "rec", notes: "Bets big with big hands. You could set a watch by it." },
    },
    line: {
      pre: "BTN raise 10, BB call",
      flop: { cards: "Kd 9s 4c", acts: "BB check, BTN bet 12, BB call" },
      turn: { card: "2h", acts: "BB check, BTN check" },
      river: { card: "6s", acts: "BB bet 10" },
    },
  },
  holds: { BB: "Ad 4d" },
  runout: "Kd 9s 4c 2h 6s",
  coach: {
    about:
      "Pocket eights, with a king and a nine on the board. You gave up on the turn, and now there's a $10 bet into $45. There's something about a bet, any bet, that makes people fold hands they'd have been happy to show down.",
    plan: "Call. Raising isn't needed, and folding costs you a pot you win more than half the time.",
    streets: {
      river: {
        they: "Straight draws that missed, queen-jack and friends: nearly half of it. Ace-high, fours, a nervous nine. The kings and better are in there as well, but this person bets more than $10 with those.",
        want: "A showdown at a discount. $10 to win $55 needs 15%, which is one time in six or seven.",
        choices: [
          {
            act: "call",
            grade: "strong",
            say: "You don't need a read on them for this. You need to be good a bit more than one time in seven, and you're good more than half the time.",
          },
          {
            act: "raise",
            grade: "fine",
            say: "It can work: a small bet is often a hand that folds. But your eights are already beating those. You'd be risking $40 more to move a nine or a small king that may not move.",
          },
          {
            act: "fold",
            grade: "leak",
            say: "A small bet is still a bet, so it feels like losing. It's them hoping you'd fold, or hoping you won't charge them more.",
          },
        ],
      },
    },
    whatIf: [
      {
        ask: "What if they bet $45 instead of $10?",
        think:
          "Fold. From this person the size is the information. Big means a king, two pair or a set, and your eights only beat the bluffs, which don't come in that size.",
      },
      {
        ask: "What if it's the nit betting $10?",
        think:
          "Then ask what worse hand they'd do it with, because it can't be nothing. If a pair of fours or pocket sixes bets $10 here to keep you honest, two of those for every eleven nines and kings is all you need, and you call. If the small ones you've seen from them were all nines and kings, fold. It's the same $10. There are just fewer ways to win it.",
      },
    ],
  },
  again: [
    { holds: { BB: "Qs Js" } },
    {
      holds: { BB: "9d 7d" },
      luck: "A pair of nines, betting small so you wouldn't bet big. It cost $10. At that price you can be shown a better hand five times running and still have made a good call.",
    },
  ],
};

const whaleTakesOver: StackSetup = {
  id: "whale-takes-over-the-river",
  title: "They called twice, then bet",
  level: 1,
  tests: ["whale", "bluff-catcher", "runout"],
  spot: {
    id: "stack.whale-takes-over-the-river",
    hero: "SB",
    cards: "Ac Kh",
    stack: 300,
    villains: {
      UTG: {
        type: "whale",
        notes: "Bet the end with a missed draw an hour ago and laughed about it when called.",
      },
    },
    line: {
      pre: "UTG call, SB raise 14, UTG call",
      flop: { cards: "Kd 9s 5s", acts: "SB bet 20, UTG call" },
      turn: { card: "4h", acts: "SB bet 45, UTG call" },
      river: { card: "2c", acts: "SB check, UTG bet 90" },
    },
  },
  holds: { UTG: "Js Ts" },
  runout: "Kd 9s 5s 4h 2c",
  coach: {
    about:
      "Top pair, best kicker, two bets called. You check a nothing river, and the person who was calling suddenly bets $90. From some people that's an alarm. First ask what missed.",
    plan: "Call. The spades missed, the straight draws missed, and this person doesn't like to see a pot go unclaimed.",
    streets: {
      river: {
        they: "Missed spades, queen-jack, jack-ten, seven-six, eight-seven: nearly four in ten have nothing at all. Then worse kings and nines, which bet here because why not. Two pair and better is about three in ten.",
        want: "To collect from the first two groups and pay the third. $90 to win $250 needs 26%, and you're good about seven times in ten.",
        choices: [
          {
            act: "call",
            grade: "strong",
            say: "One of the easier calls you'll get for $90. If you liked your king on the turn, that two is no reason to stop.",
          },
          {
            act: "raise",
            grade: "fine",
            say: "You're ahead, so it isn't mad. But the missed draws fold, and they were the best part. What calls you is a worse king or two pair, so the extra money goes both ways.",
          },
          {
            act: "fold",
            grade: "leak",
            say: '"They must have hit something." On a deuce? A whale bets rivers for a lot of reasons, and most of them aren\'t in their cards.',
          },
        ],
      },
    },
    whatIf: [
      {
        ask: "What if the station bets this river?",
        think:
          'Fold, or at least suffer. A station with missed spades checks, says "oh well", and shows you. If they bet $90 after calling twice, it\'s two pair or better, and your king is a spectator.',
      },
      {
        ask: "What if the river is the [2s]?",
        think:
          "Now the obvious draw is in, and it's one a whale plays with any two spades. There are fewer misses and more flushes. It's still close to the price against this person, but it's stopped being easy, and $140 instead of $90 would be a fold.",
      },
    ],
  },
  again: [
    { holds: { UTG: "Kc 7d" } },
    {
      holds: { UTG: "9c 5c" },
      luck: "Nines and fives since the flop, and they waited until now to mention it. Three times in ten it's something like that. You're still very happy to be asked.",
    },
  ],
};

export const DEFENCE_LATE: readonly StackSetup[] = [
  aceHighVsStab,
  acesUpBeaten,
  dearDraw,
  flushOnPairedBoard,
  limpedOverbet,
  maniacThirdBullet,
  maniacTurnRaise,
  regThirdBet,
  secondBarrel,
  setOnAStraight,
  stationFourDiamonds,
  stationTrips,
  thirdDiamond,
  tinyRiverBet,
  whaleTakesOver,
];

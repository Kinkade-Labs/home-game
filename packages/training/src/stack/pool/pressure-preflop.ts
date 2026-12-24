/** Pressure and patience, from before the flop: taking pots over, and knowing when you didn't. */
import type { StackSetup } from "../types";

const isoStationMiss: StackSetup = {
  id: "iso-station-miss",
  title: "Raise the limp, then let it go",
  level: 1,
  tests: ["isolation", "station", "c-bet"],
  spot: {
    id: "stack.iso-station-miss",
    hero: "CO",
    cards: "Kd Js",
    villains: {
      UTG: {
        type: "station",
        notes: "Has limped five hands in a row and called the raise behind each one.",
      },
    },
    line: { pre: "UTG call" },
  },
  holds: { UTG: "9h 8h" },
  runout: "8s 5d 3c Qh 2c",
  coach: {
    about:
      "Somebody who limps everything has limped, and you have two big cards and the better seat. So you raise. That part's easy. The part that costs people money is the flop, when king-jack has missed and the hand feels like it still belongs to you.",
    plan: "Raise to $10 to $16 and play it alone against the limper. When you flop a pair, bet it for value and keep going. When you miss, check it down and lose the $12. This person calls with any pair and some of the nothing, so there aren't many folds to buy.",
    streets: {
      pre: {
        they: "Close to half the deck: any ace, any two suited, anything touching. King-jack is a little ahead of all that, and has a good part of it in trouble, like king-seven and jack-eight.",
        want: "One caller, worse cards, and you acting last.",
        choices: [
          {
            act: "raise",
            to: [8, 22],
            grade: "strong",
            say: "You get the station to yourself, usually, and a bigger pot for the third of the time you flop a pair. That's where the money in this raise comes from. It was never from them folding.",
          },
          {
            act: "raise",
            say: "They'll still call, so it isn't mad. But king-jack isn't aces, and the times somebody behind you wakes up now cost a lot more.",
          },
          {
            act: "call",
            grade: "fine",
            say: "Cheap and cheerful. You'll see a flop with two or three others along, and one pair of jacks is worth much less in a crowd.",
          },
          {
            act: "fold",
            grade: "leak",
            say: "King-jack in position against a person who limps five in a row. You won't get a softer invitation.",
          },
        ],
      },
      flop: {
        they: "About a third have a pair now, some have a gutshot, and the rest is two cards and a good feeling. All the pairs are calling. Some of the feelings are too.",
        want: "A free look at the next card. Six cards give you a top pair they'll pay off.",
        choices: [
          {
            act: "check",
            grade: "strong",
            say: "They called before the flop, they'll call on it, and you have king-high. A bluff needs somebody who can fold.",
          },
          {
            act: "bet",
            size: [0, 0.45],
            grade: "fine",
            say: "$9 into $27 only has to work one time in four, and they do have a lot of nothing. It comes to about the same as checking. Once. If it's called, that's your bluffing done.",
          },
          {
            act: "bet",
            size: [0.45, 0.85],
            grade: "fine",
            say: "You'd need them to fold about four times in ten, and on a flop this small even a station gets close to that. So it's roughly free. So was checking, and it doesn't put $18 at risk.",
          },
          {
            act: "bet",
            grade: "leak",
            say: "Against someone who might fold a small pair this has a point. Here you're paying more for the same call.",
          },
          {
            act: "fold",
            grade: "strong",
            say: "They don't bet without something, and you don't have anything. See you next hand.",
          },
          {
            act: "call",
            grade: "leak",
            say: "A station betting into the raiser has a pair or better. Six outs isn't the price you're being offered.",
          },
          {
            act: "raise",
            grade: "leak",
            say: "This would be a fine story if they were listening. They're looking at their own cards.",
          },
        ],
      },
      turn: {
        they: "The same crowd: a pair of something, or not much. Another check from them doesn't mean they're ready to fold. It mostly means they don't bet.",
        want: "If a king or a jack came, to get paid. If not, to see the river for free.",
        choices: [
          {
            act: "check",
            say: "Right if you still have nothing. If the turn gave you a pair, this is the moment you raised for, and you've let it go by.",
          },
          {
            act: "bet",
            say: "With a king or a jack, yes, about two-thirds of the pot, and the river too. With nothing, you're bluffing a person who has called five raises tonight and enjoyed them all.",
          },
          {
            act: "call",
            say: "With a pair, happily. Without one, you're paying to look at a hand you already know beats yours.",
          },
          {
            act: "raise",
            say: "Only with a pair, and even then calling is comfortable. A station's bet is a real hand.",
          },
          { act: "fold", say: "With king-high, fine. That's the $12 you budgeted." },
        ],
      },
      river: {
        they: "Any pair that got here calls any normal bet. The missed cards check and hope.",
        want: "A cheap showdown with nothing, a last payment with something.",
        choices: [
          {
            act: "check",
            say: "With king-high, good. Now and then it even wins. With a pair of kings, you've missed a bet they'd have called with a five.",
          },
          {
            act: "bet",
            say: "With a pair, bet, and don't be shy. With king-high this is the last bluff in a line of bluffs that never had a customer.",
          },
          { act: "call", say: "Only with a pair. They've got something when they bet the end." },
          {
            act: "raise",
            grade: "leak",
            say: "Nothing worse calls a raise from you here, and nothing better folds.",
          },
          {
            act: "fold",
            say: "With nothing, sure. You've lost very little and learned they have it when they bet.",
          },
        ],
      },
    },
    luck: "Nine-eight made a pair of eights and king-jack never got there. That's two flops in three. You raised with the better hand, you lost about $12, and the plan still makes money over the evening, because the third flop pays for the other two.",
    whatIf: [
      {
        ask: "What if the limper is the nit?",
        think:
          "Now the limp means more and the folds mean more. A nit limps small pairs and good suited cards, not everything. King-jack offsuit is a bit behind that, so the raise is closer. But when the flop is eight-high and you bet $14, a lot of that folds. Worse raise, better bluff.",
      },
      {
        ask: "What if you have [Kd Kc] on that same flop?",
        think:
          "Bet, bet, bet. Everything that made the bluff bad makes the value bet good: they have a pair a third of the time and can't put it down.",
      },
    ],
  },
  again: [
    { holds: { UTG: "7s 5s" }, runout: "8s 5d 3c Kh 2c" },
    { holds: { UTG: "Qs 6s" }, runout: "8s 5d 3c Jh 9d" },
  ],
};

const isoRecOneBet: StackSetup = {
  id: "iso-rec-one-bet",
  title: "One small bet on a dry king",
  level: 2,
  tests: ["c-bet", "isolation", "rec", "dry"],
  spot: {
    id: "stack.iso-rec-one-bet",
    hero: "HJ",
    cards: "As Ts",
    villains: {
      UTG: {
        type: "rec",
        notes: "Limped, called a raise, and threw it away on a jack-high flop. Twice.",
      },
    },
    line: { pre: "UTG call" },
  },
  holds: { UTG: "Qh Th" },
  runout: "Kh 7c 2d 9s 4h",
  coach: {
    about:
      "You raise a limper with ace-ten suited and the flop misses you. It misses most people. The question is how much of a claim you can make on a board like this, and for how long you go on making it.",
    plan: "Raise to about $12 to $16. On a dry flop with one big card, bet small, about a third of the pot. If that's called, you're mostly done: check, and see if ace-high or a lucky ace gets there.",
    streets: {
      pre: {
        they: "The whole friendly middle of the deck: suited cards, small pairs, weak aces, two pictures. Strong hands usually raise with this person, so the best of it is missing.",
        want: "To play a pot against the limper with a better ace and the last word.",
        choices: [
          {
            act: "raise",
            to: [9, 22],
            grade: "strong",
            say: "Ace-ten suited is ahead of what limps, and you'd like it heads-up. If everybody goes away, $5 for free.",
          },
          {
            act: "raise",
            say: "The worse aces you want to play against are the ones that leave when it gets this big.",
          },
          {
            act: "call",
            grade: "fine",
            say: "You'll see a flop, with company. You've given up the two easy ways to win: they fold now, or they fold on the flop.",
          },
          {
            act: "fold",
            grade: "leak",
            say: "A suited ace, a limper, and only a few people behind. Play it.",
          },
        ],
      },
      flop: {
        they: "About one in eight has a king. Another fifth has some small pair. The rest, well over half, has missed completely and is waiting to be told.",
        want: "The nothing to go away for as little money as possible.",
        choices: [
          {
            act: "bet",
            size: [0, 0.45],
            grade: "strong",
            say: "$9 into $27 only has to work a quarter of the time, and queen-ten doesn't call $9 any more than it calls $20. On a flop with nothing to draw to, small does the whole job.",
          },
          {
            act: "bet",
            size: [0.45, 0.85],
            grade: "fine",
            say: "It works about as often and costs twice as much when it doesn't. The kings call either one, the queen-tens fold to either one.",
          },
          {
            act: "bet",
            say: "You're risking the pot to win the pot, on a board where a third of it gets the same folds.",
          },
          {
            act: "check",
            say: "Ace-high does win some of these by itself. You're letting queen-ten and jack-nine draw at six cards for nothing, though, and they'd have left for $9.",
          },
          {
            act: "fold",
            grade: "strong",
            say: "Fine. When this person wants to put money in on a king, they have the king.",
          },
          {
            act: "call",
            say: "One small bet on ace-high isn't a crime in position. Anything bigger and you're hoping.",
          },
          {
            act: "raise",
            grade: "leak",
            say: "They folded twice when they missed. This is what it looks like when they didn't miss.",
          },
        ],
      },
      turn: {
        they: "If they called the flop: some kings, a lot of little pairs, and a few stubborn aces. If the flop went check, check, it's still mostly nothing.",
        want: "Depends whether the first shot's been fired. If it hasn't, take it now. If it has, a free card.",
        choices: [
          {
            act: "check",
            say: "Good after a call. You've got three aces, three tens and some hope, and sevens don't leave on a card like this. If nobody's bet yet, it's a small chance missed.",
          },
          {
            act: "bet",
            size: [0, 0.45],
            grade: "fine",
            say: "As a first bet, good. As a second one it's close: it picks off ace-high and the odd small pair, and the kings are still kings.",
          },
          {
            act: "bet",
            say: "A big second bet asks a pair to fold. Some will. You have one thing going for you, which is that a rec with a seven does get tired, and one against, which is that they called because they liked it.",
          },
          {
            act: "fold",
            say: "To a proper bet, yes: it's a pair, and ace-high isn't. To a couple of dollars, look at a card.",
          },
          {
            act: "call",
            say: "Cheap, maybe. You're drawing at an ace, a ten isn't always good, and there's a river bet to come.",
          },
          {
            act: "raise",
            say: "You'd be bluffing the first real sign of life they've shown.",
          },
        ],
      },
      river: {
        they: "Small pairs who've got this far for one bet, a king now and then, and ace-high that couldn't let go.",
        want: "To turn over ace-high and be pleasantly surprised.",
        choices: [
          {
            act: "check",
            say: "With ace-high, just show it. It wins more often than you'd think, and the hands that beat it aren't folding now. With a pair of aces or tens, a small bet gets a look.",
          },
          {
            act: "bet",
            say: "If you've improved, a third of the pot gets called by sevens. If you haven't, you're asking a pair that called once to fold for the last bet, and most of them won't.",
          },
          { act: "fold", say: "With nothing, yes. Rec, river, real bet: they've got it." },
          { act: "call", say: "With a pair, up to half the pot. With ace-high, no." },
          {
            act: "raise",
            grade: "leak",
            say: "Raising a rec's river bet is how one small loss becomes a story you tell in the car.",
          },
        ],
      },
    },
    whatIf: [
      {
        ask: "What if the flop is [9h 8h 6c]?",
        think:
          "Then check. The same small bet gets called by every pair, every gutshot and every heart, and that's most of what limps. The bet on the king was good because there was nothing to stay for. Here there's plenty.",
      },
      {
        ask: "What if both blinds called your raise too?",
        think:
          "The bet that needs one fold now needs three. Somebody has a king or a seven often enough that you check, and give up without a fuss.",
      },
    ],
  },
  again: [
    {
      holds: { UTG: "8d 7d" },
      luck: "They had a seven this time and a small bet wasn't going to move it. One in five has a pair like that. The bet paid for itself against the rest, and stopping after it kept the loss to $21.",
    },
    { holds: { UTG: "Ah 5h" } },
  ],
};

const smallPairFamily: StackSetup = {
  id: "small-pair-family",
  title: "Pay ten, then wait",
  level: 1,
  tests: ["set-mining", "implied-odds", "station"],
  spot: {
    id: "stack.small-pair-family",
    hero: "CO",
    cards: "5c 5d",
    stack: 300,
    villains: {
      UTG: {
        type: "station",
        notes: "Just raised. First raise since you sat down, two hours ago.",
      },
      HJ: { type: "rec" },
    },
    line: { pre: "UTG raise 10, HJ call" },
  },
  holds: { UTG: "Qh Qs", HJ: "Ah 8h" },
  runout: "Jd 9h 4c 2s 5h",
  coach: {
    about:
      "Pocket fives, a big hand in front of you that isn't going to fold later, and somebody else already in. You're not here to win with a pair of fives. You're buying one ticket that comes in about one time in eight.",
    plan: "Call the $10. If a five comes, get as much in as you can, because the person who raised won't let go. If it doesn't, check, and fold to the first real bet. That's most of the time and it's supposed to be.",
    streets: {
      pre: {
        they: "The raiser is tens and up and the big aces, more or less. A station who raises once in two hours isn't being creative. The caller could have nearly any pretty hand.",
        want: "A cheap flop, a five on it, and that big pair across the table.",
        choices: [
          {
            act: "call",
            grade: "strong",
            say: "$10 with $290 behind it, against a hand that pays. You miss seven times in eight, so the eighth has to win about $80. Against someone who can't fold queens, that's a modest ask.",
          },
          {
            act: "fold",
            grade: "fine",
            say: "Nobody ever went broke folding fives. With this much behind, and that raiser, you're passing on a small good thing.",
          },
          {
            act: "raise",
            grade: "leak",
            say: "You're trying to push out the only person here with a big hand, who also happens to be the person who doesn't fold. They call, and now you've paid $40 for the same ticket.",
          },
        ],
      },
      flop: {
        they: "The big pair is still a big pair whether it's betting or not. A lot of the rest is ace-king that missed. The caller has a jack or a nine about one time in five.",
        want: "Without a five: to see the turn for nothing.",
        choices: [
          {
            act: "check",
            grade: "strong",
            say: "Two cards came that beat you and two people are in. Take the free card if they're giving one away.",
          },
          {
            act: "bet",
            size: [0, 0.4],
            grade: "fine",
            say: "Ace-king folds, now and then. The queens don't, and they're the reason you called. You're spending money to find out what the raise already told you.",
          },
          {
            act: "bet",
            grade: "leak",
            say: "Betting a pair of fives into the first raise in two hours, on a jack-high board, with a third person watching. Who folds that you're losing to?",
          },
          {
            act: "fold",
            grade: "strong",
            say: "This is the fold you signed up for when you called. $10 for a ticket, no five, next hand.",
          },
          {
            act: "call",
            grade: "leak",
            say: "The $10 was cheap because the pot could get huge when you hit. $20 more for two cards in the deck isn't the same deal.",
          },
          {
            act: "raise",
            grade: "leak",
            say: "Fives are a bluff here, and one of these people has never folded a pair in your company.",
          },
        ],
      },
      turn: {
        they: "If it got checked round, the raiser is ace-king a lot of the time, or a big pair being shy. The caller has shown you nothing at all.",
        want: "Another free one. You've got two fives left in the deck and a pair that beats ace-king.",
        choices: [
          {
            act: "check",
            grade: "strong",
            say: "You beat ace-high and lose to everything that would call. That's a hand for showing down, cheaply.",
          },
          {
            act: "bet",
            size: [0, 0.75],
            grade: "fine",
            say: "Two checks do mean something, and ace-king gives up some of the time. It's all right. It's also how fives end up in a $90 pot.",
          },
          {
            act: "bet",
            grade: "leak",
            say: "The hands that fold were losing anyway. Everything else says thanks.",
          },
          {
            act: "fold",
            grade: "strong",
            say: "They've bet, you have fives. Nothing about the last card changed that.",
          },
          { act: "call", grade: "leak", say: "Two outs. About one time in twenty-three." },
          {
            act: "raise",
            grade: "leak",
            say: "You're representing a set by hoping they notice. They don't notice.",
          },
        ],
      },
      river: {
        they: "If the raiser's still here they've got what they always had. If they checked all the way, it's ace-high or a pair that got scared.",
        want: "With a five on the board, all their chips. Without one, a showdown nobody charges for.",
        choices: [
          {
            act: "check",
            say: "Without the five, exactly right. With it, you've just let queens off the hook.",
          },
          {
            act: "bet",
            say: "With a set, bet big: a big pair calls $60 as quickly as $25. With just the fives, no worse hand calls.",
          },
          {
            act: "raise",
            say: "With a set, yes, as much as they'll stand. Otherwise put it down gently.",
          },
          {
            act: "call",
            say: "With a set you should be raising. With a bare pair of fives you beat a bluff, and this isn't a bluffing crowd.",
          },
          { act: "fold", say: "Without a five, good. The whole hand cost you $10." },
        ],
      },
    },
    luck: "Of course the five came on the end. If the flop was bet and you folded, you were right, and it'll sting till Tuesday. If it got checked down to the river, you got there for free, and that's the other half of being patient.",
    whatIf: [
      {
        ask: "What if everybody has $100 instead of $300?",
        think:
          "Closer, and I'd let it go. The $23 already in there plus their last $90 makes $113, and you needed about $80 a hit. So it works if queens pay you off nearly every time. But some of those raises are ace-king that missed, and they pay nothing. At $300 there's room for that. At $100 there isn't much.",
      },
      {
        ask: "What if you have [Tc Td]?",
        think:
          "Still a call before the flop, for nearly the same reason: that raise beats tens about as often as it doesn't. But when the flop comes nine-high you've got something to play with, and that's a real difference.",
      },
    ],
  },
  again: [
    { holds: { UTG: "Ad Kd", HJ: "Tc 8c" }, runout: "Jd 9h 4c 2s 7s" },
    { holds: { UTG: "Ks Kc", HJ: "Qd Th" }, runout: "Jd 9h 4c Tc 2h" },
  ],
};

const blindStealNit: StackSetup = {
  id: "blind-steal-nit",
  title: "Everybody folded but the nit",
  level: 1,
  tests: ["fold-equity", "nit", "blinds"],
  spot: {
    id: "stack.blind-steal-nit",
    hero: "SB",
    cards: "Jd 7d",
    stack: 140,
    villains: {
      BB: { type: "nit", notes: "Folded the big blind to a raise the last four times round." },
    },
    line: { pre: "UTG fold" },
  },
  holds: { BB: "8h 8s" },
  runout: "Qs 6c 3d Td 2h",
  coach: {
    about:
      "It's folded to you in the small blind and the only person left is the one who folds. Your cards hardly matter for the first $7. They start to matter when the nit calls, because then you're holding jack-high, first to act, against someone who picked their hand on purpose.",
    plan: "Raise to $6 to $8 and expect to win right there most of the time. If you're called, one small bet at the flop is worth a try. After that, believe them, unless a card comes that helps you. A second diamond on the turn does.",
    streets: {
      pre: {
        they: "Two random cards, for now. But a nit throws away about eight in ten of them when somebody raises.",
        want: "A fold. The $3 out there isn't much, and it's yours several times a night if you ask.",
        choices: [
          {
            act: "raise",
            to: [4, 11],
            grade: "strong",
            say: "Say you make it $7: you're risking $6 to win $3, so you need folds two times in three. This person does better than that, and you've still got a flop to play when they don't.",
          },
          {
            act: "raise",
            grade: "fine",
            say: "They fold to $7. Making it $15 buys the same fold at twice the price, and the hands that stay are the same ones too.",
          },
          {
            act: "call",
            grade: "fine",
            say: "A dollar for a flop isn't a disaster. But you've given a person who folds the chance not to.",
          },
          {
            act: "fold",
            say: "Jack-seven looks like a fold because it is one at a full table. There's one person left and they've folded four in a row.",
          },
        ],
      },
      flop: {
        they: "Now it's a proper range: pairs, good aces, a few suited kings and queens. More than half of it missed this board, but the pairs are staying for one bet.",
        want: "The ace-highs and king-highs to go home for $5.",
        choices: [
          {
            act: "bet",
            size: [0, 0.75],
            grade: "strong",
            say: "Keep it small. A nit doesn't float: they've got something or they don't, and more than half the time they don't.",
          },
          {
            act: "bet",
            say: "It gets the same folds and pays more when it doesn't. A pair of eights isn't going to be talked out of it on the flop.",
          },
          {
            act: "check",
            grade: "fine",
            say: "Not terrible, jack-high isn't much. But you raised, a dry flop came, and ace-high would have folded to you.",
          },
          {
            act: "fold",
            grade: "strong",
            say: "The nit is putting money in. You have jack-high. This isn't a puzzle.",
          },
          {
            act: "call",
            grade: "leak",
            say: "With what, exactly? You're out of position with jack-high against someone who has it.",
          },
          {
            act: "raise",
            grade: "leak",
            say: "You'd be telling a big story to the one person who only turns up when they have the ending.",
          },
        ],
      },
      turn: {
        they: "If they called you, it's a queen or a stubborn little pair, about half and half. If everybody checked, it's weak: ace-high and little pairs that didn't fancy it. The ten helps a few of those. It helps you more: you've got a flush draw now.",
        want: "A diamond, one time in five, and now and then a jack. If nobody's bet yet, the pot will do.",
        choices: [
          {
            act: "check",
            say: "After a call, fine: you tried, they have something, and a free card with nine diamonds in it is worth having. After a quiet flop it's a bit timid. That check of theirs was permission.",
          },
          {
            act: "bet",
            say: "Reasonable either way, and better than it was on the flop. An eight folds some of the time, a queen doesn't, and when you're called there are nine diamonds to come.",
          },
          {
            act: "fold",
            say: "It's about the price now. Nine diamonds is one in five, so a bet close to the pot is a fold. To something small you're leaving too early.",
          },
          {
            act: "call",
            say: "Up to about half the pot, go ahead: you're nearly getting the price from the diamonds alone, a jack is good against the small pairs, and there's more to win when you get there. Past that, no.",
          },
          {
            act: "raise",
            say: "You do have the draw if you're wrong. But a nit who bets here mostly has the queen, and that one isn't leaving. It needs a hand that can fold. Calling a small bet gets you the same card for less.",
          },
        ],
      },
      river: {
        they: "What's left after calls is a hand that means to see a showdown. What's left after checks is a small pair wondering why nobody wants the pot.",
        want: "It to end. Jack-high doesn't win when the cards go over.",
        choices: [
          {
            act: "check",
            say: "If they've called you on the way, giving up is allowed. You bought a chance for $7, maybe $12, and it didn't come off. If it's been quiet, jack-high still wins nothing, so ask once.",
          },
          {
            act: "bet",
            say: "If they've checked more than once, a two-thirds bet can move a small pair, and you've no other way to win. If they called the flop and the turn, don't. They've told you twice.",
          },
          {
            act: "fold",
            grade: "strong",
            say: "A nit betting the river. You're not even curious.",
          },
          { act: "call", grade: "leak", say: "You have jack-high." },
          {
            act: "raise",
            grade: "leak",
            say: "You'd need them to fold the best hand they've had all night.",
          },
        ],
      },
    },
    whatIf: [
      {
        ask: "What if it's the station in the big blind?",
        think:
          "Then your cards matter from the first dollar. A station calls the raise with most of the deck and calls the flop with any pair, so jack-seven is just jack-seven. Call the dollar or let it go, and save the raise for hands that like being called.",
      },
      {
        ask: "What if you have [Ad Td] instead?",
        think:
          "Same raise, for a second reason: now you don't mind the call. Afterwards, when a ten or an ace flops, bet it like a big hand. Blind against blind, one pair is.",
      },
    ],
  },
  again: [
    { holds: { BB: "Ah 8h" } },
    {
      holds: { BB: "Qd Jh" },
      luck: "They called because they had something, and it was a queen. A nit gets dealt those too. You tried it for a few dollars against the person who folds the most, and that's a bet you'd make again next time round.",
    },
  ],
};

const smallBlindLimps: StackSetup = {
  id: "small-blind-limps",
  title: "They only paid a dollar",
  level: 1,
  tests: ["initiative", "blinds", "rec"],
  spot: {
    id: "stack.small-blind-limps",
    hero: "BB",
    cards: "Kc 9d",
    villains: {
      SB: { type: "rec", notes: "Completes the small blind without looking up from their phone." },
    },
    line: { pre: "UTG fold, HJ fold, CO fold, BTN fold, SB call" },
  },
  holds: { SB: "Td 9s" },
  runout: "Ah 8h 4c 6d Jc",
  coach: {
    about:
      "Everyone's out except the small blind, who put in $1 because it was only $1. You could check and see a free flop. But you'll act last on every street, and they haven't said they like their hand.",
    plan: "Raise to about $7 to $10. They fold now and then, and when they don't, you're playing a bigger pot in position with a slightly better hand than theirs. On most flops, bet small once or take the free card. If they call a bet, slow down until you've got something.",
    streets: {
      pre: {
        they: "Around half the deck. It's a dollar into a $3 pot, so nobody's choosy, and the hands they really like usually raise.",
        want: "Either the $4 now or a pot where you go last and they're guessing.",
        choices: [
          {
            act: "raise",
            to: [5, 13],
            grade: "strong",
            say: "King-nine is a shade ahead of the half of the deck they'd limp. Add the seat, and a bigger pot to win when the flop misses them, and checking looks lazy.",
          },
          {
            act: "raise",
            grade: "fine",
            say: "Bigger than it needs to be. $8 gets rid of the rubbish; past that, you're mostly folding out hands you beat.",
          },
          {
            act: "check",
            grade: "fine",
            say: "You can't lose money on a free flop. You also can't win much of a $4 pot. It's only a small miss, but you'll get this spot every round.",
          },
          // The checker wants something for a bet wherever there's nothing to call. It's a raise here.
        ],
      },
      flop: {
        they: "If they called a raise it's a bit better than before: a small ace here and there, eights, fours, and a lot of two cards that missed.",
        want: "The two-cards-that-missed to go away. Four in ten folds is about what a bet gets here.",
        choices: [
          {
            act: "bet",
            size: [0, 0.6],
            grade: "strong",
            say: "You'd bet an ace here, so say you've got one. Half the pot has to work one time in three. Some of what folds was behind you, but it had two live cards, and it doesn't get to use them.",
          },
          {
            act: "bet",
            say: "The aces stay for any price and the nothing leaves for a small one. Paying more buys you very little.",
          },
          {
            act: "check",
            grade: "strong",
            say: "About as good. King-high is ahead of plenty that checked, and it gets to a cheap showdown fairly often. You give ten-nine a free look, and you don't pay an ace to tell you it's there.",
          },
          {
            act: "fold",
            grade: "strong",
            say: "They don't often lead with nothing. You have king-high and it's a small pot. Give it to them.",
          },
          {
            act: "call",
            say: "If it's tiny, you can peek once in position. King-high doesn't want to do that twice.",
          },
          {
            act: "raise",
            say: "You can win it now and then. It's a big bet to win a small pot from someone who's just told you they like it.",
          },
        ],
      },
      turn: {
        they: "If they called the flop, they've got an ace, an eight, a four or a heart draw. If nobody bet, they still haven't got much.",
        want: "A cheap card if they've called. The pot, if nobody's claimed it yet.",
        choices: [
          {
            act: "check",
            say: "Right, once they've called you. Eights don't fold to a second bet nearly as often as you'd like, and you can still catch a king or a nine. If there hasn't been a bet yet, go and get it.",
          },
          {
            act: "bet",
            say: "As a first bet, good. As a second one, you're hoping an eight gets cold feet. Some do. Keep it to once in a while.",
          },
          {
            act: "fold",
            grade: "strong",
            say: "They bet, you've got king-high. The pot's still small, keep it that way.",
          },
          {
            act: "call",
            say: "Only if it's nearly free. You're drawing at a pair that might not even win.",
          },
          {
            act: "raise",
            grade: "leak",
            say: "They've checked, called and now bet. That's somebody whose hand got better.",
          },
        ],
      },
      river: {
        they: "Little pairs that hung on, and draws that didn't. An ace would mostly have said something by now.",
        want: "To lose this one for less than it felt like, or to steal it if nobody's touched it.",
        choices: [
          {
            act: "check",
            say: "If they called earlier, let it go. King-high loses and that's all right.",
          },
          {
            act: "bet",
            say: "If it's been quiet since the flop, two-thirds of the pot wins it a fair amount of the time. If they've already called you once or twice, they're not doing it to fold now.",
          },
          { act: "fold", grade: "strong", say: "Nothing to be proud about with king-high." },
          {
            act: "call",
            say: "For a dollar or two, look. For a real bet, you only beat a missed draw that decided to bluff, and that's a short list with this person.",
          },
          {
            act: "raise",
            say: "It's a small pot and they've finally asked for it. Let them have it.",
          },
        ],
      },
    },
    whatIf: [
      {
        ask: "What if the small blind raises to $8 instead of limping?",
        think:
          "It's a different person's hand now. This rec raises about one hand in twelve there, and king-nine wins about three times in ten against that. $6 to win $10 asks for more than one in three. Position makes up some of it and not all of it. Let it go, and call the ones who raise there every time.",
      },
      {
        ask: "What if you have [7c 2d]?",
        think:
          "Check. You raised king-nine because it holds up against what they limp. Seven-deuce isn't better than anything, and a rec who's paid a dollar likes to see what they bought.",
      },
    ],
  },
  again: [
    {
      holds: { SB: "Ts 8s" },
      luck: "They hung on with a pair of eights, and you'd nothing to beat it with. About one in three has a pair on a flop like this. You win the other pots, and stopping after one bet is what keeps this one small.",
    },
    { holds: { SB: "Js 7c" }, runout: "Ah 8h 4c 2c Qs" },
  ],
};

const fourHandedSteal: StackSetup = {
  id: "four-handed-steal",
  title: "Two people waiting for aces",
  level: 2,
  tests: ["fold-equity", "position", "nit"],
  spot: {
    id: "stack.four-handed-steal",
    players: 4,
    hero: "BTN",
    cards: "Td 8d",
    stack: 150,
    villains: {
      SB: { type: "nit" },
      BB: {
        type: "nit",
        notes: "Half the table went home and they're still playing one hand in ten.",
      },
    },
    line: { pre: "CO fold" },
  },
  holds: { SB: "Jc 4c", BB: "Qh Jh" },
  runout: "As 9c 3d 5s 2h",
  coach: {
    about:
      "Four of you left, so the blinds come round every few minutes, and the two people posting them are playing as if there were nine. Ten-eight suited isn't what's making money here. Their folding is.",
    plan: "Raise to about $6. If one of them calls, you still get to act last: bet small once at a flop with an ace or king on it, and stop there if they stay. A nit who calls twice has a hand.",
    streets: {
      pre: {
        they: "Any two cards each. They've been playing one hand in ten. Say they loosen up in the blinds and each plays one in seven: then both fold nearly three times in four.",
        want: "Both to fold. If not, one caller, with you behind them.",
        choices: [
          {
            act: "raise",
            to: [4, 8.5],
            grade: "strong",
            say: "$6 to win $3 has to get through two times in three if it's a pure steal. By that count it does, with a little to spare. And when one of them calls, you've got ten-eight suited and the last word.",
          },
          {
            act: "raise",
            grade: "fine",
            say: "They weren't going to call $6 with rubbish either. At $12 it has to work four times in five, and that's more than even these two fold.",
          },
          {
            act: "call",
            grade: "fine",
            say: "Limping gives two people who fold a reason not to. You get a cheap flop and miss the easy money.",
          },
          {
            act: "fold",
            say: "At a full table, under the gun, sure. Here there are two people left and neither of them wants to play.",
          },
        ],
      },
      flop: {
        they: "Whoever called has pairs, good aces and suited pictures. A quarter have an ace now. More than a third have nothing at all and know it.",
        want: "Queen-jack and king-jack to fold for $4.",
        choices: [
          {
            act: "bet",
            size: [0, 0.75],
            grade: "strong",
            say: "Small is plenty. The ace is a card you raise with all day, and a nit with queen-jack doesn't need asking twice.",
          },
          {
            act: "bet",
            say: "You want folds from hands that have missed, and they fold to $4. The aces and nines aren't leaving for $14.",
          },
          {
            act: "check",
            grade: "fine",
            say: "Close enough. You might pick up a gutshot or a pair for free. But queen-jack is beating you right now, and it would have gone away for $4.",
          },
          {
            act: "fold",
            grade: "strong",
            say: "One of the two quietest people at the table is betting at an ace. Fair enough.",
          },
          {
            act: "call",
            grade: "leak",
            say: "Ten-high, against a nit who bet. You'd be calling in order to fold later.",
          },
          {
            act: "raise",
            grade: "leak",
            say: "They bet because they have the ace. Your story needed them not to.",
          },
        ],
      },
      turn: {
        they: "If they called the flop, it's an ace most of the time, with some nines and a pocket pair or two. If they checked twice, it's a pair that's scared of the ace.",
        want: "Not to spend any more on a hand that already did its job.",
        choices: [
          {
            act: "check",
            say: "If they called the flop, yes: there's no second bluff worth making into someone who only calls with it. If nobody's bet yet, you've got one small try left and this was a good time for it.",
          },
          {
            act: "bet",
            say: "If the flop went check, check, a small bet is a decent try. If they called you, you're bluffing an ace.",
          },
          { act: "fold", grade: "strong", say: "Yes. Ten-high and a nit with something to say." },
          {
            act: "call",
            grade: "leak",
            say: "There's nothing you're drawing to that you'd want to pay for.",
          },
          {
            act: "raise",
            grade: "leak",
            say: "They've told you the truth all night. This isn't when they start fibbing.",
          },
        ],
      },
      river: {
        they: "An ace that kept the pot small, a nine, or a pocket pair praying.",
        want: "The next hand. You're on a good run of blinds.",
        choices: [
          {
            act: "check",
            say: "After they've called you, lose the small one: you've probably already won two like it this hour. If it's been checks all the way, a small bet was still worth asking.",
          },
          {
            act: "bet",
            say: "It's only worth it if nobody's bet since the flop and they look sorry to be here. An ace calls.",
          },
          { act: "fold", grade: "strong", say: "Quick and painless." },
          { act: "call", grade: "leak", say: "You can't beat a bluff, and they aren't bluffing." },
          {
            act: "raise",
            grade: "leak",
            say: "There's no hand of theirs that bets the river and then folds to you.",
          },
        ],
      },
    },
    whatIf: [
      {
        ask: "What if there's a rec in the big blind instead?",
        think:
          "A rec defends about half their hands, so the steal stops paying for itself. Ten-eight suited is still all right to raise, because it plays well with you last to act. The jack-four you'd also have raised against two nits goes in the bin.",
      },
      {
        ask: "What if one of them re-raises you to $20?",
        think:
          "Fold, and enjoy how easy it is. That's queens and better and ace-king from a nit. The good thing about raising people who fold is that when they don't, you know exactly where you are.",
      },
    ],
  },
  again: [
    { holds: { BB: "9h 8h" } },
    {
      holds: { BB: "Ac Qh" },
      luck: "This time the big blind really was waiting for an ace. It costs you $6, or $10 with the bet. The raise makes money from all the times they aren't, which with these two is most of the evening.",
    },
  ],
};

const headsUpKing: StackSetup = {
  id: "heads-up-king",
  title: "Just the two of you",
  level: 2,
  tests: ["heads-up", "c-bet", "semi-bluff"],
  spot: {
    id: "stack.heads-up-king",
    players: 2,
    hero: "BTN",
    cards: "Ks 6s",
    villains: {
      BB: {
        type: "unknown",
        notes: "Stayed for one last drink and agreed to play till it's finished.",
      },
    },
    line: { pre: "" },
  },
  holds: { BB: "5h 4h" },
  runout: "Qd 5s 2c As 7s",
  coach: {
    about:
      "Heads-up, the button posts the small blind, goes first before the flop and last after it. You're in half the pots whether you like it or not. King-six suited, which you'd fold all night at a full table, is a good hand.",
    plan: "Raise to about $6. Bet the flop: nobody has anything very often, and the first person to say so usually gets it. If you're called, carry on when the turn gives you something to draw to, and take a breath when it doesn't.",
    streets: {
      pre: {
        they: "Two cards. You know nothing about them and very little about the person.",
        want: "To make it a pot while you've got the better seat for the rest of the hand.",
        choices: [
          {
            act: "raise",
            to: [4, 10],
            grade: "strong",
            say: "King-high is well above average against one random hand, and you'll be last to act on every street. Make them pay to be first.",
          },
          {
            act: "raise",
            grade: "fine",
            say: "Right idea. Heads-up you'll be doing this most hands, so find a size you can live with twenty times.",
          },
          {
            act: "call",
            grade: "fine",
            say: "Fine for a dollar. You give up the times they'd have folded, and a bit of the say-so on the flop.",
          },
          {
            act: "fold",
            grade: "leak",
            say: "If you wait for good cards with one opponent, the blinds eat you before they arrive. King-high is a good card.",
          },
        ],
      },
      flop: {
        they: "A queen one time in ten, some fives and deuces, and then a whole lot of king-high, jack-high and ace-high. Nearly two in three haven't got a pair.",
        want: "The two in three that missed to fold, or as many of them as you can get.",
        choices: [
          {
            act: "bet",
            size: [0.25, 0.85],
            grade: "strong",
            say: "Half the pot has to work one time in three. Their hand is a miss more often than not, and somebody with jack-nine has no way to know that yours is too.",
          },
          {
            act: "bet",
            size: [0, 0.25],
            grade: "fine",
            say: "It might take it. A jack-nine that would have left for half the pot can stay and look for this.",
          },
          {
            act: "bet",
            grade: "fine",
            say: "Nearly two in three have missed, and they fold to half the pot as well. The bigger you go, the more often it has to work, and the queens and fives are the same people at any price.",
          },
          {
            act: "check",
            grade: "fine",
            say: "King-high does win some of these on its own. The trouble is that ace-high beats it, jack-nine gets a free card, and you never got to ask.",
          },
          {
            act: "fold",
            say: "To a real bet, fine: it's early days and you've a king and not much else. Just notice whether they do this every flop.",
          },
          {
            act: "call",
            say: "To a small bet, one call in position isn't silly heads-up. Kings are good, and plenty of what bets here is nothing.",
          },
          {
            act: "raise",
            say: "Bold, on no information. It works if they bet every flop. You don't know that yet.",
          },
        ],
      },
      turn: {
        they: "If they called the flop: a queen, a five, a deuce, a pocket pair. If it went quiet, they still might have anything.",
        want: "The ace is a good card for you twice over. You'd have raised with it, and in spades it gives you a draw to a flush only you know about.",
        choices: [
          {
            act: "bet",
            size: [0.25, 1.2],
            grade: "strong",
            say: "You've got two ways to win now. A five or a deuce can fold to the ace, and if it doesn't, there are nine spades to come.",
          },
          {
            act: "bet",
            grade: "fine",
            say: "You do have the draw underneath. But a five that folds to this folded to a normal bet too, and the queen that calls has made the river expensive.",
          },
          {
            act: "check",
            grade: "strong",
            say: "Also good. You get the card for free, keep the pot small with king-high, and can still have a go at the river.",
          },
          {
            act: "call",
            say: "You've got nine spades. At up to about half the pot, with $180 behind to win, call. If it's the whole pot, that's too dear for one card.",
          },
          {
            act: "raise",
            say: "It can work, with the draw underneath it. Against a stranger who has just decided to put money in, calling usually makes more.",
          },
          {
            act: "fold",
            say: "Only to a big one. You've a flush draw and a pile of chips to win when it lands.",
          },
        ],
      },
      river: {
        they: "One pair, mainly, of the sort that's been hoping you'd stop. An ace would have been louder.",
        want: "If the spade came, a proper call from any pair. If it didn't, to pick your moment or let it go.",
        choices: [
          {
            act: "bet",
            say: "With the flush, bet at least two-thirds of the pot: any pair is curious heads-up. Without it, one last bet needs them to give up a pair they've kept for two streets. If you've already bet twice, that's not a great request.",
          },
          {
            act: "check",
            say: "Without the spade, fine, and king-high might even be good if it's been quiet. With it, you've forgotten to send the bill.",
          },
          {
            act: "raise",
            say: "With the flush, yes: the ace of spades is on the table and you've got the king. With king-high, there are cheaper ways to be brave.",
          },
          {
            act: "call",
            say: "With the flush, raise instead. With king-high you beat a bluff and nothing else, so it depends on the price and your nose.",
          },
          {
            act: "fold",
            say: "Without a spade, fine. There'll be another hand in thirty seconds.",
          },
        ],
      },
    },
    whatIf: [
      {
        ask: "What if there were six of you and you had this hand on the button?",
        think:
          "It's a raise if everyone folds round to you and the blinds are tight, and a fold if anybody has raised. The cards are the same. What's gone is the certainty that there's only one hand to beat.",
      },
      {
        ask: "What if they've re-raised the last three times you opened?",
        think:
          "Then you've learned something about the stranger. Raise a few fewer of the weak ones, call with the better ones, and wait for a big hand. Somebody that busy pays it off by themselves.",
      },
    ],
  },
  again: [
    { holds: { BB: "Jh 9h" }, runout: "Qd 5s 2c As 7h" },
    {
      holds: { BB: "Qh 9h" },
      runout: "Qd 5s 2c As 7h",
      luck: "They had the queen and the spade stayed in the deck. One in ten has a queen there. Betting the flop was right against the other nine, and heads-up you can't wait to be sure.",
    },
  ],
};

const suitedAceTakeover: StackSetup = {
  id: "suited-ace-takeover",
  title: "Three-handed, against a button who opens everything",
  level: 3,
  tests: ["3-bet", "fold-equity", "reg", "semi-bluff"],
  spot: {
    id: "stack.suited-ace-takeover",
    players: 3,
    hero: "BB",
    cards: "As 5s",
    stack: 240,
    villains: {
      BTN: {
        type: "reg",
        notes: "Since it went three-handed, has raised the button seven times out of eight.",
      },
    },
    line: { pre: "BTN raise 8, SB fold" },
  },
  holds: { BTN: "9c 9h" },
  runout: "Kh 7s 2s Jd 3d",
  coach: {
    about:
      "Seven raises in eight buttons. Nobody gets dealt that many hands. Calling with ace-five means playing it out of position, one bet at a time, against a better-than-average player. There's another way, and it makes them prove it.",
    plan: "Re-raise to around $30, or call if you'd rather see how they take it first. They fold a lot, and you're holding an ace, so they have aces less often. If they call, bet again on boards you'd like with ace-king, especially when you've picked up a draw. If they're still there after a second bet, it's a real hand.",
    streets: {
      pre: {
        they: "A lot of the deck, going by the last eight. To stop you doing this at a profit they'd have to stay with close to half of it, and that's a lot of queen-seven.",
        want: "The $11 and the button back. If they come along, a pot where you've got the lead and a hand that can make the nuts.",
        choices: [
          {
            act: "raise",
            to: [22, 42],
            grade: "strong",
            say: "Most of what they open can't stand it. Ace-five suited is a good one to do it with: it blocks aces, it's not a hand you'll miss much, and when they call it makes wheels and big flushes.",
          },
          {
            act: "raise",
            say: "Past about $45 you're risking a lot to pick up $11, and the hands that call are the same ones that would have called $30.",
          },
          {
            act: "call",
            grade: "strong",
            say: "Also good. You're getting a fair price with a hand that's ahead of a lot of what they open, and you haven't seen how they take a re-raise. The catch is that you'll be first to act with ace-high, against somebody who's good at betting when you check.",
          },
          {
            act: "fold",
            say: "Too tidy. At nine players, against an early raise, yes. Against seven out of eight you're letting them print.",
          },
        ],
      },
      flop: {
        they: "They called a re-raise, so it's pocket pairs in the middle, a few good kings, ace-queen and ace-jack. Over half of it is a pair that doesn't like that king.",
        want: "To get a second bet in later that pocket nines can't stand. Meanwhile you've got nine spades and an ace to hit.",
        choices: [
          {
            act: "bet",
            size: [0, 0.8],
            say: "If you re-raised, this is the flop for it: a king is ace-king's favourite card, and eights through queens know it. Most of them call once anyway. That's all right, you've a flush draw, and this bet makes room for the one they fold to. If you only called, leading isn't much of a story. Check, and let them bet into your draw.",
          },
          {
            act: "bet",
            say: "You can get there with less. If you make it the whole pot now, there's one bet left behind and you'll be making it with ace-high.",
          },
          {
            act: "check",
            grade: "fine",
            say: "Playable, with the best flush draw. But they bet when you check, and then you're the one with the hard decision.",
          },
          {
            act: "call",
            grade: "fine",
            say: "Nine spades and an ace, at a fair price. No complaints. You do give them the driving seat you paid $30 for.",
          },
          {
            act: "raise",
            grade: "strong",
            say: "Check and then all in is a strong line with this hand. Pocket tens hate it, and you still win more than four times in ten against a king.",
          },
          {
            act: "fold",
            say: "To a normal bet, no: you've the nut flush draw. To a raise for everything, it's a question of the price.",
          },
        ],
      },
      turn: {
        they: "What's called so far is nines, tens, a king, and the odd set they've been quiet about.",
        want: "The pair of nines to run out of patience before you run out of cards. You can still make a flush with nine of them.",
        choices: [
          {
            act: "bet",
            grade: "strong",
            say: "This is the one that hurts a middling pair, because they can see the river bet coming behind it. With a flush draw you've got one chance in five when they do call.",
          },
          {
            act: "check",
            grade: "fine",
            say: "Fine if you don't believe they fold tens. It's a free card if they let you have it. Mostly it says you've lost interest, and they'll take the hint.",
          },
          {
            act: "call",
            say: "It's about four to one against, so you need a good price, or enough behind to win when the spade comes. A small bet, yes.",
          },
          {
            act: "raise",
            say: "If there's enough left for it to hurt, it's a real option. If it's only a few dollars more, they're calling.",
          },
          {
            act: "fold",
            say: "To a big bet, that's right. Ace-high with one card to come isn't a hand to go broke with in a hurry.",
          },
        ],
      },
      river: {
        they: "If they've called twice: kings, a set, and nines that got stubborn. If the turn went check, check, it's nearly all middling pairs.",
        want: "If the flush came, everything. If not, one honest look at whether they'd fold.",
        choices: [
          {
            act: "bet",
            say: "With the flush it's easy. Without it, a big one can work if the turn was quiet, because tens can't beat anything you'd bet. After two calls, there's less to fold out than you'd like. A small one is just a donation.",
          },
          {
            act: "check",
            say: "Ace-high won't win, so this is giving up. After they've called you twice that's a respectable place to do it.",
          },
          { act: "fold", say: "With ace-high, yes. You've had your go." },
          { act: "call", say: "Only with the flush, and then you'd rather raise." },
          { act: "raise", say: "With the flush, all of it. Otherwise no." },
        ],
      },
    },
    whatIf: [
      {
        ask: "What if this were a full table and the nit raised to $8 from up front?",
        think:
          "Then the re-raise is burning money. It only works because most of what's raising can't take the heat. A nit's early raise can. Fold, or call if there are others in and stacks are deep.",
      },
      {
        ask: "What if you have [Ks Td]?",
        think:
          "Just call. King-ten beats a lot of what they're opening, and a re-raise folds out all of that and keeps the hands that beat it. Ace-five is worse, which is exactly why it's the better one to raise.",
      },
    ],
  },
  again: [
    { holds: { BTN: "Qh Jh" } },
    {
      holds: { BTN: "Kd Qd" },
      luck: "They had the king. It's about one in seven of what calls you, and it isn't folding. Re-raising someone who opens seven out of eight is still money, and the flush draw meant you weren't drawing dead while you found out.",
    },
  ],
};

const squeezeTheCallers: StackSetup = {
  id: "squeeze-the-callers",
  title: "Two callers and a good ace",
  level: 2,
  tests: ["squeeze", "rec", "station", "spr"],
  spot: {
    id: "stack.squeeze-the-callers",
    hero: "SB",
    cards: "Ac Qc",
    villains: {
      HJ: { type: "rec", notes: "Opens to $10 with anything they'd be sorry to fold." },
      CO: { type: "station" },
    },
    line: { pre: "HJ raise 10, CO call, BTN fold" },
  },
  holds: { HJ: "Ad Td", CO: "9h 8h" },
  runout: "Jh 6d 3s 8c As",
  coach: {
    about:
      "There's $23 out there and neither of the people who put it in has shown much of a hand. Ace-queen suited plays badly from the small blind in a three-way pot, and very well in a big one against somebody with a worse ace.",
    plan: "Raise big, $45 to $65. The rec has already raised and won't want to let go, the station drops the rubbish, and there's little more than a pot-sized bet left after that. With a pair on the flop, it all goes in. With nothing, one small bet at most, and don't throw the rest after it.",
    streets: {
      pre: {
        they: "The rec has a normal raise: pairs, aces, two pictures. The station has everything that isn't good enough to re-raise, and that's a lot of king-ten and worse aces.",
        want: "One caller with a worse ace. The $23 for nothing would do too.",
        choices: [
          {
            act: "raise",
            to: [38, 75],
            grade: "strong",
            say: "Big, because you're first to act for the rest of the hand and they've both got a reason to look. The rec calls with ace-ten and king-jack because they raised and now they're curious. The station usually finds out there's a limit after all.",
          },
          {
            act: "raise",
            to: [0, 38],
            grade: "fine",
            say: "The right idea with the door left open. At this price they both call, and you're first to act in a three-way pot, which is what you were trying to avoid.",
          },
          {
            act: "raise",
            to: [75, 1000],
            say: "All in, or near it, wins the $23 often enough and folds out most of what you're ahead of. With $200 each you can do better than that.",
          },
          {
            act: "call",
            grade: "fine",
            say: "Safe, and it's a good hand to flop a flush with. You're playing it out of position against two people for a pot you could have had.",
          },
          {
            act: "fold",
            grade: "leak",
            say: "Ace-queen suited, against one normal raise and a habit.",
          },
        ],
      },
      flop: {
        they: "If it's a big pot, whoever's in has tens and nines, some jacks, and plenty of ace-ten and king-queen that also missed. If it's a small one, it's wider than that and nobody's happy yet.",
        want: "The next card. Six of them give you top pair, and there's room for one more bet when it comes.",
        choices: [
          {
            act: "check",
            grade: "strong",
            say: "Against ace-ten you've got the best hand and no reason to blow the pot up with it. Against a pair, you've saved a bet. If both of them came along, this isn't close.",
          },
          {
            act: "bet",
            size: [0, 0.45],
            say: "If you re-raised and one of them came along, good: it gets king-queen to pay or go, and it doesn't cost much when they've got the pair. Into both of them it's mostly a gift. If you only called before the flop, there's no story behind it and two people to tell it to.",
          },
          {
            act: "bet",
            grade: "leak",
            say: "You've made the pot big and now you're betting because it's big. A pair of tens isn't folding for two-thirds, and a jack never was.",
          },
          {
            act: "fold",
            say: "To a big bet, yes, and don't look back: you have ace-high. The $55 isn't yours any more.",
          },
          {
            act: "call",
            say: "Six cards to hit, roughly one in eight on the turn. You need a small bet or a very good reason.",
          },
          {
            act: "raise",
            say: "All in on ace-high needs folds from people who've put $55 in. Neither of these two is known for it.",
          },
        ],
      },
      turn: {
        they: "If they checked the flop, there isn't a jack out there very often. A pair of nines or tens, or king-high that's still hoping.",
        want: "An ace or a queen, or a cheap road to the river.",
        choices: [
          {
            act: "check",
            grade: "fine",
            say: "Ace-high is winning more of these than it feels like. There's no hurry.",
          },
          {
            act: "bet",
            size: [0, 0.75],
            say: "After a quiet flop, this has a point: ace-ten and king-queen are still drawing and might pay for it. After a call on the flop, you're betting into a pair.",
          },
          {
            act: "bet",
            grade: "leak",
            say: "Too much for ace-high. If it gets called, you know you're behind, and there's nothing left to do about it.",
          },
          { act: "fold", say: "To anything big, fine. You've missed twice." },
          {
            act: "call",
            say: "Work out the price first. About one in eight gets you top pair, so the pot has to be offering a lot.",
          },
          {
            act: "raise",
            grade: "leak",
            say: "They bet the turn into a pot this size. They've got the sort of hand you're hoping to have.",
          },
        ],
      },
      river: {
        they: "Pairs that didn't want to play a big pot, and a lot of king-high that never got there.",
        want: "If the ace came, to be paid by every pair that thinks you've been bluffing. If it didn't, a free showdown.",
        choices: [
          {
            act: "bet",
            say: "With an ace or a queen, put a big one in: they've been waiting to call you all hand. With nothing, they've also been waiting to call you all hand.",
          },
          {
            act: "check",
            say: "With ace-high, good. It wins against the hands that missed. With top pair, you've let them off lightly.",
          },
          {
            act: "call",
            say: "With a pair of aces or queens, yes. With ace-high, only for pennies.",
          },
          {
            act: "raise",
            say: "With top pair, get it in. There isn't enough behind to be subtle.",
          },
          {
            act: "fold",
            say: "With ace-high, fine. With top pair in a pot this size, not a chance.",
          },
        ],
      },
    },
    whatIf: [
      {
        ask: "What if the nit is the one who raised to $10?",
        think:
          "Call, or even fold. Ace-queen is a big hand against what a rec opens and a sad one against a nit, who has it beaten or tied up more often than not. The station calling behind doesn't change who you'd be squeezing.",
      },
      {
        ask: "What if everybody has $80?",
        think:
          "All in. There's $23 to win and only $80 to risk, and worse aces and king-queen call it. The trouble you had after the flop goes away when there isn't an after.",
      },
    ],
  },
  again: [
    { holds: { HJ: "7d 7s", CO: "Qh Td" }, runout: "Jh 6d 3s 8c 2s" },
    {
      holds: { HJ: "Kd Jd", CO: "Qh 9h" },
      runout: "Jh 6d 3s 8c 2s",
      luck: "King-jack called $55, because they'd raised and they were curious, and flopped its jack. Next time it's ace-ten and you win. Getting $55 in with ace-queen against king-jack is the good part of this hand, whatever the flop thought.",
    },
  ],
};

const reraiseTheManiac: StackSetup = {
  id: "reraise-the-maniac",
  title: "Get the maniac on their own",
  level: 2,
  tests: ["3-bet", "maniac", "c-bet"],
  spot: {
    id: "stack.reraise-the-maniac",
    hero: "CO",
    cards: "Ah Jh",
    villains: {
      HJ: {
        type: "maniac",
        notes: "Raised the last four hands. Showed one down: ten-six offsuit.",
      },
    },
    line: { pre: "HJ raise 12" },
  },
  holds: { HJ: "Qc Tc" },
  runout: "9s 6d 4c 8h 2c",
  coach: {
    about:
      "Ace-jack suited against somebody who raises ten-six. You're ahead, and everybody behind you knows what this person raises too, which is the problem. If you just call, they'll all come and see. If you raise, you get this person to yourself while your cards are still the best ones.",
    plan: "Re-raise to $35 to $45. If they come back over the top for everything, that's where you can let it go. If they call, bet a third of the pot on most flops, and after that go by what you've got: they fold plenty of nothing on the flop and get stubborn later.",
    streets: {
      pre: {
        they: "Nearly half of all hands. Ace-jack is ahead of better than eight in ten of them.",
        want: "A big pot, one opponent, position. You're about to get all three.",
        choices: [
          {
            act: "raise",
            to: [28, 66],
            grade: "strong",
            say: "Worse aces, worse jacks and queen-ten all call this from a maniac, and everybody behind you gets out of the way.",
          },
          {
            act: "raise",
            to: [66, 1000],
            facing: "bet",
            say: "It's a lot of money to win $15. You're good here, but the hands that call off are the ones ace-jack doesn't beat.",
          },
          {
            act: "raise",
            to: [66, 1000],
            facing: "raise",
            say: "They've raised you back. A maniac does that with some rubbish, but if the chips go in, ace-jack is up against pairs and bigger aces a lot of the time.",
          },
          {
            act: "raise",
            say: "Barely a raise. They were always calling $20, and so is the big blind.",
          },
          {
            act: "call",
            facing: "bet",
            grade: "strong",
            say: "Also good. You keep all their rubbish in, and you act last. The catch is who else wants to join: with three or four in, ace-high stops being worth much.",
          },
          {
            act: "call",
            facing: "raise",
            say: "If it's for everything, you need to be good about two times in five. Against the hands a maniac shoves here you're good a little less often than that.",
          },
          {
            act: "fold",
            facing: "raise",
            grade: "strong",
            say: "Annoying and all right. Even a maniac has a hand more often when the third raise goes in. You've lost $40 and you'll be back in ten minutes.",
          },
          {
            act: "fold",
            facing: "bet",
            grade: "leak",
            say: "You've been waiting for a hand to play against this person. It's this one.",
          },
        ],
      },
      flop: {
        they: "Most of it missed: about half has no pair, no ace and no draw to speak of. They might bet it anyway.",
        want: "The queen-tens to fold now, before one of their six cards turns up.",
        choices: [
          {
            act: "bet",
            size: [0, 0.75],
            grade: "strong",
            say: "Two people have nothing and yours is the better nothing. A third of the pot is enough to find out whether they feel like arguing.",
          },
          {
            act: "bet",
            say: "It works, and it's a lot of chips to put behind ace-high against somebody who sometimes calls out of spite.",
          },
          {
            act: "check",
            grade: "fine",
            say: "Ace-high is often the best hand, and they might bluff at it. That means calling with ace-high, though. If you wouldn't, bet.",
          },
          {
            act: "call",
            say: "One bet from this person, with ace-high and two overcards? For a normal size, reasonable. They've bet every flop tonight.",
          },
          {
            act: "raise",
            say: "Maniacs do fold to this now and then. They also like it. You'd rather have a pair before you find out which.",
          },
          {
            act: "fold",
            say: "If it's big, fine, you've missed. If it's an ordinary bet, remember who's making it.",
          },
        ],
      },
      turn: {
        they: "If they called the flop, they've picked up some pair or a straight draw. If they checked twice, they've lost interest, and that doesn't happen often.",
        want: "To win it now if they've gone quiet. To see a jack or an ace if they haven't.",
        choices: [
          {
            act: "check",
            say: "After they've called a bet, sensible: they're not folding a pair because you asked twice. If the flop was checked, you're giving somebody with queen-ten a second free card.",
          },
          {
            act: "bet",
            say: "Good if nobody's bet yet. As a second bet, you're bluffing a person who treats it as an invitation, on a board that's been getting better for sevens and tens.",
          },
          {
            act: "call",
            say: "They keep firing with nothing, so one more call at a fair price isn't mad. It's better with a pair.",
          },
          { act: "fold", say: "Ace-high can stop here with its head up. They do get dealt hands." },
          {
            act: "raise",
            say: "You're trying to out-crazy them. They've had more practice.",
          },
        ],
      },
      river: {
        they: "A pair of sixes or nines they've grown fond of, or a straight draw that missed and is about to shout.",
        want: "To get to the end cheaply, and to have paired something on the way.",
        choices: [
          {
            act: "check",
            say: "After they've called you, fine: ace-high beats their missed draws and doesn't beat a pair, and a pair isn't folding. With a jack or an ace of your own, bet.",
          },
          {
            act: "bet",
            say: "With a jack or an ace, for value: they'll call with worse. With ace-high it only folds out what you beat.",
          },
          {
            act: "call",
            say: "With a pair, yes, almost whatever they bet. With ace-high it's a guess, and it's a better guess the more often they've bet this hand.",
          },
          {
            act: "fold",
            say: "With ace-high, no shame in it. With a pair, against this person, you'd be folding the hand you waited for.",
          },
          { act: "raise", grade: "leak", say: "Nothing worse calls. Just let them show you." },
        ],
      },
    },
    whatIf: [
      {
        ask: "What if it's the nit who raised to $12?",
        think:
          "Fold or call, and don't raise. Same cards, same seat, but ace-jack goes from beating eight hands in ten to losing to about half. Your raise wouldn't be isolating anybody. It'd be volunteering.",
      },
      {
        ask: "What if you have [7h 6h] here?",
        think:
          "Fold, or call if the table's quiet. A maniac doesn't fold enough before the flop to bluff, and doesn't fold enough after it either. Re-raise this person with hands that win when nobody folds.",
      },
    ],
  },
  again: [
    { holds: { HJ: "5h 5c" }, runout: "9s 6d 4c 8h Jc" },
    {
      holds: { HJ: "8d 7d" },
      luck: "They called with eight-seven and flopped a straight draw to go with it. If they stuck around, that's why. You got $40 in with ace-jack against eight-seven, and you'd take that deal all night.",
    },
  ],
};

const strangerReraises: StackSetup = {
  id: "stranger-reraises",
  title: "A re-raise from somebody new",
  level: 2,
  tests: ["population-read", "3-bet-pot", "out-of-position"],
  spot: {
    id: "stack.stranger-reraises",
    hero: "UTG",
    cards: "As Qs",
    villains: {
      BTN: {
        type: "unknown",
        notes: "Bought in for $200 an hour ago. This is the first pot they've raised.",
      },
    },
    line: { pre: "UTG raise 10, BTN raise 32" },
  },
  holds: { BTN: "Jc Jd" },
  runout: "Qh 8h 3c 6d 2h",
  coach: {
    about:
      "Ace-queen suited is one of the prettiest hands you'll fold. You raised from first position, and somebody who hasn't raised in an hour looked at that and made it $32. They've had a good look at your story and they like theirs better.",
    plan: "Fold. It's $10. If you do call, be honest on the flop: a queen or an ace is worth one or two calls, nothing at all is worth nothing, and you'll be first to act the whole way.",
    streets: {
      pre: {
        they: "Queens and up, ace-king, some jacks, and the odd ace-queen like yours. That's about two dozen hands, and you're ahead of almost none of them.",
        want: "To lose $10 with a hand that wants to lose more.",
        choices: [
          {
            act: "fold",
            grade: "strong",
            say: "$22 to win $45 means being good one time in three, and that's about what ace-queen would do if nobody ever bet again. They'll bet again. You go first on every street, and the best flops for you are the best ones for them.",
          },
          {
            act: "call",
            grade: "fine",
            say: "Not a wild call, and against a reg who does this a lot it's a good one. Against a stranger's first raise in an hour it's about break-even, and only if you can put top pair down when they keep betting.",
          },
          {
            act: "raise",
            grade: "leak",
            say: "Who folds that beats you? They'll let go of the bluffs they haven't got and call with the kings they have.",
          },
        ],
      },
      flop: {
        they: "Mostly overpairs and ace-king, with a set or two. If there's a queen out there, pocket queens just got less likely and aces and kings didn't.",
        want: "If you paired, a small pot. If you didn't, the exit.",
        choices: [
          {
            act: "check",
            grade: "strong",
            say: "Let them speak first. They re-raised, they'll usually bet, and what they bet tells you more than anything you could do.",
          },
          {
            act: "bet",
            say: "With a pair of queens it's playable for a small amount, though you'd rather let jacks and ace-king do the betting. With nothing, it's a bluff at the strongest range you'll see tonight.",
          },
          {
            act: "call",
            say: "With top pair, yes: jacks, tens and ace-king that missed all bet here too. With only ace-high, no.",
          },
          {
            act: "raise",
            say: "It folds out jacks and gets a call from aces. If you've got a queen, calling does better.",
          },
          {
            act: "fold",
            say: "Without a pair, right away. With top pair, that's a bit soon for one bet.",
          },
        ],
      },
      turn: {
        they: "If they've bet twice, it's down to big pairs and sets. If they've slowed up, that's jacks or ace-king having second thoughts.",
        want: "A cheap river.",
        choices: [
          {
            act: "check",
            grade: "strong",
            say: "Still their show. You've got one pair at most and there's no better hand folding.",
          },
          {
            act: "bet",
            say: "If they checked the flop back, a middling bet with top pair gets called by jacks. If they've been betting, leave it to them.",
          },
          {
            act: "call",
            say: "Closer than the first one. Most strangers don't bet twice with ace-king that missed. With top pair you need a good price; with less than that, stop.",
          },
          {
            act: "fold",
            say: "Reasonable even with top pair if the bet's big. The second bet is where people mostly mean it.",
          },
          {
            act: "raise",
            grade: "leak",
            say: "You'd be raising a hand you can only beat when they're bluffing.",
          },
        ],
      },
      river: {
        they: "Three bets from a stranger is an overpair or better. A check is jacks, tens or ace-king.",
        want: "To show down if it's cheap.",
        choices: [
          {
            act: "check",
            grade: "strong",
            say: "Fine with any pair you've got. Give them the chance to be done.",
          },
          {
            act: "bet",
            say: "If they've given up, a small one with top pair gets a look from jacks. Otherwise you're betting into aces.",
          },
          {
            act: "call",
            say: "Small bet, top pair: have a look. Big bet, third time: you know what it is.",
          },
          {
            act: "fold",
            say: "To a third big bet, that's a good fold, even holding top pair. It still costs more than folding before the flop did.",
          },
          { act: "raise", grade: "leak", say: "The hands you beat fold. That's all it does." },
        ],
      },
    },
    luck: "They had jacks and a queen was coming. So today the fold cost you a pot you'd have won. That happens with a good fold, because jacks are part of that raise. Aces, kings and ace-king are most of it, and you'll be glad of this habit when you run into them.",
    whatIf: [
      {
        ask: "What if it's the maniac who makes it $32?",
        think:
          "Now you're ahead of most of it. Raise again, to about $80, or call and let them hang themselves. The cards, the seats and the money are all the same. The only thing that changed is how many bad hands do this.",
      },
      {
        ask: "What if you have [Tc Td]?",
        think:
          "Closer, and with $200 each still not great. You'll flop a set about one time in eight, so each one has to bring in about $165. $45 of that is in the middle already. The other $120 has to come out of their last $168, and ace-king that missed isn't paying it. With $400 each it's a comfortable call.",
      },
    ],
  },
  again: [
    { holds: { BTN: "Kc Kd" }, runout: "Js 8h 3c 6d 2h" },
    { holds: { BTN: "Ac Kh" }, runout: "Ah 9c 4d 7s 2h" },
  ],
};

export const PRESSURE_PREFLOP: readonly StackSetup[] = [
  isoStationMiss,
  isoRecOneBet,
  smallPairFamily,
  blindStealNit,
  smallBlindLimps,
  fourHandedSteal,
  headsUpKing,
  suitedAceTakeover,
  squeezeTheCallers,
  reraiseTheManiac,
  strangerReraises,
];

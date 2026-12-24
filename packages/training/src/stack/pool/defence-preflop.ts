/** They bet or raise, and it starts before the flop: squeezes, shoves, min-raises and re-raises. */
import type { StackSetup } from "../types";

const maniacJamEights: StackSetup = {
  id: "maniac-short-jam-eights",
  title: "The last forty-six and a pair of eights",
  level: 2,
  tests: ["pot-odds", "maniac", "isolation"],
  spot: {
    id: "stack.maniac-short-jam-eights",
    hero: "HJ",
    cards: "8h 8d",
    stack: 240,
    villains: {
      BTN: { type: "rec" },
      SB: {
        type: "maniac",
        stack: 46,
        notes: 'Has announced "last hand" three times in the last ten minutes.',
      },
    },
    line: { pre: "HJ raise 10, BTN call, SB allin" },
  },
  holds: { BTN: "Kh 9h", SB: "Kd Tc" },
  runout: "Qd 6s 3h 2c Jc",
  coach: {
    about:
      "A short stack shoves, there's a caller behind you, and you have a middling pair. With one of them all in, half of this is just arithmetic. The other half is what to do about the person who isn't.",
    plan: "Get the $36 in, one way or the other. Raising big, $110 or more, usually gets you the short stack alone. Just calling is as good: the rec may come too, but you've risked $64 less on the times they were sitting there with tens.",
    streets: {
      pre: {
        they: "From the short stack, any pair, any decent ace, two big cards. Eights are about even money against that lot. The rec called $10 and would like a flop.",
        want: "$36 to win $68 needs about 35%, and you have about 50%. So you're in. The question is how to be in against one person instead of two.",
        choices: [
          {
            act: "raise",
            to: [105, 1000],
            grade: "strong",
            say: "The rec folds king-nine and pocket fives, their $10 stays behind, and you're heads-up at a very good price. When they don't fold, they've got something, and you've put $64 more next to it.",
          },
          {
            act: "raise",
            to: [47, 105],
            grade: "fine",
            say: "Neither one thing nor the other. You've put in more than you had to, and the rec still has a price.",
          },
          {
            act: "call",
            grade: "strong",
            say: "The price is good, so it makes money by itself. If the rec comes along you win less often and win more when you do, which comes out about level. And you haven't built anything for a hand that beats eights.",
          },
          {
            act: "fold",
            grade: "leak",
            say: "Too tight. You're picturing a big pair, and a person who's leaving the building after this hand needs a lot less than that.",
          },
        ],
      },
      flop: {
        they: "The all-in hand is still anything. If the rec is here, they called a raise and then a shove, so give them a pair or two good cards.",
        want: "To win the big pot against the short stack without losing a new one to the rec on the side.",
        choices: [
          {
            act: "check",
            grade: "strong",
            say: "Good when there are cards higher than your eights out there. If you both only called, there's nothing on the side to bet at. If the rec paid your big raise, there's a real side pot, and a hand that did that to win it with.",
          },
          {
            act: "bet",
            say: "With an eight, or when everything on the board is lower, yes: the rec pays with worse pairs. With overcards out there you mostly fold out hands you were beating.",
          },
          {
            act: "call",
            say: "If the side pot's empty, a bet means a hand: there's nothing out there to win by bluffing you. If it's a big one, it's worth fighting over, so it means a little less. Eights under two overcards still don't want to pay much to find out.",
          },
          {
            act: "fold",
            say: "With one pair and overcards about, fine. Not many people bluff when somebody's already all in, because the bluff still has to beat that hand at the end.",
          },
          { act: "raise", say: "With an eight, happily. With just the pair, no." },
        ],
      },
      turn: {
        they: "Same two people. If the rec has called something, they have a pair or a draw they like.",
        want: "The cheapest way to the end, unless you improved.",
        choices: [
          {
            act: "check",
            grade: "strong",
            say: "Two of you checking down against an all-in hand is normal and usually right.",
          },
          { act: "bet", say: "Only if you'd be happy when the rec calls." },
          {
            act: "call",
            say: "Small, and with your eights still higher than the board, all right. Otherwise believe it.",
          },
          {
            act: "fold",
            say: "Fine. You keep the lesson and lose a pot you were sharing three ways.",
          },
          { act: "raise", say: "Sets, yes. One pair, no." },
        ],
      },
      river: {
        they: "Nothing new from the short stack. If the rec bets now, they think they've beaten two people.",
        want: "To turn your hand over.",
        choices: [
          {
            act: "check",
            grade: "strong",
            say: "Showdown. There's nobody left to push out of the pot that matters.",
          },
          {
            act: "bet",
            say: "An eight can bet the side pot. A plain pair of eights can't be called by much worse.",
          },
          {
            act: "call",
            say: "At a silly price, sure. A real bet into two people at the end is a real hand.",
          },
          { act: "fold", say: "Good against a big bet." },
          { act: "raise", say: "Only with the set." },
        ],
      },
    },
    whatIf: [
      {
        ask: "What if the nit shoves the $46?",
        think:
          "Now it's nines and up and the good aces, and eights win a bit more than one in three. The price asks for about the same. It's a shrug, and folding is the shrug that costs nothing.",
      },
      {
        ask: "What if they had $140 instead of $46?",
        think:
          "You'd need to put in $130 to win $162, about 45%. Against a maniac you're still a touch over it, but the rec behind you matters more, and the bad days get a lot more expensive. Close, and I'd still go.",
      },
    ],
  },
  again: [
    {
      holds: { SB: "As Td" },
      runout: "Ad 6s 3h 2c Jc",
      luck: "They had an ace and found another one. You were a small favourite when the money went in and had the better price as well. Take that spot again tomorrow.",
    },
  ],
};

const maniacReraise: StackSetup = {
  id: "maniac-reraise-ace-queen",
  title: "They re-raise a lot. You have a real hand",
  level: 2,
  tests: ["3-bet-pot", "maniac", "bluff-catcher"],
  spot: {
    id: "stack.maniac-reraise-ace-queen",
    hero: "UTG",
    cards: "Ad Qd",
    stack: 160,
    villains: {
      BTN: {
        type: "maniac",
        notes: "Re-raised twice in the last orbit. Got shown down once, with ten-eight.",
      },
    },
    line: { pre: "UTG raise 10, BTN raise 35" },
  },
  holds: { BTN: "Jc 9c" },
  runout: "Qs 8c 4d 2h 7s",
  coach: {
    about:
      "Against most of the room, a re-raise to $35 sends ace-queen to the muck. This isn't most of the room. When somebody re-raises with one hand in every six, you have one of the good hands and they mostly don't.",
    plan: "Raise again to about $100 and be glad to get it in, or call and let them bet your ace or your queen for you. Pick either. Folding is the one that loses.",
    streets: {
      pre: {
        they: "King-jack, ace-nine, sixes, suited things with a gap in them. Aces and kings too, as often as anybody gets those. Ace-queen of diamonds wins nearly six times in ten against all of it.",
        want: "To play a big pot with a hand that's ahead. $25 to win $48 needs about a third.",
        choices: [
          {
            act: "call",
            grade: "strong",
            say: "Fine by me. You keep in the hands you're crushing, king-queen and ace-ten and the rest, and this person will bet most flops whether they like them or not.",
          },
          {
            act: "raise",
            grade: "strong",
            say: "Good too. They either fold a hand that had 40% against you or put the rest in with something worse. With $160 to start there's no awkward middle.",
          },
          {
            act: "fold",
            grade: "leak",
            say: "That's the fold they're re-raising to get. If ace-queen suited isn't good enough against this person, you'll be waiting for four hands.",
          },
        ],
      },
      flop: {
        they: "Whatever they came with, plus a bet. Most of it missed, because most hands miss most flops, and that won't stop them.",
        want: "If you paired, for them to keep going. If you didn't, a cheap way to find out whether they have.",
        choices: [
          {
            act: "check",
            grade: "strong",
            say: "They bet for you. That's as true when you've hit as when you've missed.",
          },
          {
            act: "bet",
            grade: "fine",
            say: "Nothing wrong with it. It just lets the rubbish go before it's paid you.",
          },
          {
            act: "call",
            say: "With a pair, that's the plan. With only ace-high it depends on the size: once, for something small, is reasonable against this person.",
          },
          {
            act: "fold",
            say: "With a pair, please don't. With nothing at all, against a big bet, all right.",
          },
          {
            act: "raise",
            say: "With a pair and this much behind, it's all in, and that's fine. You lose their bluffs but you're a mile ahead of the draws.",
          },
        ],
      },
      turn: {
        they: "Still betting doesn't mean what it does from other people. Going quiet does: that's often a pair that wants to stop.",
        want: "The rest of it in with your pair, by whichever road they like.",
        choices: [
          {
            act: "check",
            say: "Good while they're still betting. If the flop went check, check, bet it yourself.",
          },
          {
            act: "bet",
            say: "With a pair, good if they've gone quiet. If they've been doing the work, let them carry on.",
          },
          {
            act: "call",
            say: "With top pair and the best or second-best kicker: yes, and without a speech.",
          },
          { act: "fold", say: "Top pair doesn't fold to this person at this depth. No pair does." },
          { act: "raise", say: "With a pair it only puts in money that was going in anyway." },
        ],
      },
      river: {
        they: "Busted draws, a pair they've fallen for, and now and then the hand they've been representing since the start.",
        want: "To call and see it, if you paired.",
        choices: [
          { act: "check", say: "Give them the last word if they've been talking all hand." },
          {
            act: "bet",
            say: "If they checked the turn, a bet gets a look from any pair. If they've been betting, a check gets more.",
          },
          { act: "call", say: "With a pair, this is what you signed up for before the flop." },
          {
            act: "fold",
            say: "Fine without a pair. With one, you called the first two for a reason.",
          },
          { act: "raise", say: "There won't be much left to raise. Calling does it." },
        ],
      },
    },
    whatIf: [
      {
        ask: "What if it's the nit who makes it $35?",
        think:
          "Fold, and it isn't close. Kings, aces, queens and ace-king, and you're in trouble against the lot. $25 is a cheap way to believe somebody.",
      },
      {
        ask: "What if you both had $400?",
        think:
          "Calling gets better and the big raise gets worse. With $160, a raise ends it. With $400, it builds a huge pot where ace-queen is only one pair, and you're first to act. Call, and let them hang themselves slowly.",
      },
    ],
  },
  again: [
    {
      holds: { BTN: "As Kh" },
      runout: "Ac 9s 5h 2c 7d",
      luck: "They had a real one: the same pair as you, with a king next to it. You weren't getting away from that with $160, and you shouldn't try to. Over the whole pile of hands they do this with, you're well in front.",
    },
  ],
};

const minRaiseBlind: StackSetup = {
  id: "min-raise-big-blind",
  title: "Cheap to get in, cheap to get out",
  level: 1,
  tests: ["closing-the-action", "multiway", "pot-odds"],
  spot: {
    id: "stack.min-raise-big-blind",
    hero: "BB",
    cards: "9h 8h",
    stack: 160,
    villains: {
      UTG: {
        type: "unknown",
        notes: "New tonight. Has made it exactly $4 both times they've raised.",
      },
      CO: { type: "whale" },
      BTN: { type: "rec" },
    },
    line: { pre: "UTG raise 4, CO call, BTN call" },
  },
  holds: { UTG: "Ad Kc", CO: "Qs 7s", BTN: "Td 7d" },
  runout: "Kd 9s 4c 2c Jh",
  coach: {
    about:
      "$2 more to see a flop with $15 out there, and nobody left to raise. Nine-eight suited takes that all day. The part that costs people money comes next, when they flop a bit of something and forget why they came.",
    plan: "Call. Then be strict: put money in with two pair, a straight, a flush or a good draw to one, and let a single middling pair go when somebody bets into the crowd.",
    streets: {
      pre: {
        they: "The $4 raise could be anything they'd raise with, big pairs included: a small number isn't a small hand. The whale has two cards. The rec has two nicer ones.",
        want: "A cheap ticket. $2 to win $15 needs to come good about one time in eight, and nobody behind you can put the price up.",
        choices: [
          {
            act: "call",
            grade: "strong",
            say: "The best price you'll be offered all night, with a hand that can make something big. That doesn't make it a good hand. It makes it a good price.",
          },
          {
            act: "fold",
            grade: "fine",
            say: "You won't lose sleep over it, and it saves you from the flops that get people in trouble. But this is about as cheap as a flop gets.",
          },
          {
            act: "raise",
            to: [14, 26],
            grade: "fine",
            say: "Now and then all three let it go and you pick up $15. The rest of the time you've got nine-high in a much bigger pot, first to act, against whoever liked their hand. You could have had the same flop for $2.",
          },
          {
            act: "raise",
            grade: "leak",
            say: "Make it a little more and all three come along, so you've built a pot with nine-high and you go first. Make it a lot more and you're risking a pile of chips to win $15, and the hands that stay have you beat.",
          },
        ],
      },
      flop: {
        they: "Three of them, so somebody usually has a piece. A bet into this many people is a real hand more often than a bet into one.",
        want: "Two pair, trips, or a draw to a straight or flush. A middling pair wants a free card and not much else.",
        choices: [
          {
            act: "check",
            grade: "strong",
            say: "With a pair or nothing, yes. With two pair it's fine as well, as long as you mean to raise when somebody bets.",
          },
          {
            act: "bet",
            say: "With two pair or better, bet and let three people pay. With one middling pair, a small stab is all it's worth, and if you get raised you're done.",
          },
          {
            act: "call",
            say: "With a strong draw or two pair, gladly. With middle pair you're usually behind, you act first, and there are more bets coming.",
          },
          {
            act: "fold",
            facing: "bet",
            say: "With one middling pair or less, good. You paid $2 for a look and you've looked. With two pair, sit back down.",
          },
          {
            act: "fold",
            facing: "raise",
            say: "Somebody raised in a pot full of people. One pair is finished. Two pair and up can keep going.",
          },
          {
            act: "raise",
            say: "Two pair and up, yes, and make it big: they called with worse. One pair, no. All you'd be left with is the hands that beat you.",
          },
        ],
      },
      turn: {
        they: "Whoever's still here has something. The person who raised to $4 bets like this with ace-king that paired, or a big pair.",
        want: "If you have two pair or better, the biggest pot you can manage. If it's one pair, to stop.",
        choices: [
          {
            act: "check",
            say: "Right with one pair. With two pair, ask yourself who's going to do the betting if you don't.",
          },
          {
            act: "bet",
            say: "Two pair or better: about the size of the pot, please. One pair: you're betting into the hands that called.",
          },
          {
            act: "call",
            say: "With two pair I'd raise. With one pair, a second bet isn't about to get more honest on the river.",
          },
          {
            act: "fold",
            say: "Right with a single pair. A bet, then another bet, in a pot that began with four people, is top pair or better nearly all the time.",
          },
          { act: "raise", say: "For value, with two pair or better." },
        ],
      },
      river: {
        they: "People who've called have a pair they like. People who've bet all the way have a better one.",
        want: "To get paid if you got there. To check if you didn't.",
        choices: [
          {
            act: "check",
            say: "With one pair, yes. You might even win. With two pair, there was one more bet in it.",
          },
          {
            act: "bet",
            say: "Two pair and up should bet, and a big top pair will pay it. A middling pair only gets called by better.",
          },
          {
            act: "call",
            say: "With two pair, call. With middle pair you're hoping somebody bluffed into a pot where nobody else gave up.",
          },
          {
            act: "fold",
            say: "Right with one pair, whatever the price felt like before the flop.",
          },
          {
            act: "raise",
            say: "Two pair that's still the best two pair, sure. Otherwise it's a call at most.",
          },
        ],
      },
    },
    whatIf: [
      {
        ask: "What if the first raise was to $12, with the same two callers?",
        think:
          "Now it's $10 to win $39, which needs about one in five, and you're first to act for the rest of the hand. Nine-eight suited can still call if everybody's deep. King-nine offsuit can't, and at $4 it could.",
      },
      {
        ask: "What if you're on the button instead of in the big blind?",
        think:
          "Everything gets easier. You see three people act before you do, so a middling pair can take a free card or a small bet. The hand's the same, but being last is worth more than the $2.",
      },
    ],
  },
  again: [{ runout: "9s 8c 3d Kh 2h" }],
};

const nitEarlyRaise: StackSetup = {
  id: "nit-early-raise-king-ten",
  title: "It's only thirteen more",
  level: 1,
  tests: ["domination", "blinds", "nit"],
  spot: {
    id: "stack.nit-early-raise-king-ten",
    players: 9,
    hero: "BB",
    cards: "Kh Td",
    villains: {
      UTG: {
        type: "nit",
        notes: "The last raise from that seat was over an hour ago. It was queens.",
      },
    },
    line: { pre: "UTG raise 15" },
  },
  holds: { UTG: "Ah Kd" },
  runout: "Kc 8h 4d 2s 6c",
  coach: {
    about:
      "King-ten looks like a hand, and you've already got $2 in there. But the raise came from the first seat at a full table, from the tightest person at it. When you both pair the king, guess whose is bigger.",
    plan: "Fold. If you called and flopped a king, you're allowed to see one bet and not three.",
    streets: {
      pre: {
        they: "Pairs from eights up, ace-king, ace-queen, ace-jack, a few suited kings and aces. Most hands with a king in them that they'd raise have a better card beside it than your ten.",
        want: "To lose $2. $13 to win $18 needs about 42%, and king-ten has about a third against that list, before you count going first on all three streets.",
        choices: [
          {
            act: "fold",
            grade: "strong",
            say: "Nobody will ever compliment you on it. Add up the times you don't lose $80 with top pair and it's one of the better things you'll do tonight.",
          },
          {
            act: "call",
            grade: "leak",
            say: "The flop you're hoping for has a king on it. That's also the flop where ace-king and king-queen have you beaten and you can't tell.",
          },
          {
            act: "raise",
            say: "It works if they fold tens and ace-jack, and nits do let some of those go. The rest of the time you've put in a big raise with king-ten against the best range at the table. There are easier people to try it on.",
          },
        ],
      },
      flop: {
        they: "Top pair with a better kicker, a bigger pair in the pocket, or ace-something that missed. They bet the first two for real and the last one about once.",
        want: "If you have a king: one bet's worth of information. If you don't: out.",
        choices: [
          {
            act: "check",
            grade: "strong",
            say: "Let them bet. A check from them would be good news, and a small bet is a price you can live with.",
          },
          {
            act: "bet",
            say: "It isn't awful with a king, but ask which worse hands pay you. Pocket nines, once. Everything else that calls is ahead.",
          },
          {
            act: "call",
            say: "With a king, fine, once. Ace-king missed plenty of boards and still bets one time. It didn't miss this one if there's a king on it.",
          },
          {
            act: "fold",
            say: "Without a pair, obviously. With a king it's early but it isn't silly against this person.",
          },
          {
            act: "raise",
            grade: "fine",
            say: "Nits do fold one pair to a raise, so it isn't hopeless. But then it's a bluff, made with a hand that could have called, and when they don't fold you're in very bad shape for a lot of money.",
          },
        ],
      },
      turn: {
        they: "A second bet is where a nit stops guessing. It's a good king, a big pair, or better.",
        want: "To leave with most of your stack.",
        choices: [
          {
            act: "check",
            grade: "strong",
            say: "Right. If they slow down too, king-ten might be good after all.",
          },
          {
            act: "bet",
            say: "After they checked the flop, a bet with a king makes sense. After they bet it, it's a strange time to take over.",
          },
          {
            act: "call",
            say: "Your kicker is a ten. Theirs is an ace, a queen or a second king. A small bet, maybe. A real one, no.",
          },
          {
            act: "fold",
            grade: "strong",
            say: "This is the fold that top pair makes difficult. You're not saying they have aces. You're saying they don't do this with worse than king-ten.",
          },
          {
            act: "raise",
            grade: "leak",
            say: "You're hoping a nit folds a better king to one raise, on the second bet. You haven't seen this one do it. When they don't, you're crushed and that's most of your stack.",
          },
        ],
      },
      river: {
        they: "If they've bet all three streets: ace-king, two pair, a set, a big pair. If they've checked, a pocket pair that didn't enjoy the board.",
        want: "A cheap showdown.",
        choices: [
          {
            act: "check",
            grade: "strong",
            say: "If it's been quiet, your pair often wins here. If it hasn't, let them bet and then leave.",
          },
          {
            act: "bet",
            say: "Small, if they've checked twice and you have the king. Otherwise it's a present.",
          },
          {
            act: "call",
            say: "After three bets from a nit, you're calling with a ten for a kicker. After two checks, a small one is fine to look up.",
          },
          { act: "fold", grade: "strong", say: "Three bets, one nit, no mystery." },
          {
            act: "raise",
            grade: "leak",
            say: "This is a pure bluff now: no worse hand calls. They've bet three times with ace-king or better, and they'd be getting a big price to look.",
          },
        ],
      },
    },
    whatIf: [
      {
        ask: "What if it's the reg, raising to $8 from the button?",
        think:
          "Then it's a call. $6 to win $11 needs a bit over a third, and against the wide pile of hands they open from there you've got about half. Out of position you won't win all of your share, but there's room. At $15 there wouldn't be much. The seat and the price both moved.",
      },
      {
        ask: "What if you have [6d 6c]?",
        think:
          "Behind most of the list, but you know where you stand after the flop: a six is a huge hand against someone with a big pair, and no six is a fold. With $185 behind and $13 to call it's just about worth it. King-ten can't say that.",
      },
    ],
  },
  again: [{ holds: { UTG: "Qd Qs" } }],
};

const nitSqueeze: StackSetup = {
  id: "nit-squeeze-ace-queen",
  title: "Ace-queen, until the nit wakes up",
  level: 1,
  tests: ["squeeze", "nit", "domination"],
  spot: {
    id: "stack.nit-squeeze-ace-queen",
    hero: "HJ",
    cards: "As Qd",
    villains: {
      CO: { type: "rec" },
      SB: { type: "nit", notes: "Re-raised once tonight, two hours ago, and showed kings." },
    },
    line: { pre: "HJ raise 10, CO call, SB raise 55" },
  },
  holds: { CO: "9h 8h", SB: "Kd Kh" },
  runout: "Qh 7c 3d 5s 2c",
  coach: {
    about:
      "Ace-queen was a good raise. Then somebody who hardly plays re-raised a raise and a call, and the same two cards turned into the worst kind of good hand: pretty, and usually behind.",
    plan: "Fold and lose $10. If you did call, don't throw a party when you pair. Most of what they have beats one pair, or makes the same one with a better card beside it.",
    streets: {
      pre: {
        they: "Kings, aces, queens, ace-king. Jacks on a brave day. It's about thirty hands with the jacks in, and ace-queen is ahead of none of them right now.",
        want: "A cheap goodbye. $45 to win $77 has to be good about 37% of the time, and against that list you win about one in four.",
        choices: [
          {
            act: "fold",
            say: "It costs you $10 to find out they have it, and that's cheap. The rec's $10 in the middle is nice, but it doesn't fix the price. The one time not to fold is when you've already put in a big raise of your own and there's only change left to call.",
          },
          {
            act: "call",
            say: "\"I'll just see a flop.\" Which one? An ace pays off ace-king. A queen pays off kings and aces. You'd be paying $45 to hope for a flop that costs you another $80.",
          },
          {
            act: "raise",
            grade: "leak",
            say: "All in folds the few hands you're not doing so badly against and gets called by the rest. You also paid full price to learn that a nit had a nit's hand.",
          },
        ],
      },
      flop: {
        they: "The same short list. The flop didn't deal them any new hands, it only decided how much they like the old ones.",
        want: "A cheap look at the end if you've paired. If you haven't, the door.",
        choices: [
          {
            act: "check",
            grade: "strong",
            say: "They did the raising, so let them speak first. A check costs nothing and a small bet from them would tell you something.",
          },
          {
            act: "bet",
            say: "It gets jacks to leave and aces to call. If you have a pair, checking gets you to the same place for less.",
          },
          {
            act: "call",
            say: "With a pair, one small bet is a fair look, because ace-king fires once as well. If it's most of the pot, you're paying to be shown kings.",
          },
          {
            act: "fold",
            grade: "strong",
            say: "It feels weak if you hit. But the person betting has played about four hands tonight, and none of them were bluffs.",
          },
          {
            act: "raise",
            grade: "leak",
            say: "Now it's your whole stack with one pair, against the list from before the flop. It hasn't got any friendlier.",
          },
        ],
      },
      turn: {
        they: "If they're still betting, ace-king without a pair has mostly stopped. That leaves the big pairs.",
        want: "To not put in the rest with one pair.",
        choices: [
          {
            act: "check",
            grade: "strong",
            say: "Good. If they check too, you may get to a showdown for free.",
          },
          {
            act: "bet",
            grade: "leak",
            say: "Nothing they squeezed with is folding a big pair now, and nothing you beat is calling.",
          },
          {
            act: "call",
            say: "Only if the price is tiny. A second bet from this person is the hand they told you about.",
          },
          {
            act: "fold",
            grade: "strong",
            say: "Late, but still right. The money already in there isn't yours any more.",
          },
          {
            act: "raise",
            grade: "leak",
            say: "A bluff with a decent hand, into someone who came to the pot with kings.",
          },
        ],
      },
      river: {
        they: "Whatever they had before the flop, face down and feeling fine about itself.",
        want: "A free showdown.",
        choices: [
          {
            act: "check",
            grade: "strong",
            say: "Turn them over and see. Nothing worse pays you here.",
          },
          {
            act: "bet",
            grade: "leak",
            say: "Jacks fold and kings call. You've built a bet that only loses.",
          },
          {
            act: "call",
            say: "If it's a few dollars into a big pot, look. Otherwise no: nits bet rivers with hands they'd show their mother.",
          },
          {
            act: "fold",
            grade: "strong",
            say: "Right to the end. It would have been cheaper before the flop, and now you know that too.",
          },
          { act: "raise", grade: "leak", say: "There isn't a worse hand that calls." },
        ],
      },
    },
    whatIf: [
      {
        ask: "What if the maniac is the one making it $55?",
        think:
          "Then ace-queen is a big hand. They squeeze with suited junk, small pairs and any ace that caught their eye, and you're ahead of most of that. Shove, or call and let them bet. Same cards, same price, new person.",
      },
      {
        ask: "What if you have [As Ks] instead?",
        think:
          "You're still behind kings and aces, but now you tie the ace-kings, you beat jacks and queens nearly half the time, and you hold cards they need for the big pairs. Against this nit it's close: folding is fine, and so is getting it in.",
      },
    ],
  },
  again: [{ holds: { SB: "Ac Kc" }, runout: "9s 6c 3d Jh 2h" }],
};

const recFourBet: StackSetup = {
  id: "rec-four-bet-queens",
  title: "Queens, folded before the flop",
  level: 3,
  tests: ["4-bet", "rec", "range"],
  spot: {
    id: "stack.rec-four-bet-queens",
    hero: "CO",
    cards: "Qs Qh",
    stack: 300,
    villains: {
      UTG: {
        type: "rec",
        notes: "Plays a lot of hands. Hasn't put in a third raise before the flop until just now.",
      },
    },
    line: { pre: "UTG raise 12, CO raise 38, UTG raise 120" },
  },
  holds: { UTG: "Kd Kc" },
  runout: "Jd 7c 4s 2h 9d",
  coach: {
    about:
      "You raised with the third-best hand in poker, and a person who loves to call decided calling wasn't enough. This whole hand comes down to one count: how many ace-kings are in there?",
    plan: "Fold, and don't show it. If you talked yourself into a call, the money that's left goes in on the flop, so you were really deciding about all $262.",
    streets: {
      pre: {
        they: "Kings and aces, twelve ways. Then ace-king, up to sixteen ways, if they play it like this. Recs mostly just call with it. You've seen this person call with everything else.",
        want: "$82 to win $161 needs 34%. Against kings and aces alone queens win 18%. Put in all sixteen ace-kings and it's 40%. So you need about half of those in there just for this bet. If the last $180 goes in as well, you need 43%, and even all sixteen don't get you there.",
        choices: [
          {
            act: "fold",
            grade: "strong",
            say: "It's a horrible fold, and it's the right one against someone whose third raise is a once-a-month event. You lose $38. Queens cost most people a lot more than that.",
          },
          {
            act: "call",
            grade: "leak",
            say: "It looks like the middle road, but it isn't one. You'll have $180 left in a pot of $243, holding an overpair on most flops, facing a shove. You'll call that as well.",
          },
          {
            act: "raise",
            grade: "leak",
            say: "All in is $262 to win $341, so you need 43% when they call, and with every ace-king in there you have 40%. It would be lovely if ace-king folded. Somebody who's just put in $120 isn't looking for a reason to.",
          },
        ],
      },
      flop: {
        they: "Kings, aces, and some ace-king that's now deciding whether to be brave.",
        want: "A queen. Failing that, an honest look at what you called for.",
        choices: [
          { act: "check", say: "Fine. They'll mostly bet for you, and you get to see how much." },
          {
            act: "bet",
            say: "There's less than a pot-sized bet behind. If you're going to put it in with an overpair, putting it in first at least folds ace-king.",
          },
          {
            act: "call",
            say: "With a queen, in a heartbeat. With just the overpair you need about three in ten, and against kings and aces you have one in twelve. It's the ace-king question again, and it costs $180 this time.",
          },
          {
            act: "fold",
            say: "Fold after calling $82? If you're sure they'd only raise with kings and aces, yes. What's gone is gone.",
          },
          {
            act: "raise",
            say: "There's hardly anything behind to raise with. It's the same decision as calling.",
          },
        ],
      },
      turn: {
        they: "If the money isn't in yet, somebody's scared. That's usually ace-king, or kings looking at an ace.",
        want: "A cheap end to it.",
        choices: [
          { act: "check", say: "Good if they've gone quiet: queens beat the quiet hands." },
          {
            act: "bet",
            say: "Once they've checked the flop, a bet gets called by nothing much worse, but it does stop ace-king from drawing for free.",
          },
          {
            act: "call",
            say: "If they checked the flop, their range got a lot weaker and queens are often good. If they've been betting, nothing has changed.",
          },
          { act: "fold", say: "Fine against someone who's bet twice." },
          { act: "raise", say: "Only if there's so little left that it's a formality." },
        ],
      },
      river: {
        they: "At the end of a pot this big, what they bet is what they had before the flop.",
        want: "To see it for free.",
        choices: [
          { act: "check", say: "With the pot this size and one pair, yes." },
          { act: "bet", say: "Only a queen should be doing this." },
          {
            act: "call",
            say: "The price will look amazing. The hands haven't moved: kings and aces beat you, and missed ace-king usually checks here.",
          },
          { act: "fold", say: "Better late than all of it." },
          { act: "raise", say: "With a set of queens. Otherwise, no." },
        ],
      },
    },
    whatIf: [
      {
        ask: "What if the maniac does it?",
        think:
          "Then you're delighted. A maniac puts in the third raise with tens, ace-queen, suited aces and boredom. Get it all in and expect to be ahead.",
      },
      {
        ask: "What if you both started with $100?",
        think:
          "Then the $38 you'd put in is a big part of your stack, there's no $180 waiting behind, and short stacks shove ace-king and jacks too. Queens aren't folding at that depth, against nearly anybody.",
      },
    ],
  },
  again: [
    { holds: { UTG: "Ad Ac" } },
    {
      holds: { UTG: "As Ks" },
      luck: "It was ace-king this time, one of the hands you were hoping for. You'd have been a small favourite. For the whole stack to be right, though, it has to be ace-king about two times in three, and from this person it isn't.",
    },
  ],
};

export const DEFENCE_PREFLOP: readonly StackSetup[] = [
  maniacJamEights,
  maniacReraise,
  minRaiseBlind,
  nitEarlyRaise,
  nitSqueeze,
  recFourBet,
];

/** Pressure and patience, from the turn: which cards to keep firing on, and which to leave alone. */
import type { StackSetup } from "../types";

const checkedBehind: StackSetup = {
  id: "checked-behind",
  title: "They had their chance on the flop",
  level: 3,
  tests: ["probe", "capped", "reg", "overbet"],
  spot: {
    id: "stack.checked-behind",
    hero: "BB",
    cards: "9h 8h",
    stack: 300,
    villains: {
      BTN: {
        type: "reg",
        notes: "Bets the flop with every hand they'd be happy to play for money.",
      },
    },
    line: {
      pre: "BTN raise 9, BB call",
      flop: { cards: "Qs 7h 4c", acts: "BB check, BTN check" },
      turn: { card: "2h", acts: "" },
    },
  },
  holds: { BTN: "Ac 7c" },
  runout: "Qs 7h 4c 2h Ks",
  coach: {
    about:
      "You checked, they checked, and that second check is the most useful thing anyone's said so far. A reg with a queen bets that flop. So does a reg with a set. What's left can't stand much, and the turn has just given you a flush draw to argue with.",
    plan: "Bet the turn, anywhere from half the pot up. If they call, it's mostly a seven, a little pair, or two big cards with a heart. Then look at the river. If it didn't help the big cards, you can ask the real question with a bet the size of the pot or so. If it did, or you think this person doesn't fold sevens, stop.",
    streets: {
      turn: {
        they: "Two in three are ace-high, king-high or worse. Most of the others have a seven, a four or a small pocket pair. Strong hands are nearly missing, because strong hands bet.",
        want: "The $19. Or a call from a small pair, with nine hearts and a river still to come.",
        choices: [
          {
            act: "bet",
            size: [0.3, 1.4],
            grade: "strong",
            say: "Two-thirds of the pot has to work four times in ten, and two in three of them haven't got a pair. They can't have much, and you can: you called from the big blind, and that's full of sevens and fours and two pairs.",
          },
          {
            act: "bet",
            size: [0, 0.3],
            grade: "fine",
            say: "It might take it. Ace-high can call this and look at another card, though, and it couldn't have called a real one.",
          },
          {
            act: "bet",
            grade: "fine",
            say: "It works, and it needs to work a lot more often than the ordinary bet did. The ace-highs were going for less.",
          },
          {
            act: "check",
            grade: "fine",
            say: "You might get a free heart. You might also get a bet from ace-jack that you can't do much about. Nine-high has one good way to win this today, and it's going first.",
          },
          {
            act: "call",
            say: "Nine hearts, one card. Fine for a small bet, thin for a big one. It would've been cheaper to be the one betting.",
          },
          {
            act: "raise",
            say: "A check-raise tells a big story, and their late bet is often just a poke. It works. It also costs a lot more than the bet you could've made first.",
          },
          {
            act: "fold",
            say: "To a big one, that's all right. Nine hearts at a bad price is still a bad price.",
          },
        ],
      },
      river: {
        they: "If they called the turn: one pair, mostly, and not the queen. But some of it was two big cards with a heart, and a king or a jack on the end just gave those a pair they'll keep. If it's gone check, check again, it's the same nothing with one more card on it.",
        want: "A seven to look at a big bet and remember it's only a seven.",
        choices: [
          {
            act: "bet",
            size: [0, 0.4],
            say: "With the flush, it gets a call. Without it, it gets the same call: a pair is happy to pay that much to see nine-high.",
          },
          {
            act: "bet",
            size: [0.4, 3],
            say: "Two-thirds to twice the pot is how you use what you know: they told you on the flop that they don't have a big hand. It's best after a quiet turn. If they called the turn and the last card is a big one, more of them have something they like. If the heart came, the same size is a fine value bet.",
          },
          {
            act: "check",
            grade: "fine",
            say: "Nine-high doesn't win this by itself, so checking is folding politely. It's right if you've seen this person call down with sevens, and too soon if you haven't.",
          },
          { act: "fold", say: "With nine-high, yes. They've finally got something to say." },
          { act: "call", say: "Only with the flush, and then you want to raise." },
          {
            act: "raise",
            say: "With the flush, yes. With nine-high it's a lot to risk on someone who's just found their nerve.",
          },
        ],
      },
    },
    whatIf: [
      {
        ask: "What if it's the rec on the button?",
        think:
          "A rec's check tells you nearly as much, because they bet good hands even faster. What changes is the river: a rec keeps the seven for a normal bet and lets it go to a huge one. Bet the turn the same, and if you go again, go bigger.",
      },
      {
        ask: "What if you have [Qc Jc] and you'd checked it to them?",
        think:
          "Bet the same amounts with a different wish. Now you'd like the seven to stay, so stick to two-thirds on the river. It's useful that it looks just like the bluff.",
      },
    ],
  },
  again: [
    { holds: { BTN: "5c 5d" }, runout: "Qs 7h 4c 2h Js" },
    {
      holds: { BTN: "Qd 9d" },
      luck: "They had a queen with a kicker they didn't trust and checked it once. It happens with a few of them. Three checks in four are the hands you thought they were, and those paid for this try before you made it.",
    },
  ],
};

const secondLook: StackSetup = {
  id: "second-look",
  title: "Check the flop, bet the turn",
  level: 1,
  tests: ["delayed-c-bet", "overcard", "population-read"],
  spot: {
    id: "stack.second-look",
    players: 5,
    hero: "HJ",
    cards: "As Qd",
    stack: 140,
    villains: {
      BB: {
        type: "unknown",
        notes:
          "New tonight. Someone's cousin. Called a flop with bottom pair earlier, then folded it to a normal turn bet.",
      },
    },
    line: {
      pre: "HJ raise 10, BB call",
      flop: { cards: "9h 8h 6c", acts: "BB check, HJ check" },
      turn: { card: "2s", acts: "BB check" },
    },
  },
  holds: { BB: "Ac 6d" },
  runout: "9h 8h 6c 2s 4d",
  coach: {
    about:
      "That flop was a good one to leave alone. It helped half of what the big blind plays and none of what you had. Then a deuce came, which helped nobody, and they checked a second time. The hand you gave up on two minutes ago has come back on sale.",
    plan: "Bet half to two-thirds of the pot now, or check it down: they're close. Betting gets the small pairs to go, and you've got six cards to improve when they don't. On a quiet river, one more bet is worth a thought against small pairs. If they show real interest, you're done.",
    streets: {
      turn: {
        they: "They've passed twice. A big hand would worry about the hearts and the straights and bet by now. So it's small pairs, draws, and a third or so that's just ace-high or worse.",
        want: "The sixes and little pairs to leave, and the draws to pay for their last card. The third with nothing you were beating anyway.",
        choices: [
          {
            act: "bet",
            size: [0, 0.8],
            grade: "strong",
            say: "Checking the flop didn't mean giving up. You waited to see if anyone wanted it. About one in three has nothing and goes. You've seen this one let a small pair go on the turn too, and that's the fold you're really after. You've still got an ace or a queen to come.",
          },
          {
            act: "bet",
            grade: "fine",
            say: "The folds come at a smaller price than this. Someone with a nine and a draw isn't leaving for either.",
          },
          {
            act: "check",
            grade: "strong",
            say: "Just as good. Ace-high is beating about a third of what's there, and the draws that miss can't pay you anyway. The cost is a free card for jack-ten, and a pair of sixes that might have left.",
          },
          {
            act: "call",
            say: "If they bet after all, it's not a hand to get stubborn with. A small one, maybe, for six cards.",
          },
          {
            act: "raise",
            grade: "leak",
            say: "They've just come to life on a board full of straights. Believe it.",
          },
          {
            act: "fold",
            grade: "strong",
            say: "You had a free look at two streets. That's a fair stopping point for ace-high.",
          },
        ],
      },
      river: {
        they: "If they called: a pair, or a draw that's either there or it isn't. If nobody's bet, small pairs and shrugs.",
        want: "With an ace or queen, a call. Without one, for the missed draws to be all there is.",
        choices: [
          {
            act: "bet",
            say: "If you've improved, yes. If you haven't, a two-thirds bet gets the sixes and the missed draws to go, and ace-high was already beating the draws. It's reasonable, once. Skip it if they called the turn without thinking.",
          },
          {
            act: "check",
            grade: "fine",
            say: "Ace-high beats all the jack-tens and hearts that didn't come in. You'll win more of these than you'd guess.",
          },
          {
            act: "fold",
            say: "With ace-high, sensible. You don't know this person, and strangers mostly bet rivers with a hand.",
          },
          {
            act: "call",
            say: "With a pair of aces or queens, yes to a normal bet. With ace-high you're guessing about a cousin.",
          },
          {
            act: "raise",
            grade: "leak",
            say: "A stranger, a river bet, one pair at best. Nothing worse is calling you.",
          },
        ],
      },
    },
    whatIf: [
      {
        ask: "What if the flop had been [Kc 7d 2h]?",
        think:
          "Then bet it at once, small. It misses them most of the time and there's nothing to draw to, so there's no reason to wait. You checked this one because half their hands loved it.",
      },
      {
        ask: "What if the turn was the [Th] instead of a deuce?",
        think:
          "Check again and let it go. Every seven just made a straight and every pair of hearts a flush. Two checks still mean something, but one card like that is allowed to change your mind.",
      },
    ],
  },
  again: [
    { holds: { BB: "Jd Th" } },
    {
      holds: { BB: "9d 7d" },
      luck: "They had a nine and a straight draw and kept checking it, which strangers do. You were betting at a hand that wasn't leaving. Bottom pair goes, and a nine with a draw doesn't, and now you know both things about the cousin.",
    },
  ],
};

const kingYouCouldHave: StackSetup = {
  id: "king-you-could-have",
  title: "The turn that's better for you than for them",
  level: 2,
  tests: ["barrel", "scare-card", "semi-bluff", "out-of-position"],
  spot: {
    id: "stack.king-you-could-have",
    players: 8,
    hero: "LJ",
    cards: "Qd Jd",
    stack: 250,
    villains: {
      BTN: {
        type: "unknown",
        notes: "Three times tonight they've called one bet and folded to the next one.",
      },
    },
    line: {
      pre: "LJ raise 10, BTN call",
      flop: { cards: "9s 5d 2h", acts: "LJ bet 12, BTN call" },
      turn: { card: "Kd", acts: "" },
    },
  },
  holds: { BTN: "9c 8c" },
  runout: "9s 5d 2h Kd 3c",
  coach: {
    about:
      "Your first bet got called by a nine, a middling pair or ace-high. Then a king fell. You raised from up front, so you have plenty of kings; they called one small bet on a nine-high board, so they mostly don't. It's also the card that gave you a flush draw. That's about as good as a turn gets for a hand with nothing.",
    plan: "Bet again, about two-thirds. Twelve cards make you a flush or a straight if they call. If the river's a blank, one more big bet is right against somebody who lets go this often. If they've shown they won't go away, you can stop there.",
    streets: {
      turn: {
        they: "Six in ten have a pair, and it's nines, eights, sevens or fives. Another fifth is ace-high. Only a few of them like that king.",
        want: "Folds from people who called with a nine, and a draw underneath in case they don't.",
        choices: [
          {
            act: "bet",
            size: [0.4, 1.1],
            grade: "strong",
            say: "You'd do this with ace-king and king-queen and they know it. Around half the time it's over. The other half, nine diamonds and three more tens keep you in the hand.",
          },
          {
            act: "bet",
            size: [0, 0.4],
            grade: "fine",
            say: "The right card to bet and not enough of a bet. A nine calls this without looking at the king. The folds are what you're buying, so pay for them.",
          },
          {
            act: "bet",
            grade: "fine",
            say: "They were going for less. Leave enough behind for the river bet to hurt, because that one does a lot of the work.",
          },
          {
            act: "check",
            grade: "fine",
            say: "A free card would be nice, but you're first to act, so it's only free if they say so. And you're passing on the best card in the deck to bet.",
          },
          {
            act: "call",
            say: "Twelve cards is about one in four. Up to half the pot or so is fine, and you'll be paid when it's the diamond.",
          },
          {
            act: "raise",
            say: "It might fold out a nine. If they've raised or bet a card that should worry them, think about which hands would do that.",
          },
          { act: "fold", say: "With twelve cards to come, only to something very big." },
        ],
      },
      river: {
        they: "If they called twice, they've got a nine they're fond of, a pocket pair, and once in a while a king or a set. Most of it still doesn't beat a king.",
        want: "For them to work out that you've got ace-king.",
        choices: [
          {
            act: "bet",
            say: "With the flush or the straight, bet big and be glad. With queen-high, two-thirds or more is the bet: it needs to work four times in ten, and one pair is what's left. Small is no good. A nine calls small.",
          },
          {
            act: "check",
            say: "Queen-high won't win. Stopping saves money when they've called fast and look settled, and costs you the pot when they're holding eights and hating it.",
          },
          {
            act: "fold",
            say: "Yes, if you missed. You've told your story and they've got a better one.",
          },
          { act: "call", say: "Only when you got there, and then think about raising." },
          {
            act: "raise",
            say: "With the straight or the flush. With queen-high, no: they've made up their mind.",
          },
        ],
      },
    },
    luck: "If nine-eight called you down, that's three bets lost with the right idea. Some nines don't let go. Over everything they get here with, the turn bet wins about half the time straight away, and the river bet more often than that.",
    whatIf: [
      {
        ask: "What if the turn was the [8d]?",
        think:
          "You've got the same flush draw, and a ten gives you a straight again. But the eight helps their nines, tens and sevens, and it isn't a card you're supposed to have. Betting's still all right for the twelve outs. You'll get fewer folds, so go smaller, or check.",
      },
      {
        ask: "What if it's the station on the button?",
        think:
          "Check, or bet small to build a pot you'll win when the diamond comes. The king means nothing to someone who's looking at a nine. All the scare in the scare card is in the person.",
      },
    ],
  },
  again: [
    { holds: { BTN: "Ac 9c" }, runout: "9s 5d 2h Kd Th" },
    { holds: { BTN: "7c 7h" }, runout: "9s 5d 2h Kd 4d" },
  ],
};

const deuceOfSpades: StackSetup = {
  id: "a-good-deuce",
  title: "A small card that did a lot",
  level: 2,
  tests: ["semi-bluff", "barrel", "backdoor", "rec"],
  spot: {
    id: "stack.a-good-deuce",
    hero: "HJ",
    cards: "As 4s",
    villains: {
      BB: {
        type: "rec",
        notes: "Called the last flop bet with a gutshot and folded to the next one with a groan.",
      },
    },
    line: {
      pre: "HJ raise 10, BB call",
      flop: { cards: "Kd 8s 5h", acts: "BB check, HJ bet 10, BB call" },
      turn: { card: "2s", acts: "BB check" },
    },
  },
  holds: { BB: "Kc Tc" },
  runout: "Kd 8s 5h 2s 3d",
  coach: {
    about:
      "Your flop bet had very little behind it. If the turn had been a jack of clubs you'd check and go home. But that deuce gave you nine spades for the biggest flush and three more threes for a straight. Nobody else noticed. You should.",
    plan: "Bet again, half to two-thirds of the pot. A third of them fold, and twelve cards make you a hand that beats a king when they don't. Hit, and bet the river big. Miss, and mostly give up: what calls twice is a pair, and it's staying.",
    streets: {
      turn: {
        they: "About one in six has a king. Eights and fives are nearly half of it. The rest is ace-high and nothing, hanging about for one more card.",
        want: "The third with nothing to go. If they stay, a spade or a three.",
        choices: [
          {
            act: "bet",
            size: [0, 1.1],
            grade: "strong",
            say: "On a jack this would be a leak: anything with a pair calls and you've got nothing. The deuce makes it a good bet, because when a king calls you still win about one time in three, counting the aces, and win a lot.",
          },
          {
            act: "bet",
            say: "They've got pairs, and pairs call this person's way. You don't need to pay extra for the same third of them.",
          },
          {
            act: "check",
            grade: "fine",
            say: "Free card, fair enough. You'll hit the same twelve cards. The pot will just be smaller when you do, and ace-high rarely wins if you don't.",
          },
          {
            act: "call",
            say: "Twelve cards is about one in four. Up to half the pot, easily, with a big payday if it comes.",
          },
          {
            act: "raise",
            say: "They don't check and then raise, or suddenly bet, without liking it. You can call and see the card for less.",
          },
          {
            act: "fold",
            say: "Not at any normal price. You've got the draw to the best flush there is.",
          },
        ],
      },
      river: {
        they: "A pair, by now. A king if they've put in two calls without complaint.",
        want: "If you made it, to be paid by that king. If you didn't, to lose no more.",
        choices: [
          {
            act: "bet",
            say: "With the straight or the flush, as big as you dare: a rec with a king doesn't see it, especially the little straight. With ace-high, you're bluffing the part of their range that already called twice.",
          },
          {
            act: "check",
            say: "Missed: good, and don't let the size of the pot talk you into anything. Made it: that's a very expensive check.",
          },
          { act: "raise", say: "With the straight or flush, all of it. Without, no." },
          { act: "call", say: "With a made hand you'd rather raise. With ace-high, no." },
          { act: "fold", say: "If you missed, yes. Drawing costs a bit, and you've paid it." },
        ],
      },
    },
    whatIf: [
      {
        ask: "What if the turn was the [Jc] instead?",
        think:
          "Check. You'd have ace-high, no draw, and a caller. A rec with an eight isn't folding because a jack turned up, and there's nothing to fall back on. The flop bet did its work or it didn't.",
      },
      {
        ask: "What if the big blind is the nit?",
        think:
          "Bet, and expect more folds. A nit calls the flop with an eight and gives it up on the turn. Then the draw is only the insurance, and against the rec it's most of the policy.",
      },
    ],
  },
  again: [
    { holds: { BB: "9h 8h" }, runout: "Kd 8s 5h 2s Jd" },
    {
      holds: { BB: "8c 8h" },
      runout: "Kd 8s 5h 2s Qc",
      luck: "Three eights, played like a small pair. You ran into the one that was hoping you'd bet. It's a rare hand on that board. Even then, ten of your twelve cards were good: the king and the five of spades would have filled them up.",
    },
  ],
};

const turnCheckRaise: StackSetup = {
  id: "turn-check-raise",
  title: "Wait a street, then raise",
  level: 3,
  tests: ["check-raise", "semi-bluff", "reg", "deep"],
  spot: {
    id: "stack.turn-check-raise",
    hero: "BB",
    cards: "Jd 9d",
    stack: 300,
    villains: {
      BTN: {
        type: "reg",
        notes:
          "Bets the turn a lot. When someone check-raised it, laid down ace-ten and showed it.",
      },
    },
    line: {
      pre: "BTN raise 9, BB call",
      flop: { cards: "Ts 8d 4c", acts: "BB check, BTN bet 10, BB call" },
      turn: { card: "2d", acts: "BB check, BTN bet 28" },
    },
  },
  holds: { BTN: "Ks Kh" },
  runout: "Ts 8d 4c 2d 3c",
  coach: {
    about:
      "On the flop you had a straight draw and just called. The deuce of diamonds put a flush draw on top, and now fifteen cards make you a very big hand. They've bet again. Calling is comfortable. But this reg bets a lot of turns they can't defend, and hardly anybody at this level check-raises one without the goods.",
    plan: "Raise to $80 to $110. Most of their range has to fold and a bit of it calls, and when it calls you win about one time in three. On the river, bet everything if you hit. If you miss, you can stop. Just calling is about as good: you've got the price, and they'll pay you when it comes.",
    streets: {
      turn: {
        they: "Getting on for half have a ten or better. The rest is smaller pairs, straight draws, ace-high and air that thought one more bet would do it.",
        want: "The other half to fold. Then, to be honest, some of the tens as well.",
        choices: [
          {
            act: "raise",
            size: [0, 1.6],
            grade: "strong",
            say: "You'd do this with a set or two pair, and those are real hands for you from the big blind. They can't call $60 more with a pair of eights and a river still to come. If they do call, you've got fifteen cards.",
          },
          {
            act: "raise",
            grade: "fine",
            say: "Fine with this much equity. The smaller raise folds nearly all the same hands, and keeps some of your stack for the times it goes wrong.",
          },
          {
            act: "call",
            grade: "strong",
            say: "$28 to win $67 with one card in three: that's a good call before you count what they'll pay on the river. You make your money when you hit. The raise makes some when you don't, and costs more when they stay.",
          },
          {
            act: "fold",
            grade: "leak",
            say: "Fifteen outs and a good price. There's no version of this where you fold.",
          },
        ],
      },
      river: {
        they: "If they called a raise: an overpair, a set, a ten with a very good kicker. If you only called, it's still everything they'd bet twice, some of it air.",
        want: "The straight or the flush, and all $300 in the middle.",
        choices: [
          {
            act: "bet",
            say: "If you hit, bet the lot. If you missed and they called a raise, you'd be bluffing people who've already made up their minds. After just calling the turn, a big bet can still get a ten to go.",
          },
          {
            act: "check",
            say: "Missed, after they've called a raise: right. You had a good price on both parts of that bet and neither came in. If you hit, don't count on them to bet it for you.",
          },
          { act: "fold", say: "With jack-high, that's all there is to do." },
          { act: "call", say: "Only with a made hand, and usually then you raise." },
          {
            act: "raise",
            say: "With the straight or the flush, all in. With jack-high you're picking the worst street for it.",
          },
        ],
      },
    },
    whatIf: [
      {
        ask: "What if it's the station betting $28?",
        think:
          "Call. A station's second bet is a real hand, and they don't fold those. All the profit in the raise was in the folding. The fifteen cards are still there, and they'll pay you every penny on the river.",
      },
      {
        ask: "What if you have [Jd Tc], a pair and no draw?",
        think:
          "Call, and see what they do. A raise would fold everything you beat and keep everything you don't. The hand with nothing is a better raise than the hand with something, and that takes a while to feel normal.",
      },
    ],
  },
  again: [
    { holds: { BTN: "4h 4d" }, runout: "Ts 8d 4c 2d 5d" },
    {
      holds: { BTN: "8h 8c" },
      luck: "A set of eights, and nobody folds that. They bet it exactly like the ace-highs, which is why it's hard to see coming. It's about one hand in thirty of what bets there, and a bigger share of what calls a raise. You'd still have hit about three times in ten.",
    },
  ],
};

const aceOfHearts: StackSetup = {
  id: "ace-of-hearts",
  title: "You have the card they're afraid of",
  level: 3,
  tests: ["blocker", "bluff", "reg", "elastic"],
  spot: {
    id: "stack.ace-of-hearts",
    hero: "CO",
    cards: "Ah Qc",
    villains: {
      BB: {
        type: "reg",
        tendencies: ["overfolds-to-big-bets"],
        notes:
          "Tanked for a minute over a pot-sized river bet tonight, then folded top pair and asked to see.",
      },
    },
    line: {
      pre: "CO raise 9, BB call",
      flop: { cards: "Jh 8h 3s", acts: "BB check, CO bet 12, BB call" },
      turn: { card: "5c", acts: "BB check" },
    },
  },
  holds: { BB: "Jd Tc" },
  runout: "Jh 8h 3s 5c 2h",
  coach: {
    about:
      "You've got ace-high and no draw to speak of, but one of your two cards is the [Ah]. Two hearts are out there. If a third one comes, you're the only person at the table who knows nobody has the best flush. That's worth planning around before it happens.",
    plan: "Bet the turn big, close to the pot, or check and keep ace-high cheap. Big works if this reg gives up single pairs to it, and you've seen one go. If they call and a heart comes, you can bet the pot again: you can have the flush, and they can't have the best one. First ask what's left, though. Somebody who paid a full pot on the turn has already thrown away the hands you were hoping to fold.",
    streets: {
      turn: {
        they: "A jack about three times in ten, another three in ten with an eight or a smaller pair, and one in five on a draw. Two pair or better is rare.",
        want: "The smaller pairs to go now, and the jacks to start worrying about the next bet.",
        choices: [
          {
            act: "bet",
            size: [0, 0.6],
            grade: "fine",
            say: "It gets called by any pair and any heart. That isn't useless, they'll be there on the river, but you've seen what this person folds to and it isn't this.",
          },
          {
            act: "bet",
            size: [0.6, 1.4],
            grade: "strong",
            say: "At the full pot it has to work a bit under half the time, with six cards to help when it doesn't. The missed high cards go, the eights and small pairs mostly go, and you've seen this one let a jack go too. That adds up, just about.",
          },
          {
            act: "bet",
            grade: "fine",
            say: "Everything that folds to this was folding to the pot. What's left is a set and a big heart draw, and you've paid extra to meet them.",
          },
          {
            act: "check",
            grade: "strong",
            say: "Just as good. You're beating the draws, there are six cards to improve, and it costs nothing. One big fold isn't much evidence, and against someone who calls every size this is the only play.",
          },
          {
            act: "fold",
            say: "To a real raise or a real bet, yes. Regs mostly mean it, and you have ace-high.",
          },
          {
            act: "call",
            say: "You've got six cards that might be good and no draw. It'd have to be cheap.",
          },
          {
            act: "raise",
            grade: "leak",
            say: "They've shown strength first. Your ace of hearts doesn't stop them having a set.",
          },
        ],
      },
      river: {
        they: "Jacks and eights, mostly. Some small flushes when the heart comes. What they can't have is the ace-high flush, because that ace is in your hand.",
        want: "One pair to think for a minute, and then ask to see.",
        choices: [
          {
            act: "bet",
            size: [0, 0.5],
            grade: "leak",
            say: "A jack calls this and shrugs. If you're going to tell them you have the flush, charge what a flush charges.",
          },
          {
            act: "bet",
            say: "With a third heart out, this is your bluff: pot-sized or all in, or not at all. They know you'd bet the big flush this way, and they've folded top pair to it before. It's best when the turn was cheap. If they paid a full pot on the turn, the weak pairs are gone, and if even four in ten of what's left isn't folding, it's close to break-even.",
          },
          {
            act: "check",
            grade: "fine",
            say: "Fine, and right if they paid a full pot on the turn. Ace-high beats the draws that missed. It doesn't beat a jack, and jacks are most of what's here.",
          },
          {
            act: "fold",
            say: "They bet into three hearts, and you've got the ace but not the flush. Yes.",
          },
          {
            act: "call",
            grade: "leak",
            say: "Holding the ace of hearts makes it a bit less likely that they've got a flush. It doesn't give you a pair.",
          },
          {
            act: "raise",
            say: "You can represent it, and now and then it'll even work. Against a bet that already beat ace-high, it's expensive theatre.",
          },
        ],
      },
    },
    whatIf: [
      {
        ask: "What if you have [Ac Qd], with no heart?",
        think:
          "On a heart, the same bets are worse. Now they can have the big flush, and more of the hands that call you are flushes. On a blank it's the other way round: the [Ah] in your hand was one of the missed draws you'd have liked them to fold. The card helps the story only when the story comes true.",
      },
      {
        ask: "What if it's a rec who calls big bets with top pair?",
        think:
          "Check the turn, or the river at the latest. The ace of hearts tells you what they can't have. It doesn't make them fold a jack, and this one doesn't.",
      },
    ],
  },
  again: [
    { holds: { BB: "Qd Js" } },
    {
      holds: { BB: "Th 9h" },
      luck: "They had two hearts and the flush got there. Holding the ace means there are fewer of those, and there's never none. Most of what gets to that river is one pair, and this person folds it.",
    },
  ],
};

const wetTurnWhale: StackSetup = {
  id: "wet-turn-whale",
  title: "The card you don't fire at",
  level: 2,
  tests: ["wet", "whale", "stab"],
  spot: {
    id: "stack.wet-turn-whale",
    hero: "HJ",
    cards: "Kd Qs",
    villains: {
      BB: {
        type: "whale",
        notes:
          'Third buy-in. Called a $60 turn bet with king-high last hand "because it might have been good".',
      },
    },
    line: {
      pre: "HJ raise 10, BB call",
      flop: { cards: "Th 7h 4c", acts: "BB check, HJ bet 12, BB call" },
      turn: { card: "8h", acts: "BB check" },
    },
  },
  holds: { BB: "7c 5c" },
  runout: "Th 7h 4c 8h 2d",
  coach: {
    about:
      "You bet the flop, they called, and the turn is the eight of hearts. Every flush draw got there, every jack-nine and six-five got there, and everyone with a seven picked up company. You still have king-high. The pot's $45 and it's calling your name.",
    plan: "Check. You've got six overcards that may or may not be good, and a person who doesn't fold. If they check again on a harmless river, turn it over: the hands that would fold are mostly ones king-high beats. If you pair up, a small bet is worth making. A big bluff on either street is just generosity.",
    streets: {
      turn: {
        they: "About one in eight has a flush or a straight already. Three in five have some pair. The rest are drawing to something, or believe they are.",
        want: "To see the river without paying for the privilege.",
        choices: [
          {
            act: "check",
            grade: "strong",
            say: "There are cards that make your story better and cards that finish theirs. This was one of theirs. Checking costs you nothing but a bit of pride.",
          },
          {
            act: "bet",
            size: [0, 0.4],
            grade: "fine",
            say: "A small one doesn't lose much. It mostly gets called, though, and then you're on the river with king-high and a bigger pot to be sad about.",
          },
          {
            act: "bet",
            size: [0.4, 0.8],
            grade: "fine",
            say: "Three in four call. Your six overcards make up for some of that, so it isn't awful. But the folds you're paying for mostly aren't there.",
          },
          {
            act: "bet",
            grade: "leak",
            say: "You'd be asking somebody who called $60 with king-high to be frightened by a board. They haven't looked at the board.",
          },
          {
            act: "fold",
            grade: "strong",
            say: "They've got a pair, a straight or a flush, and you've got none of those. Easy.",
          },
          {
            act: "call",
            grade: "leak",
            say: "Even when a king comes it can be the wrong king. Four hearts and you've got none of them.",
          },
          {
            act: "raise",
            grade: "leak",
            say: "This is how the third buy-in ends up in front of them instead of you.",
          },
        ],
      },
      river: {
        they: "If they've checked again: small pairs, ace-high, and missed things. The straights and flushes would mostly have got excited.",
        want: "A cheap showdown, or a small bet if you've paired.",
        choices: [
          {
            act: "bet",
            size: [0, 0.4],
            say: "If you've paired up, it's a value bet that a seven pays. With king-high, $15 into $45 looks cheap, and it does get folds. They come from queen-high and missed draws you were beating. The sevens and fours you'd like to move aren't moving.",
          },
          {
            act: "bet",
            say: "With king-high it's the same trouble at a higher price: what folds here is the nothing, and you were beating the nothing. With a pair, small gets paid more often.",
          },
          {
            act: "check",
            grade: "strong",
            say: "Good. King-high beats all the nothing that was going to fold, and it doesn't pay the sevens to stay. When it loses you've lost $22 and kept the rest. If you've paired, you left a small bet behind, no more.",
          },
          {
            act: "fold",

            say: "With king-high, on this board: yes. With a pair of kings or queens it depends on the price, and on who's betting. This one does have a go sometimes.",
          },
          {
            act: "call",
            say: "With a pair, a small bet's worth a look, because they do have a go sometimes. With king-high, no.",
          },
          {
            act: "raise",
            grade: "leak",
            say: "They bet a board with straights and flushes on it. Whatever they've got, they like it.",
          },
        ],
      },
    },
    luck: "A pair of sevens, and this person usually takes one of those to the end. If you checked it down you lost $22. Some nights a big bet does move it, and that's the night you'll remember. Against everything they can have, the quiet road pays better.",
    whatIf: [
      {
        ask: "What if the turn is the [Ac]?",
        think:
          "Better card, same person. You can say you have the ace, and in a tighter game you'd bet it. A whale with a seven doesn't care what you say. Against the nit, bet. Here, check anyway.",
      },
      {
        ask: "What if you have [Tc Td], a set?",
        think:
          "Bet, big, even on that card. They call with all the same pairs, and if they do have the flush you've got ten cards to make a full house or better. The ugly card is a reason to charge, and it's a reason to stop only when you have nothing.",
      },
    ],
  },
  again: [
    { holds: { BB: "Ac 6d" }, runout: "Th 7h 4c 8h 3s" },
    { holds: { BB: "4d 3d" }, runout: "Th 7h 4c 8h Kc" },
  ],
};

const stopThenGo: StackSetup = {
  id: "stop-then-go",
  title: "Not this card, maybe the next one",
  level: 3,
  tests: ["pot-control", "delayed-c-bet", "reg", "monotone"],
  spot: {
    id: "stack.stop-then-go",
    hero: "BTN",
    cards: "Ac Qd",
    villains: {
      BB: {
        type: "reg",
        notes: "Check-raised the last two turns that put a third suited card out there.",
      },
    },
    line: {
      pre: "BTN raise 9, BB call",
      flop: { cards: "Th 6s 5s", acts: "BB check, BTN bet 10, BB call" },
      turn: { card: "7s", acts: "BB check" },
    },
  },
  holds: { BB: "8c 7c" },
  runout: "Th 6s 5s 7s 2d",
  coach: {
    about:
      "You took one bet at the flop and got called. Now the seven of spades: three spades, and three cards in a row. That's a wonderful card for somebody who called from the big blind and a rotten one for ace-queen. It's still possible to win this pot. Just not on this street.",
    plan: "Check the turn. If they check the river as well, a two-thirds bet is worth a try: they usually have one small pair, and it's an ugly board to call with one. Checking it down is all right too. If they bet at you, fold without regret. If you hit an ace or a queen, you've got something to show down.",
    streets: {
      turn: {
        they: "Flushes, straights and two pairs are about one in seven. A ten is another third. The rest is sixes, fives and sevens with a draw attached, and those don't fold to one more bet.",
        want: "To find out whether they've got it, without paying.",
        choices: [
          {
            act: "check",
            grade: "strong",
            say: "If they have it, you've saved a bet and dodged a check-raise. If they don't, they've got to say so on the river, and then you can bet with a much better idea.",
          },
          {
            act: "bet",
            size: [0, 1.1],
            grade: "fine",
            say: "It isn't terrible: about four in ten fold. But everything that stays has you beaten, one in ten raises, and ace-queen with no spade has very little to fall back on.",
          },
          {
            act: "bet",
            say: "The bigger you go, the better the hand that calls. On this board it can be the best one.",
          },
          {
            act: "fold",
            grade: "strong",
            say: "Ace-high, no spade, and a reg putting money in on their favourite card. Next.",
          },
          {
            act: "call",
            say: "Six cards to a pair, and two of those are spades that help someone else. It'd need to be very cheap.",
          },
          {
            act: "raise",
            grade: "leak",
            say: "A big bluff on the one turn where they can really have it.",
          },
        ],
      },
      river: {
        they: "After two more checks: one pair, mostly, and not one they're proud of. Don't lean on the turn check, because that's what this one does before a check-raise. The river check is the one that means something: a flush would want some money by now.",
        want: "That one pair to look at three spades and a straight and be glad to leave.",
        choices: [
          {
            act: "bet",
            say: "If the turn went check, check, this is the time: about two-thirds, so it has to work four times in ten. Your ace already beats the missed draws, so it's the sixes, fives and sevens you need gone, and maybe a nervous ten. Three spades and a straight out there help. If you bet the turn and they called, it's a lot less good.",
          },
          {
            act: "check",
            grade: "fine",
            say: "Fine. Ace-high loses to any pair, and they usually have one, so this wins maybe one time in four. If you've paired, checking is good: not much worse calls.",
          },
          {
            act: "fold",
            say: "They bet the river, you've got ace-high. Yes. With a pair, it's worth a think at a good price.",
          },
          {
            act: "call",
            say: "With an ace or a queen, a small-to-middling bet, yes: regs do have a go after two checks. With ace-high, only if it's tiny.",
          },
          {
            act: "raise",
            grade: "leak",
            say: "They've got a flush on this board often enough. You can't get far enough away from that.",
          },
        ],
      },
    },
    whatIf: [
      {
        ask: "What if you have [As Qd], with the big spade?",
        think:
          "Now both are good. Betting has nine spades behind it when you're called, and they can't have the best flush. But this one check-raises exactly this card, and having to fold that draw to a big raise would be a shame. Bet if you'd call the raise. Otherwise take the free card.",
      },
      {
        ask: "What if the turn is the [Kd]?",
        think:
          "Bet it. A king is your card: you raised, they called, and tens and sixes don't like it. This hand is about which turns belong to whom, and that one's yours.",
      },
    ],
  },
  again: [
    { holds: { BB: "Kh Tc" } },
    {
      holds: { BB: "Qs 9s" },
      luck: "They had the flush. If you checked the turn, it cost you the least it could, because you left them nobody to raise. If you stabbed at the river and got called, that happens about one time in four. Checking first still saved you the expensive version.",
    },
  ],
};

export const PRESSURE_TURN: readonly StackSetup[] = [
  checkedBehind,
  secondLook,
  kingYouCouldHave,
  deuceOfSpades,
  turnCheckRaise,
  aceOfHearts,
  wetTurnWhale,
  stopThenGo,
];

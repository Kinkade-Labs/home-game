/** Pressure and patience, from the flop: who wants this pot, and is it you? */
import type { StackSetup } from "../types";

const nobodysPot: StackSetup = {
  id: "nobodys-pot",
  title: "Seven dollars nobody wants",
  level: 1,
  tests: ["stab", "in-position", "rec"],
  spot: {
    id: "stack.nobodys-pot",
    hero: "CO",
    cards: "Jc 9c",
    stack: 160,
    villains: {
      UTG: {
        type: "rec",
        notes:
          "Bets as soon as they've got something. Checked this flop and picked up their drink.",
      },
      BB: { type: "nit" },
    },
    line: {
      pre: "UTG call, CO call, BB check",
      flop: { cards: "Kd 6s 2h", acts: "BB check, UTG check" },
    },
  },
  holds: { UTG: "7h 6h", BB: "9h 4d" },
  runout: "Kd 6s 2h 4c Js",
  coach: {
    about:
      "A limped pot, a flop that helped nobody, and two checks. You've got jack-high and you're last to act. Someone is going to win this $7, and at the moment it's whoever asks.",
    plan: "Bet about half the pot and see who objects. If they both fold, good, that's lunch. If somebody calls, they have something, so you check from there unless you pair up.",
    streets: {
      flop: {
        they: "The one who limped bets their kings, and they didn't. The big blind has two random cards and a nit's attitude. Well over half of what's left has no pair at all.",
        want: "Both of them to say no. They've already said it once.",
        choices: [
          {
            act: "bet",
            size: [0, 1],
            grade: "strong",
            say: "$4 into $7 has to work a bit more than one time in three, and two people have just told you they don't care. Jack-high was never going to win it by being quiet.",
          },
          {
            act: "bet",
            say: "It's a $7 pot. Bet twice the pot and the only person who calls is the one who was hiding a king.",
          },
          {
            act: "check",
            grade: "fine",
            say: "You lose nothing. But jack-high doesn't win at the end very often, and small pots that nobody wants come up more than big ones.",
          },
          {
            act: "fold",
            grade: "strong",
            say: "Somebody wanted it after all. Fine, it was never yours.",
          },
          {
            act: "call",
            grade: "leak",
            say: "You have jack-high. Your plan was to win it with a bet, and that's gone.",
          },
          {
            act: "raise",
            grade: "leak",
            say: "Now you're spending real money to win a pot that wouldn't buy a sandwich.",
          },
        ],
      },
      turn: {
        they: "If one of them called, it's a six, a little pocket pair, or ace-high being nosy. If nobody bet the flop, you still know what you knew.",
        want: "A free card if you've been called. The pot if you haven't tried yet.",
        choices: [
          {
            act: "check",
            say: "After a call, just right. Rec, pair of sixes, second bet: they call again, and you knew that. After a quiet flop, it's a second chance you're not taking.",
          },
          {
            act: "bet",
            say: "First bet: good, and nobody will argue. Second bet: a pair of sixes called you once and hasn't got any worse.",
          },
          {
            act: "fold",
            grade: "strong",
            say: "Quite right. Jack-high, small pot, someone's interested.",
          },
          {
            act: "call",
            grade: "leak",
            say: "There's no draw here. You'd be paying to look at jack-high again.",
          },
          {
            act: "raise",
            grade: "leak",
            say: "It isn't that sort of pot, and they've shown some interest. Let go.",
          },
        ],
      },
      river: {
        they: "A small pair, still in there, still not raising.",
        want: "If you paired your jack or nine, one small payment. If not, the next hand.",
        choices: [
          {
            act: "bet",
            say: "With a pair of jacks, half the pot: a six looks you up because the pot's small and they're curious. With jack-high, a caller calls.",
          },
          {
            act: "check",
            say: "With nothing, yes. With a jack, you win what's there and miss a little more.",
          },
          { act: "call", say: "If you've paired, a small bet is worth a look. Otherwise no." },
          {
            act: "raise",
            grade: "leak",
            say: "One pair doesn't raise a river bet here. Nothing worse pays.",
          },
          {
            act: "fold",
            say: "With jack-high, without a thought. With a pair of jacks, only to something big.",
          },
        ],
      },
    },
    whatIf: [
      {
        ask: "What if four people had limped in?",
        think:
          "Then somebody's got a king or a six more often than not, and your $4 has to get past all of them. Check, and wait for a card. One bluff through two people is a nice idea. Through four it's a raffle.",
      },
      {
        ask: "What if the flop was [Jd 6s 2h]?",
        think:
          "Same bet, a bit bigger, for the opposite reason. Now you'd like the sixes to call. From across the table the two bets look the same, which does neither of them any harm.",
      },
    ],
  },
  again: [
    { holds: { UTG: "Th 9s", BB: "8d 3c" } },
    {
      holds: { UTG: "Ah 6h", BB: "Tc 5d" },
      runout: "Kd 6s 2h 4c Qs",
      luck: "They had a six and it wasn't going anywhere. About four times in ten somebody has a reason to call. You tried it for $4, stopped, and lost $6 in all, which is what this is supposed to cost when it doesn't work.",
    },
  ],
};

const theQuitter: StackSetup = {
  id: "the-quitter",
  title: "They only bet once",
  level: 2,
  tests: ["float", "reg", "gutshot"],
  spot: {
    id: "stack.the-quitter",
    hero: "CO",
    cards: "Ts 9s",
    villains: {
      HJ: {
        type: "reg",
        tendencies: ["gives-up-turns"],
        notes: "Has bet the flop and then checked the turn four times tonight. Folded all four.",
      },
    },
    line: { pre: "HJ raise 9, CO call", flop: { cards: "Qd 8h 3c", acts: "HJ bet 10" } },
  },
  holds: { HJ: "Ac 5c" },
  runout: "Qd 8h 3c 2d Kh",
  coach: {
    about:
      "You've got ten-high and a gutshot, and somebody's bet $10 at you. On cards alone it's a fold. But you know something about this person: they bet every flop and then run out of things to say.",
    plan: "Call, and watch the turn. If they check, bet about two-thirds of the pot. They've told you four times what they do next. If they bet again, that's a real hand: fold, unless the jack came.",
    streets: {
      flop: {
        they: "They bet nearly everything here. A queen one time in three, some middling pairs, and about four in ten that's ace-high or worse.",
        want: "To be there on the turn when they check.",
        choices: [
          {
            act: "call",
            grade: "strong",
            say: "$10 buys you four jacks, position, and a look at whether they keep going. It's called a {float}. It's a bad habit in general and a good one against this person.",
          },
          {
            act: "raise",
            size: [0, 0.8],
            grade: "strong",
            say: "This works too: a lot of that range can't stand a raise. Calling does the same job for less, because they're about to give up by themselves.",
          },
          {
            act: "raise",
            grade: "fine",
            say: "They'd have folded the same hands to a smaller one. When they do have the queen you've made it expensive to find out.",
          },
          {
            act: "fold",
            grade: "fine",
            say: "Against somebody who fires twice, this is the right answer and it's easy. You've been handed a reason to stay this time.",
          },
        ],
      },
      turn: {
        they: "If they've checked, the queens have mostly gone, because those they'd bet. What's left is ace-high and small pairs. If they bet again, it's a queen or better.",
        want: "To hear a check, and then to do something about it.",
        choices: [
          {
            act: "bet",
            size: [0.4, 1.1],
            grade: "strong",
            say: "This is what the $10 was for. Two-thirds of the pot needs to work four times in ten, and against that check it's closer to six. You've still got four jacks if it doesn't.",
          },
          {
            act: "bet",
            size: [0, 0.4],
            grade: "fine",
            say: "Right moment, wrong number. Ace-high and tens can peel one more for this. Make it a bet they have to think about.",
          },
          {
            act: "bet",
            grade: "fine",
            say: "They were folding for two-thirds of the pot. Risking this much has to work far more often, and the hands that stay don't care how much it was.",
          },
          {
            act: "check",
            grade: "leak",
            say: "You paid for this check. Ten-high loses at the end, ace-high is happy to get there for free, and the one moment they fold is now.",
          },
          {
            act: "fold",
            facing: "bet",
            grade: "strong",
            say: "Good. They don't fire twice without a hand, and the thing you were waiting for didn't happen. $10 well spent anyway.",
          },
          {
            act: "fold",
            facing: "raise",
            grade: "strong",
            say: "They checked a real one for once. Nothing to do about it.",
          },
          {
            act: "call",
            say: "You've got one card to come and four that help. Unless it's tiny, you're paying for a habit they've just broken.",
          },
          {
            act: "raise",
            grade: "leak",
            say: "The read was that they quit. They didn't. Don't bluff the hand that proves you wrong.",
          },
        ],
      },
      river: {
        they: "If they called your turn bet, it's a pair that got stubborn, or a queen that took it slow. If it's been quiet since the flop, they still don't want it.",
        want: "The jack, or a clean ending.",
        choices: [
          {
            act: "bet",
            say: "If the turn went check, check, yes, it's still lying there. If they called the turn, a big one on a scary card can move a pair of tens. A small one can't, so do it properly or not at all.",
          },
          {
            act: "check",
            say: "Fair after they've called the turn. You had one good moment in this hand and you used it. If nobody's bet since the flop, you're leaving it for them.",
          },
          {
            act: "fold",
            say: "Ten-high. Of course. If you made the straight, put it back down and look again.",
          },
          { act: "call", say: "Only with the jack, and then raise." },
          {
            act: "raise",
            say: "With the straight, happily. With ten-high, against someone who's just bet a river, no.",
          },
        ],
      },
    },
    whatIf: [
      {
        ask: "What if you'd seen them fire all three streets?",
        think:
          "Fold the flop. Your call needed the check on the turn, and now it isn't coming. A gutshot by itself is about one in twelve for each card, and $10 into $31 doesn't pay for that.",
      },
      {
        ask: "What if you have [Qs Js] here?",
        think:
          "Just call as well, and keep calling. When they check the turn, a smaller bet gets a look from ace-high and pocket pairs. You'd like this person to stay, and they need encouragement.",
      },
    ],
  },
  again: [
    { holds: { HJ: "Td Th" }, runout: "Qd 8h 3c 2d As" },
    {
      holds: { HJ: "Ad Qc" },
      luck: "They had ace-queen the whole time and just didn't feel like betting it. The habit's real, but it's a habit, and good hands get checked now and then too. Nearly two times in three, that turn bet just takes the pot.",
    },
  ],
};

const smallLeadRaise: StackSetup = {
  id: "small-lead-raise",
  title: "Seven dollars that says please don't",
  level: 1,
  tests: ["semi-bluff", "donk-bet", "rec"],
  spot: {
    id: "stack.small-lead-raise",
    hero: "BTN",
    cards: "Ac Jc",
    stack: 150,
    villains: {
      BB: {
        type: "rec",
        notes:
          'Bet $5 into a $30 pot earlier with bottom pair, and said it was "to see where I\'m at".',
      },
    },
    line: { pre: "BTN raise 10, BB call", flop: { cards: "9c 5d 2c", acts: "BB bet 7" } },
  },
  holds: { BB: "9h 8h" },
  runout: "9c 5d 2c 7c Kh",
  coach: {
    about:
      "They checked nothing to you: they bet $7 into $21 before you could speak. When this person has a big hand the bet is big. A small one is a small pair, a hopeful draw, or a wish for a cheap turn. You've got the nut flush draw and two overcards, so don't sell it to them.",
    plan: "Raise to $30 to $45. A lot of it folds. What calls is a pair, and against most of those you're nearly even money. If the club comes, bet it big. If nothing comes, you can take the free card.",
    streets: {
      flop: {
        they: "All sorts: nines with bad kickers, fives, little draws, and nearly four in ten with nothing whatsoever. The two pairs and sets would usually have shouted.",
        want: "Folds now, or a big pot with a hand that has two cards to come.",
        choices: [
          {
            act: "raise",
            size: [0, 1.3],
            grade: "strong",
            say: "Half of it goes away, and you had nothing but ace-high. The other half has one pair, and you've got nine clubs, plus aces and jacks. There isn't a bad outcome in there.",
          },
          {
            act: "raise",
            say: "Too much for the job. You wanted fives and air to fold, and they'd have gone for less. Now you're only in there with the good ones.",
          },
          {
            act: "call",
            grade: "fine",
            say: "$7 into $28 is a lovely price and nobody's angry. But you've let a hand that's scared see another card for the amount it chose.",
          },
          {
            act: "fold",
            grade: "leak",
            say: "The best draw on the table, at four to one. This is the hand to be annoying with.",
          },
        ],
      },
      turn: {
        they: "If they called a raise, it's a nine or a pocket pair and they've decided to believe in it. If you only called, it's still a bit of everything.",
        want: "The club. If it's here, the rest of their money.",
        choices: [
          {
            act: "bet",
            say: "With the flush, bet two-thirds or more: a pair of nines isn't going to do the sum. Without it, a second bet is all right when they look unhappy, and you've still got about one chance in five.",
          },
          {
            act: "check",
            say: "Without the club, a good moment to take a free card, which your raise earned you. With it, no: they've got a pair and you want them to pay for it.",
          },
          {
            act: "call",
            say: "With only the draw, call up to about half the pot. With the flush, raising makes more, because they call.",
          },
          {
            act: "raise",
            say: "With the flush, yes. They're betting into the best hand you can have. With just the draw, it's the river they'd be paying you on, so calling is plenty.",
          },
          {
            act: "fold",
            say: "Only on a blank, for close to the size of the pot. Otherwise you've too many good cards to come.",
          },
        ],
      },
      river: {
        they: "One pair that's come this far. It isn't leaving over a last bet unless it's a big one.",
        want: "With a flush, a big number. With ace-high, some honesty.",
        choices: [
          {
            act: "bet",
            say: "With the flush, all of it or close. Without, a big one can fold a five or an eight, but a nine that's called twice is staying.",
          },
          {
            act: "check",
            say: "With ace-high, right most of the time. With the flush, ouch.",
          },
          {
            act: "raise",
            say: "With the flush, make it hurt. With nothing, no: they're the one who bet.",
          },
          {
            act: "call",
            say: "With a pair of aces or jacks, fine for a normal bet. With the flush, raise.",
          },
          {
            act: "fold",
            say: "With ace-high, fine. The draw missed, and that's two times in three.",
          },
        ],
      },
    },
    whatIf: [
      {
        ask: "What if they bet $20 instead of $7?",
        think:
          "Then just call. From this person a big bet is a hand they're proud of, so the folds you were raising for aren't there. The draw's still good, the price is still fine, and they'll pay you when it comes in.",
      },
      {
        ask: "What if you have [Kh Qd], no clubs at all?",
        think:
          "The raise still gets the same folds, which is half of what made it good. But when they call you've got six cards instead of fifteen. It's a try, not a hand. Call the $7 and see, or raise once and be ready to drop it.",
      },
    ],
  },
  again: [
    { holds: { BB: "6s 5s" }, runout: "9c 5d 2c Kc Kh" },
    {
      runout: "9c 5d 2c Ks 4h",
      luck: "No club, and they had one of the nines. You were close to even money when it went in on the flop, plus all the times this bet folds. The missed ones look worse than they were.",
    },
  ],
};

const fifteenOuts: StackSetup = {
  id: "fifteen-outs",
  title: "The draw that's the favourite",
  level: 2,
  tests: ["check-raise", "combo-draw", "fold-equity", "deep"],
  spot: {
    id: "stack.fifteen-outs",
    hero: "BB",
    cards: "7h 6h",
    stack: 300,
    villains: {
      CO: {
        type: "reg",
        notes: "Bets this flop size with everything, then has a long think when somebody raises.",
      },
    },
    line: { pre: "CO raise 9, BB call", flop: { cards: "8h 5c 2h", acts: "BB check, CO bet 10" } },
  },
  holds: { CO: "Tc Ts" },
  runout: "8h 5c 2h Js Qd",
  coach: {
    about:
      "Seven-high, and it's the best hand you've had all night. Nine hearts, plus the fours and nines that aren't hearts: fifteen cards. Against a pair of tens you're a small favourite with two cards to come. So the question isn't whether to continue. It's who should be nervous.",
    plan: "Check-raise to $35 to $55. Most of what bet that flop is overcards, and they go. If you're called, bet again on cards that help you or scare them. It's fine to slow down when nothing comes, but don't check twice and call it a plan.",
    streets: {
      flop: {
        they: "They'd bet this board with anything, and about six in ten of that is two big cards and no pair. One in four has a proper hand: an overpair, a good eight, a set now and then.",
        want: "Ace-king to fold now. It's ahead of you until something happens.",
        choices: [
          {
            act: "raise",
            size: [0, 1.4],
            grade: "strong",
            say: "Ace-king folds the best hand. Tens call and they're not even ahead, not over two cards. You don't get many raises where both of those are good news.",
          },
          {
            act: "raise",
            say: "Same idea with more in it. You don't need to risk this much to fold ace-queen, and it sends away some eights you'd have been glad to draw against.",
          },
          {
            act: "call",
            grade: "fine",
            say: "You'll hit about one time in three on the next card, and calling's cheap. But you have to get there. The raise wins when you get there and also when you don't.",
          },
          {
            act: "fold",
            grade: "leak",
            say: "Seven-high looks like a fold until you count the cards. Count the cards.",
          },
        ],
      },
      turn: {
        they: "If they called a raise, that's overpairs, sets, good eights and some draws of their own. If you just called, it's still mostly big cards.",
        want: "One of your fifteen, or a second bet that a pair of tens can't enjoy.",
        choices: [
          {
            act: "bet",
            grade: "strong",
            say: "If you raised the flop, this is the other half of the story, and with a third of the deck still helping you it's a bet you don't mind getting called. If you only called, betting now is a fair way to take the lead back.",
          },
          {
            act: "check",
            grade: "fine",
            say: "It keeps the pot sane if you think they're staying. The cost is that a reg with ace-queen or tens gets to decide the size of the next bet.",
          },
          {
            act: "call",
            say: "You've got about one in three to hit. Anything up to the size of the pot is close to fair, and hearts will get paid.",
          },
          {
            act: "raise",
            say: "Strong if there's enough behind to make them think. If they've already put half their stack in, they've done their thinking.",
          },
          {
            act: "fold",
            say: "Not with fifteen cards to come, unless it's for a huge amount. This is still a big hand that hasn't been made yet.",
          },
        ],
      },
      river: {
        they: "If they called two bets: an overpair, a set, or something with a jack or queen they like. If it's been small, a medium pair they'd rather not think about.",
        want: "If you hit, the rest of it. If you didn't, one more question to ask yourself: what folds?",
        choices: [
          {
            act: "bet",
            say: "With the straight or flush, all of it. With seven-high, a big one is a real play here: two high cards came, and tens and nines like neither. A small one gets called by anything that beats you, which is everything.",
          },
          {
            act: "check",
            say: "You can't win a showdown with seven-high. Sometimes giving up is right anyway, when they've called twice without a flicker. If you made your hand, bet it, because they may not.",
          },
          {
            act: "fold",
            say: "If you missed, there's nothing to call with. If you hit, you're reading the board wrong.",
          },
          {
            act: "call",
            say: "With a small flush facing a big raise, fine. With seven-high there isn't a bluff bad enough.",
          },
          { act: "raise", say: "With a made hand, yes. Without one, you're a street late." },
        ],
      },
    },
    whatIf: [
      {
        ask: "What if it's a station who bet the $10?",
        think:
          "Call. The raise earns its money from ace-king folding, and a station with ace-king wants to see what happens. You still have fifteen cards and somebody who pays when they land, so get there cheaply and then charge.",
      },
      {
        ask: "What if you both started with $90?",
        think:
          "Check-raise all in. There's $81 left, they have to decide right now, and you get to see both cards for your money when they call. Short stacks are the best friends a big draw has.",
      },
    ],
  },
  again: [
    { holds: { CO: "Ac Kd" } },
    {
      holds: { CO: "Ac Ah" },
      luck: "Aces, and they weren't folding aces to anybody. You were even money against them on the flop, and most of the time what bet there is ace-king and leaves. It lost today. Raise it again tomorrow.",
    },
  ],
};

const nitSlowsDown: StackSetup = {
  id: "nit-slows-down",
  title: "What a nit's check is worth",
  level: 2,
  tests: ["capped", "nit", "float", "backdoor"],
  spot: {
    id: "stack.nit-slows-down",
    hero: "HJ",
    cards: "Qd Jd",
    villains: {
      UTG: {
        type: "nit",
        notes:
          "Keeps betting when they're happy. Twice tonight they've bet, checked the turn, and folded to one bet.",
      },
    },
    line: { pre: "UTG raise 10, HJ call", flop: { cards: "Ks 9d 3c", acts: "UTG bet 12" } },
  },
  holds: { UTG: "Th Tc" },
  runout: "Ks 9d 3c 6h 2s",
  coach: {
    about:
      "The nit raised, you called with queen-jack suited, and they've bet at a king. That could be ace-king. It could also be tens being brave, because a nit bets this flop with both. You don't have to know yet. You've got position, and they'll tell you on the turn.",
    plan: "Call the flop with your gutshot and see what they do next. If they bet again, fold: that's a king. If they check, it usually isn't. Bet about two-thirds of the pot, and if they hang on with a pocket pair, bet again on the river.",
    streets: {
      flop: {
        they: "About half is a king or better. The rest is queens, jacks, tens and ace-queen, having one go at it because they raised.",
        want: "To find out which, for $12, with you speaking last.",
        choices: [
          {
            act: "call",
            grade: "strong",
            say: "Four tens make you a straight, a diamond on the turn gives you more, and the main thing you're buying is their next move. A nit's second bet and a nit's check are two different people.",
          },
          {
            act: "raise",
            grade: "fine",
            say: "It'll fold the tens and jacks now. It costs three times as much as waiting, and you pay full price when it's ace-king.",
          },
          {
            act: "fold",
            grade: "fine",
            say: "Nothing wrong with it. Queen-high against a nit is most people's fold. You're leaving some money behind, because this one tells you so clearly when they're done.",
          },
        ],
      },
      turn: {
        they: "After a check: pocket pairs under the king, ace-queen, and a few kings that are feeling shy. After a second bet: ace-king, king-queen, a set.",
        want: "A check. Then their pocket tens in the middle of the table.",
        choices: [
          {
            act: "bet",
            size: [0.4, 1.1],
            grade: "strong",
            say: "They've just shown you a hand that doesn't like the king. Two-thirds of the pot has to work four times in ten, and pocket pairs that have already said they're worried are most of what's here. You've still got four tens if you're wrong.",
          },
          {
            act: "bet",
            size: [0, 0.4],
            grade: "fine",
            say: "Right idea. Tens can call this and hope you stop, and you'd rather they had to decide now.",
          },
          {
            act: "bet",
            grade: "fine",
            say: "It gets the same folds as two-thirds of the pot, and the kings that were being shy cost you a lot more.",
          },
          {
            act: "check",
            grade: "leak",
            say: "Queen-high loses to every pair they checked. You called the flop for this exact moment.",
          },
          {
            act: "fold",
            facing: "bet",
            grade: "strong",
            say: "Two bets from somebody who checks when they're worried. They aren't worried.",
          },
          {
            act: "fold",
            facing: "raise",
            grade: "strong",
            say: "A nit setting a trap. Rare, and there's nothing to do but tip your hat.",
          },
          {
            act: "call",
            say: "One card, four outs. The price would have to be silly, and this person bets real amounts.",
          },
          {
            act: "raise",
            grade: "leak",
            say: "They've bet twice. You're representing a set to someone who may be holding one.",
          },
        ],
      },
      river: {
        they: "If they called the turn, it's tens, jacks or queens, hating it, or a king that never woke up. If the turn was quiet, it's the same pairs and they feel a bit better.",
        want: "The pocket pairs to give up at last.",
        choices: [
          {
            act: "bet",
            say: "Make it two-thirds or more. A nit with tens has been looking for the door since the flop. One warning: if they called the turn quickly and look comfortable, believe the comfort.",
          },
          {
            act: "check",
            grade: "fine",
            say: "Queen-high doesn't win, so you're giving it up. Fine if you think it's a king. If you think it's tens, you've stopped one bet short.",
          },
          {
            act: "fold",
            grade: "strong",
            say: "They found a bet on the river. It's real, and you have queen-high.",
          },
          {
            act: "call",
            say: "Only if the ten came. Otherwise there's nothing in your hand to call with.",
          },
          {
            act: "raise",
            say: "With the straight, of course. With nothing, not against this person, not here.",
          },
        ],
      },
    },
    whatIf: [
      {
        ask: "What if it's the station who raised, bet and checked?",
        think:
          "Check it back and hope for a ten. The read is just as good: they probably don't have a king. It doesn't matter, because they've got tens and they're calling with them.",
      },
      {
        ask: "What if the turn is the [Ac]?",
        think:
          "It scares tens even more, but they had ace-queen and ace-king in there too, and those just got good. A check still means weakness from this person. Bet, a bit smaller, and take a call seriously.",
      },
    ],
  },
  again: [
    { holds: { UTG: "Qh Qc" } },
    {
      holds: { UTG: "Kc Qs" },
      luck: "They had king-queen, and if they checked it, the checks lied today. With a kicker they weren't sure of, even a nit goes quiet sometimes. About three hands in ten that check there still have a king. The other seven are what you're betting at.",
    },
  ],
};

const deepAgainstNit: StackSetup = {
  id: "deep-against-nit",
  title: "Make aces hate their cards",
  level: 3,
  tests: ["deep", "nit", "semi-bluff", "overfold"],
  spot: {
    id: "stack.deep-against-nit",
    hero: "BTN",
    cards: "6d 5d",
    stack: 400,
    villains: {
      UTG: {
        type: "nit",
        tendencies: ["overfolds-to-big-bets"],
        notes:
          "Folded aces face up to a big turn bet last month, then kings two weeks later. Brings up both as good folds.",
      },
    },
    line: { pre: "UTG raise 10, BTN call", flop: { cards: "Tc 7s 4d", acts: "UTG bet 14" } },
  },
  holds: { UTG: "Kh Kc" },
  runout: "Tc 7s 4d Jc Qs",
  coach: {
    about:
      "The nit has a big pair, you know it, they know you know it. You've got six-high with eight cards to a straight and $390 behind. Most nits don't fold kings on this flop to one raise, and you'd need to hit. This one has two stories about folding them, and tells both with pride.",
    plan: "Raise the flop to $45 to $70, or call and raise the turn. Either way, make them picture the next two bets. You have eight outs for when they surprise you. If they put in a third raise, that's a set, and you're gone. If they call the big turn bet, stop there unless you hit.",
    streets: {
      flop: {
        they: "Tens and up, ace-king, a set now and then. Sets are about one hand in twenty. The rest is one pair or less, and they know this flop is better for your hands than theirs.",
        want: "Them to remember last month.",
        choices: [
          {
            act: "raise",
            size: [0, 1.7],
            grade: "strong",
            say: "What do you have here? Sevens, fours, ten-seven: hands that have aces beaten. The stacks are deep, so they can see a $150 turn bet from where they're sitting. And if they do call, you've got eight cards that win everything.",
          },
          {
            act: "raise",
            say: "You're trying to look like you want a call. A raise this size looks like you want a fold.",
          },
          {
            act: "call",
            grade: "strong",
            say: "Also good. It's $14 to see a card, with a big hand across the table to pay you when you hit. And a raise on the turn frightens this person even more than one now.",
          },
          {
            act: "fold",
            grade: "leak",
            say: "An open-ended draw, in position, 200 big blinds deep, against somebody whose hand you can practically see. This is why you call with six-five.",
          },
        ],
      },
      turn: {
        they: "Still one big pair, usually, liking each card a bit less. The jack isn't free, though: pocket jacks just made a set. If they called a raise, or bet twice, sets are a bigger slice of it. A check means they've started to worry.",
        want: "One big bet with a big river bet standing behind it.",
        choices: [
          {
            act: "bet",
            grade: "strong",
            say: "They've slowed down, so make it hurt: two-thirds of the pot or more. The person who folds aces is looking for permission.",
          },
          {
            act: "raise",
            grade: "strong",
            say: "Here's the raise that wins this hand. They've bet twice with one pair, and now it's going to cost the lot. Eight outs if you're wrong.",
          },
          {
            act: "call",
            facing: "bet",
            grade: "fine",
            say: "Deep enough that hitting pays for it. But you'll miss five times in six, and then you're bluffing the river with nothing to fall back on.",
          },
          {
            act: "call",
            facing: "raise",
            say: "If a nit has raised you back, the folding's over. It's only about the price for eight outs, and it's hardly ever good enough.",
          },
          {
            act: "check",
            grade: "fine",
            say: "A free look at eight cards is something. You've let them off at the moment they were most ready to go.",
          },
          {
            act: "fold",
            say: "If they've raised you, that's correct. To an ordinary second bet, you've left early.",
          },
        ],
      },
      river: {
        they: "If they're still here after a big bet, it's a set or a pair that's made its peace with it. If it's been quiet, a big pair. Count again, though: the queen gave ace-king a straight and queens a set, and jacks had theirs already. What's left to fold is kings and aces.",
        want: "The straight, or one last big number they can tell people about folding to.",
        choices: [
          {
            act: "bet",
            say: "If you hit, bet big. If you didn't, big is still the only size that makes sense, and it's kings and aces you're aiming at, nothing else in there folds. If they've already called a proper raise, you've had your answer, and it's cheaper to stop.",
          },
          {
            act: "check",
            grade: "fine",
            say: "Six-high loses. That's fine if they've already called once more than they wanted to. If nobody's applied any pressure yet, this was the last chance.",
          },
          {
            act: "raise",
            say: "With the straight, yes. As a bluff, only if you're sure about the story, and they'd have to be betting something thin.",
          },
          { act: "call", say: "With the straight, raise. With six-high, no." },
          { act: "fold", say: "You missed and they bet. Nothing sad about it." },
        ],
      },
    },
    whatIf: [
      {
        ask: "What if they've never shown you a big fold?",
        think:
          "Then call the flop and play it as a draw. Nearly half of what they have is an overpair, and most people, nits included, look somebody up once with kings. The raise is good because of last month. Without last month it's a guess for $50.",
      },
      {
        ask: "What if you'd both started with $120?",
        think:
          "They can't fold any more. There's about $95 left after this bet, and kings aren't going anywhere for that. No big scary river means no bluff. Calling for eight outs gets thin too.",
      },
    ],
  },
  again: [
    { holds: { UTG: "Ac Ah" } },
    {
      holds: { UTG: "Ts Th" },
      luck: "Tens. Top set. A set is about one in twenty of what they raise and bet on that flop, and a bigger share of what's still there once the jack and the queen have come. If you raised once and then believed them, you did it right.",
    },
  ],
};

const lowFlushDraw: StackSetup = {
  id: "low-flush-draw",
  title: "One card at a time",
  level: 2,
  tests: ["pot-odds", "flush-draw", "out-of-position", "rec"],
  spot: {
    id: "stack.low-flush-draw",
    hero: "SB",
    cards: "8h 7h",
    stack: 160,
    villains: {
      UTG: {
        type: "rec",
        notes:
          "The better their hand, the bigger the bet. Has bet the turn small twice and folded both.",
      },
    },
    line: {
      pre: "UTG raise 12, SB call",
      flop: { cards: "Ah Qc 4h", acts: "SB check, UTG bet 14" },
    },
  },
  holds: { UTG: "Ad Kc" },
  runout: "Ah Qc 4h 2s 9h",
  coach: {
    about:
      "A flush draw feels like a hand. It's nine cards and a hope. On the flop the price is good enough to have a look. The trouble starts on the turn, when there's only one card left and somebody who likes ace-king makes it dear.",
    plan: "Call the $14. If the heart comes, bet or check-raise and get paid. If it doesn't, check, and fold to a normal-sized turn bet. A draw isn't a promise you made to the pot.",
    streets: {
      flop: {
        they: "They raised from first position and bet an ace-queen board. Something like half of it is an ace or better, with king-queen, tens and jacks making up most of the rest.",
        want: "A heart, and a cheap one.",
        choices: [
          {
            act: "call",
            grade: "strong",
            say: "$14 to win $40, so you need to be good a bit over one time in four. The next card is one in five by itself, and you win more on top when it lands. It's enough. Not by miles.",
          },
          {
            act: "raise",
            grade: "leak",
            say: "Raising a draw is for making people fold. This one raised up front and an ace came. You'd be building a pot out of position with eight-high against somebody who's delighted.",
          },
          {
            act: "fold",
            grade: "fine",
            say: "Careful, and close enough. You're first to act, the hearts aren't the big ones, and stacks aren't huge. The price is just good enough to have one look.",
          },
        ],
      },
      turn: {
        they: "If they bet big again, it's an ace with a good kicker or better. If they bet small or check, it's the queens and pocket pairs getting cold feet.",
        want: "The river for free, or for very little.",
        choices: [
          {
            act: "check",
            grade: "strong",
            say: "Always the first move with nothing yet. You want to hear what the next card costs before you offer to buy it.",
          },
          {
            act: "bet",
            say: "They've got an ace too often and like it too much. If the heart had come, different matter: then bet, and an ace pays you.",
          },
          {
            act: "fold",
            facing: "bet",
            say: "Good against anything like a normal bet. $35 into $54 needs you to be good more than one time in four, and you're there one time in five. If it's a tiny one, stay.",
          },
          {
            act: "call",
            facing: "bet",
            say: "It's all in the price. A quarter of the pot or less, fine. At $35 you'd need another $55 out of them, on average, each time the heart lands, and people slow down when they see the third one.",
          },
          {
            act: "raise",
            say: "All in with eight-high, into a rec who's bet twice. They call because they have ace-king, and who folds ace-king?",
          },
          { act: "call", say: "One card, nine outs, a big number. No." },
          { act: "fold", say: "Yes. You've got a draw, and they've put the price up twice." },
        ],
      },
      river: {
        they: "The same aces, plus some queens that checked their way here.",
        want: "If the heart's there, as much as an ace will pay. If it isn't, nothing.",
        choices: [
          {
            act: "bet",
            say: "With the flush, bet it yourself, half the pot or more: three hearts slow them down and a check might get checked back. With eight-high, they've got an ace, and they're not folding it to you.",
          },
          {
            act: "check",
            say: "Without the heart, that's the hand. With it, you might win nothing more.",
          },
          {
            act: "raise",
            say: "With the flush, yes, all of it. An eight-high flush loses to a few bigger ones and beats every ace.",
          },
          { act: "call", say: "With the flush, raise. With eight-high, no." },
          { act: "fold", say: "If you missed, good. You kept it small on the way here, too." },
        ],
      },
    },
    luck: "The heart came on the river. If you folded the turn, you've just watched it land, and it feels like a mistake. It wasn't. Four times in five that card is something else, and nobody remembers those. Folding at a bad price wins money even on the days it hurts.",
    whatIf: [
      {
        ask: "What if everybody has $400?",
        think:
          "Now the turn call gets closer. You're still one in five, but when you hit there's a lot more behind for ace-king to lose. You need to win roughly another $55 on average to make a $35 call right, and at this depth, against someone who pays, you might.",
      },
      {
        ask: "What if you have [Kh Jh]?",
        think:
          "Four tens make you a straight as well, and your flush is the best one. That's twelve cards, one in four, so the turn call against a normal bet is fine. Same shape of hand, and three more cards change the answer.",
      },
    ],
  },
  again: [
    { holds: { UTG: "Ac Jd" }, runout: "Ah Qc 4h 2s 9d" },
    { holds: { UTG: "Ks Qs" }, runout: "Ah Qc 4h 6c Td" },
  ],
};

const freeCard: StackSetup = {
  id: "free-card-two-callers",
  title: "They're giving it away, so take it",
  level: 1,
  tests: ["free-card", "multiway", "open-ender", "whale"],
  spot: {
    id: "stack.free-card-two-callers",
    hero: "CO",
    cards: "9d 8d",
    villains: {
      UTG: { type: "whale", notes: "Hasn't folded before a river since they sat down." },
      BB: { type: "station" },
    },
    line: {
      pre: "UTG call, CO raise 12, BB call, UTG call",
      flop: { cards: "7s 6c Kh", acts: "BB check, UTG check" },
    },
  },
  holds: { UTG: "Kd 5d", BB: "7h 4h" },
  runout: "7s 6c Kh 2d Tc",
  coach: {
    about:
      "Nine-high with an open-ended straight draw, last to act, and it's been checked to you by the two people here least likely to fold. Eight cards give you a hand that beats everything they've got. You don't have to do anything clever to see two of them.",
    plan: "Check and take the card, or bet once, small to medium, because the pot will be worth winning when you hit. Don't fire twice. When a five or a ten comes, bet big and keep betting. When it doesn't, check it down and lose the least.",
    streets: {
      flop: {
        they: "Any king, any seven, any six, and a lot of hope. One of the two has a pair more often than not, and a pair here stays till the end.",
        want: "A ten or a five. About one in three to get one by the river.",
        choices: [
          {
            act: "check",
            grade: "strong",
            say: "A free card, for a hand that needs a card. You're not giving anything up: they weren't folding.",
          },
          {
            act: "bet",
            size: [0, 0.8],
            grade: "fine",
            say: "Not a bluff, since nobody's leaving. You're building a pot for the one time in three you get there, and now and then you do buy it. It's about as good as checking. Once.",
          },
          {
            act: "bet",
            say: "Nobody here is counting. A bigger bet gets the same calls and you're still holding nine-high.",
          },
          {
            act: "call",
            say: "Up to about half the pot, yes, with two people to pay you off. Eight cards, one in six each time.",
          },
          {
            act: "raise",
            grade: "leak",
            say: "You'd need folds from two people who don't have any. Just call and hit it.",
          },
          {
            act: "fold",
            say: "Only to a huge bet. Eight outs against people who pay is worth a fair price.",
          },
        ],
      },
      turn: {
        they: "The same pairs. If they called a bet, that tells you they're awake. Neither of them thinks harder about this street than the last.",
        want: "The river, for nothing if they'll let you.",
        choices: [
          {
            act: "check",
            say: "With the draw, very good. One in six to hit, and it costs you nothing. If you've made the straight already, bet: they'd have called.",
          },
          {
            act: "bet",
            say: "With the straight, big. With just the draw, you're paying for a card they were giving you. If the flop was checked as well, one bet here isn't awful, but it's not going to win the pot by itself.",
          },
          {
            act: "call",
            say: "One in six, so you need about five to one, counting what they'll pay you later. They'll pay you a lot later. A third of the pot, yes. The whole pot, no.",
          },
          {
            act: "raise",
            say: "With the straight, yes please. With nine-high, there's nobody here to push around.",
          },
          {
            act: "fold",
            say: "Right if it's a big bet and you haven't got there. One card to come isn't worth any price.",
          },
        ],
      },
      river: {
        they: "A pair of something. They've come this far and they're going to see it.",
        want: "With the straight, their whole stack. With nine-high, the exit.",
        choices: [
          {
            act: "bet",
            say: "With the straight, bet the pot or more. A king with a five calls $80 with the same face it calls $20. With nine-high, please don't: that's the whole mistake this hand is about.",
          },
          {
            act: "check",
            say: "If you missed, yes. No bluff works on people who don't look at the bet. If you hit, you've just let two customers walk out.",
          },
          { act: "raise", say: "With the straight, as much as you can. With nothing, no." },
          {
            act: "call",
            say: "If you have the straight, raise. If you have nine-high, you beat nobody.",
          },
          {
            act: "fold",
            say: "With nine-high, fine. That's most of what missing should ever cost.",
          },
        ],
      },
    },
    whatIf: [
      {
        ask: "What if it's two regs who checked to you?",
        think:
          "Now betting has a second way to win. Both of them can fold a six, or a weak seven, and a king would probably have bet. Half the pot, and if it doesn't work you've got eight cards. Same draw, and the people are what turned it into a bluff.",
      },
      {
        ask: "What if you have [Kd Qd] instead?",
        think:
          "Bet, about two-thirds, and again on the turn. You've got the pair that beats their pairs, and they've promised not to fold. Free cards are for hands that need one.",
      },
    ],
  },
  again: [
    {
      runout: "7s 6c Kh 2d 3s",
      luck: "It didn't come. That's two times in three from the flop, so get used to the look of it. What you control is the bill. If you took the free cards and gave up, you lost $12, and that's the smallest number on offer.",
    },
    { holds: { UTG: "Qh 4c", BB: "Ks 3s" }, runout: "7s 6c Kh 5h Jd" },
  ],
};

const aceKingMissed: StackSetup = {
  id: "ace-king-missed",
  title: "Ace-king isn't a pair",
  level: 1,
  tests: ["showdown-value", "station", "overcard"],
  spot: {
    id: "stack.ace-king-missed",
    hero: "UTG",
    cards: "Ad Kc",
    stack: 120,
    villains: {
      BB: {
        type: "station",
        notes: "Called three streets with a pair of fours earlier. Won. Has been glowing since.",
      },
    },
    line: { pre: "UTG raise 10, BB call", flop: { cards: "Ts 8s 4h", acts: "BB check" } },
  },
  holds: { BB: "8c 6c" },
  runout: "Ts 8s 4h 2d Jc",
  coach: {
    about:
      "It was a great hand sixty seconds ago. Now it's ace-high on a board full of pairs and draws, against somebody who's just been taught that calling works. Betting because you were the one who raised is how this hand turns from $10 into $80.",
    plan: "Check, or bet small once. Then stop. If an ace or a king comes, start betting and don't be shy. If it doesn't, ace-high wins some of these on its own, and the rest cost you very little.",
    streets: {
      flop: {
        they: "Nearly four in ten have a pair, and one in eight has a proper draw. The rest is random cards, and some of that calls too.",
        want: "One of six cards, or a quiet road to the end.",
        choices: [
          {
            act: "check",
            grade: "strong",
            say: "You're not giving up. You're saving your bets for when you've got something, because this person will still be here to call them.",
          },
          {
            act: "bet",
            size: [0, 0.45],
            grade: "strong",
            say: "Small, once, is fine. Queen-high sometimes pays it and sometimes folds, and you don't mind either. The trick is what you do next.",
          },
          {
            act: "bet",
            size: [0.45, 0.85],
            grade: "fine",
            say: "It gets about the same folds as the small one. A station isn't reading the number, so you've paid double for nothing.",
          },
          {
            act: "bet",
            grade: "leak",
            say: "A big bet makes a pair of fours think in most games. In this one the pair of fours has recent evidence.",
          },
          {
            act: "fold",
            grade: "strong",
            say: "They don't bet to push you around. You've got no pair, and they've got at least that.",
          },
          {
            act: "call",
            say: "If it's small, with six cards to hit, once. If it isn't, let it go.",
          },
          {
            act: "raise",
            grade: "leak",
            say: "Raising a station with ace-high. Say it out loud first.",
          },
        ],
      },
      turn: {
        they: "They've checked again. That's normal for them with any pair, or with nothing. A call on the flop makes a pair or a draw more likely.",
        want: "An ace or a king. Otherwise, the river without paying for it.",
        choices: [
          {
            act: "check",
            say: "If you still have ace-high, very good. It beats all their missed draws, and those can't call you anyway. If you've hit, bet instead.",
          },
          {
            act: "bet",
            say: "With a pair, big. With ace-high it's the second bullet, and eights and fours have been waiting for it all night.",
          },
          {
            act: "fold",
            say: "Ace-high against a station who's betting: yes. With a pair of aces or kings, not to one bet.",
          },
          {
            act: "call",
            say: "With top pair, yes. With ace-high, you're paying to be sure of what you already know.",
          },
          {
            act: "raise",
            grade: "leak",
            say: "They bet. They mean it. Calling is the most you want to do with one pair.",
          },
        ],
      },
      river: {
        they: "A small pair a bit more than half the time, and the rest is draws and dreams.",
        want: "With ace-high: turn them over. With a pair: a last bet.",
        choices: [
          {
            act: "check",
            say: "With ace-high, right. You'll win more of these than you expect, because a lot of what's checking is queen-high. With top pair, they'd have paid you.",
          },
          {
            act: "bet",
            say: "With a pair of kings or aces, two-thirds of the pot or more. With ace-high, name the worse hand that calls or the better hand that folds. There isn't one of either.",
          },
          {
            act: "fold",
            say: "With ace-high, yes. They don't bluff, and they'd be offended if you suggested it.",
          },
          { act: "call", say: "With top pair, a normal bet, fine. With ace-high, no." },
          {
            act: "raise",
            grade: "leak",
            say: "Whatever you're raising with, only better hands call.",
          },
        ],
      },
    },
    luck: "A pair of eights won. If it cost you $10 or $17, that's this hand played well. The person who loses $80 here had exactly the same cards.",
    whatIf: [
      {
        ask: "What if it's a reg in the big blind?",
        think:
          "Then a second bet is a real weapon. A reg calls the flop with an eight or a four and gives up a lot of them to a big turn bet. Bet the flop, and carry on when an overcard comes. The hand's the same, and now there's somebody listening.",
      },
      {
        ask: "What if the flop is [Kh 8s 4h]?",
        think:
          "Three streets, big ones. They have the same pair of eights and they feel the same about it, and it's the best thing that's happened to you all night.",
      },
    ],
  },
  again: [{ runout: "Ts 8s 4h 2d Kh" }, { holds: { BB: "Qd Js" }, runout: "Ts 8s 4h 2d 3c" }],
};

const fullTableAceQueen: StackSetup = {
  id: "full-table-ace-queen",
  title: "Three callers and no pair",
  level: 1,
  tests: ["multiway", "initiative", "overcard"],
  spot: {
    id: "stack.full-table-ace-queen",
    players: 9,
    hero: "UTG1",
    cards: "Ac Qd",
    villains: {
      CO: { type: "rec" },
      BTN: { type: "station", notes: "Seen every flop for an hour, and most of the rivers." },
      BB: { type: "rec" },
    },
    line: {
      pre: "UTG1 raise 10, CO call, BTN call, BB call",
      flop: { cards: "Js 7s 5d", acts: "BB check" },
    },
  },
  holds: { CO: "Kh Tc", BTN: "7c 6c", BB: "9d 8d" },
  runout: "Js 7s 5d Ah 2h",
  coach: {
    about:
      "You raised, so it feels like your pot. Three people disagreed enough to put $10 in, and then a flop came that's all theirs. Heads-up you might bet anyway. Through three people, somebody has a jack, a seven, a draw or a stubborn streak.",
    plan: "Check. If somebody bets a real amount, fold. If it checks round and an ace or a queen comes, now you've got a hand and you can bet it. You raised with good cards. You don't owe the flop another $25.",
    streets: {
      flop: {
        they: "Each of them has a pair or a decent draw getting on for half the time. All three missing together is about one time in six, and the station still might not fold.",
        want: "A free card. Three aces and three queens help you.",
        choices: [
          {
            act: "check",
            grade: "strong",
            say: "Ace-high into three people isn't a bet. Nothing here says you have to defend the raise.",
          },
          {
            act: "bet",
            size: [0, 0.4],
            grade: "leak",
            say: "$14 into $41 looks cheap. It has to get through three people, one of whom doesn't do folding, and then you're out of position with ace-high.",
          },
          {
            act: "bet",
            grade: "leak",
            say: "The bigger you bet, the better the hand that calls, and one of them has it. You've turned $10 into $40 to find out.",
          },
          {
            act: "fold",
            grade: "strong",
            say: "Good, and quick. Overcards aren't worth much with this many people around, and some of your aces make somebody two pair.",
          },
          {
            act: "call",
            grade: "leak",
            say: "Six outs, not all clean, people still to act behind you. That's a lot of ways to be wrong for one bet.",
          },
          {
            act: "raise",
            grade: "leak",
            say: "You'd be raising into the one person who's just said they like it, with two more watching.",
          },
        ],
      },
      turn: {
        they: "If everyone checked the flop, the big hands are mostly gone: people here bet those. Little pairs, draws, and cards waiting to be useful.",
        want: "If you've got a pair of aces, to charge for it. If not, more of the same: free cards.",
        choices: [
          {
            act: "bet",
            say: "With an ace, yes, two-thirds of the pot: there are straight and flush draws out there and pairs that'll pay. With nothing, there are still three of them.",
          },
          {
            act: "check",
            say: "With ace-high, yes. With a pair of aces you're giving a lot of draws a free ride.",
          },
          {
            act: "call",
            say: "With top pair, comfortably: people take a stab when it's been checked round. With ace-high, no.",
          },
          {
            act: "raise",
            say: "With aces it isn't wrong, it charges the draws. It also blows out the worse pairs. Calling is less exciting and nearly as good.",
          },
          {
            act: "fold",
            say: "Without a pair, sure. With top pair, one bet after a checked flop isn't a reason to leave.",
          },
        ],
      },
      river: {
        they: "Whoever's left has a pair they like or a draw that's just found out.",
        want: "One pair to win one more reasonable bet, if you have it.",
        choices: [
          {
            act: "bet",
            say: "With aces, half the pot gets called by jacks and sevens. With less than a pair, you're bluffing whoever cared enough to stay.",
          },
          {
            act: "check",
            say: "With ace-high, show it down. With a pair of aces it's fine if the board got ugly, a bit shy if it didn't.",
          },
          {
            act: "call",
            say: "With aces, a normal bet, yes: missed draws do have a go. With nothing, no.",
          },
          {
            act: "raise",
            grade: "leak",
            say: "One pair doesn't raise the river. Better hands call and worse ones don't.",
          },
          {
            act: "fold",
            say: "Without a pair, easily. With one, only when it's a very big bet from someone who doesn't do that.",
          },
        ],
      },
    },
    whatIf: [
      {
        ask: "What if only the big blind had called?",
        think:
          "Then a small bet is good. One person misses this flop more than half the time, and $7 into $21 only needs to work one time in four. The cards and the board didn't move. There are just two fewer people to have it.",
      },
      {
        ask: "What if you have [As Qs] instead of [Ac Qd]?",
        think:
          "Now you have nine spades on top, and they're the biggest ones. You can check and call happily, or bet and not mind the callers. The number of people goes from a problem to a payday.",
      },
    ],
  },
  again: [
    { holds: { CO: "Ts 9c", BTN: "Kd 7d", BB: "6h 4h" }, runout: "Js 7s 5d 2c Kh" },
    {
      holds: { CO: "Kh Tc", BTN: "7c 6c", BB: "5c 5h" },
      luck: "The big blind flopped three fives and was waiting for you. That's one reason to check into a crowd: when somebody has it, you haven't paid to find out. If you lost a bet or two after the ace came, everybody would.",
    },
  ],
};

const maniacInTheBlind: StackSetup = {
  id: "maniac-in-the-blind",
  title: "Second pair, and don't touch anything",
  level: 3,
  tests: ["bluff-catcher", "maniac", "blinds"],
  spot: {
    id: "stack.maniac-in-the-blind",
    hero: "BB",
    cards: "Td 9d",
    villains: {
      SB: {
        type: "maniac",
        notes:
          "Raises the small blind every time it's folded there. Twice tonight they've shoved a river and shown air.",
      },
    },
    line: { pre: "SB raise 8, BB call", flop: { cards: "Jc 9s 4h", acts: "SB bet 12" } },
  },
  holds: { SB: "8h 7h" },
  runout: "Jc 9s 4h 2c Kd",
  coach: {
    about:
      "Just the two of you, and the other one bets because it's fun. You've got the middle pair. At a full table that's a careful hand. Here it's ahead of most of what they've got, and the only way to ruin it is to scare them off or lose your nerve.",
    plan: "Call the flop, call the turn, and call an ordinary river bet. Don't raise. A raise tells them to stop, and them not stopping is where all the money is. A shove on the river is its own decision, and a close one: look at what the last card filled before you make it.",
    streets: {
      flop: {
        they: "Half the deck, near enough. A jack or better about one time in six. Six in ten have no pair at all and are betting anyway.",
        want: "Another bet from them.",
        choices: [
          {
            act: "call",
            grade: "strong",
            say: "You win this about two times in three right now, and they're going to put in more. All you have to do is look unsure.",
          },
          {
            act: "raise",
            grade: "leak",
            say: "The eight-highs fold, and they were going to bet twice more. The jacks and sets stay. You've turned a good hand into a bluff.",
          },
          {
            act: "fold",
            grade: "leak",
            say: "Second pair, one opponent, and that opponent. If this isn't good enough, you'll be folding all night to someone with seven-high.",
          },
        ],
      },
      turn: {
        they: "Much the same as before, with the draws still in there. The bet's bigger. The hands aren't.",
        want: "To keep them company.",
        choices: [
          {
            act: "call",
            grade: "strong",
            say: "This is the one that feels bad. $30 at you, a jack on board, a pair of nines. Go back to what you know about them. It hasn't changed.",
          },
          {
            act: "check",
            say: "If they've stopped, you're last to act, so checking just ends the street. A pair of nines can bet here for a bit of value, and against someone who calls on a whim it should.",
          },
          {
            act: "bet",
            grade: "strong",
            say: "They've gone quiet, so do it yourself, about half the pot. They call with sixes, ace-high and boredom.",
          },
          {
            act: "raise",
            say: "Most of what you beat folds and stops paying. If they've got a big draw it isn't a disaster. It's just not where the money comes from.",
          },
          {
            act: "fold",
            say: "They do get dealt jacks. But if you fold here you've paid $12 to run away from exactly the bet you were expecting.",
          },
        ],
      },
      river: {
        they: "Real hands about half the time: a jack, two pair, whatever paired the last card, and queen-ten if it was a king. Nearly all the rest is a story with no ending.",
        want: "To make one good call and then breathe out.",
        choices: [
          {
            act: "call",
            say: "An ordinary bet, yes. A shove for one and a half times the pot asks you to be good nearly four times in ten. There are about fifty ways for them to have you beaten here, so they need about thirty with nothing that they'd shove. You've seen them do it twice, so I'd call. It's close.",
          },
          {
            act: "fold",
            grade: "fine",
            say: "To a small bet it's too tight. To a shove it's close enough that nobody should tell you off: the last card helped them more often than a blank would have, and two bluffs is two bluffs. I lean the other way against this one.",
          },
          {
            act: "check",
            say: "If they've given up, turn it over. You're ahead most of the time and there isn't much that pays.",
          },
          {
            act: "bet",
            say: "If they've checked twice, a small one gets a curious look from a four or ace-high. If they've been betting and suddenly stop, just check: they've run out of bluffs and what's left is hands that don't fold or don't call.",
          },
          {
            act: "raise",
            grade: "leak",
            say: "They either have nothing and fold, or have it and thank you. Calling beats both.",
          },
        ],
      },
    },
    whatIf: [
      {
        ask: "What if it's the rec in the small blind?",
        think:
          "Call the flop, and start worrying on the turn. A rec who bets twice into you has a jack or better most of the time, and by the river, folding second pair isn't cowardly, it's arithmetic. The cards are the same and the bet means something.",
      },
      {
        ask: "What if you have [Jd Td], top pair?",
        think:
          "Exactly the same line. It's tempting to raise because it's a better hand, and it's still true that a raise is what makes them stop. You just sleep better on the river.",
      },
    ],
  },
  again: [
    { holds: { SB: "Qh 6h" }, runout: "Jc 9s 4h 2c Ad" },
    {
      holds: { SB: "Kc Jh" },
      luck: "They had it: a jack on the flop and a king on the end. A maniac gets real hands as often as anyone and bets them just the same, which is what makes the bluffs work on everybody else. Even for a shove you only need to win four of these in ten, and against this person it's in that neighbourhood.",
    },
  ],
};

export const PRESSURE_FLOP: readonly StackSetup[] = [
  nobodysPot,
  theQuitter,
  smallLeadRaise,
  fifteenOuts,
  nitSlowsDown,
  deepAgainstNit,
  lowFlushDraw,
  freeCard,
  aceKingMissed,
  fullTableAceQueen,
  maniacInTheBlind,
];

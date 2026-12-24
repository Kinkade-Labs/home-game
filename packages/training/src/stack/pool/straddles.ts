/**
 * Straddled pots: the blind doubles, the stacks halve, and nobody at the table changes how they
 * play. The straddle is written in the line and grows with the stakes like everything else.
 */
import type { StackSetup } from "../types";

/** You straddled, it limped round, and the money already in there isn't a reason to raise. */
const freeLook: StackSetup = {
  id: "straddle-free-look",
  title: "You straddled. That isn't a hand",
  level: 1,
  tests: ["straddle", "out-of-position", "station"],
  spot: {
    id: "stack.straddle-free-look",
    hero: "UTG",
    cards: "8h 6c",
    villains: {
      HJ: { type: "station", notes: "Has called every raise after limping, and there were four." },
      BTN: { type: "rec" },
    },
    line: { pre: "UTG straddle, HJ call, CO fold, BTN call, SB fold, BB fold" },
  },
  holds: { HJ: "Kd 5d", BTN: "Tc 9c" },
  runout: "Th 8s 3c 4d Kh",
  coach: {
    about:
      "You put $4 in before you looked, and now it's back to you with two callers and eight-six. The straddle gives you the last word before the flop, and there's a pull to use it. But you'll be first to act on every street after, holding eight-high, against people who came to see a flop.",
    plan: "Check and look at the flop for nothing. With a middling pair, keep it cheap: check, or one small bet, and call one small one. The $4 was spent before the cards came. It doesn't need defending.",
    streets: {
      pre: {
        they: "The station limps about half of what they're dealt and the rec not much less. Neither has shown a big hand, and neither is going anywhere: for four raises running, the station hasn't.",
        want: "A free flop. That's the whole of what the straddle bought you.",
        choices: [
          {
            act: "check",
            grade: "strong",
            say: "Free, and that's the right price for eight-six. If it hits something good you'll have $200 to get paid with, and nobody will see it coming.",
          },
          {
            act: "raise",
            to: [8, 22],
            grade: "fine",
            say: "You win your share against two loose hands and not much more, and you've made the pot bigger with the worst seat in it. It needs folds, and one of these two doesn't have any.",
          },
          {
            act: "raise",
            grade: "leak",
            say: "Now it takes a real hand to call you, and you don't have one. There was $11 to win.",
          },
        ],
      },
      flop: {
        they: "Anything with a card that matches, and a lot that doesn't. A ten beats you, and between the two of them somebody has one about one time in four. The rest is worse pairs, straight draws and nothing.",
        want: "To get a pair of eights to the end for small change.",
        choices: [
          {
            act: "check",
            grade: "strong",
            say: "Two people still to speak, second pair, and a six next to it. Let them tell you something first.",
          },
          {
            act: "bet",
            size: [0.2, 0.85],
            grade: "strong",
            say: "Also good. Threes, draws and ace-high call it, and you'd like them to pay for the next card. Once. If you get called, you've had your bet.",
          },
          {
            act: "bet",
            say: "The bigger it is, the more it looks for a ten. Your eights don't want that conversation.",
          },
          {
            act: "call",
            facing: "bet",
            say: "One ordinary bet, yes. If the station's the one betting, be quicker to leave: they call with all sorts and bet with a ten.",
          },
          {
            act: "call",
            facing: "raise",
            grade: "leak",
            say: "Second pair, first to act, and somebody's raised. There's nothing to hang around for.",
          },
          {
            act: "fold",
            facing: "raise",
            grade: "strong",
            say: "Quick and cheap. It's a limped pot with a straddle in it, no more than that.",
          },
          {
            act: "fold",
            say: "To a small bet from the rec it's early. To a big one, or to the station, it's fine.",
          },
          {
            act: "raise",
            grade: "leak",
            say: "Worse pairs go, tens stay. You've turned a cheap hand into a dear one.",
          },
        ],
      },
      turn: {
        they: "If money went in on the flop, a ten, an eight, or a draw that's still looking. If it didn't, small pairs and hope.",
        want: "The river, cheaply. If nobody's bet yet, one small bet of your own.",
        choices: [
          {
            act: "check",
            grade: "strong",
            say: "Right. If they've called you once, you've been paid what this hand gets.",
          },
          {
            act: "bet",
            size: [0.2, 0.7],
            say: "As the first bet of the hand, good: threes and draws pay it. As the second, you're asking a ten to call you, and it will.",
          },
          {
            act: "bet",
            say: "Too much for second pair with two people who don't fold tens.",
          },
          {
            act: "call",
            say: "A small one, if they checked the flop. After a flop bet, a second one from either of these two is a ten or better more often than you can afford.",
          },
          {
            act: "fold",
            say: "Good to anything that's a real number. You're in for $4 and a bit.",
          },
          {
            act: "raise",
            grade: "leak",
            say: "You don't have a hand that wants to be called, and they don't have a habit of folding.",
          },
        ],
      },
      river: {
        they: "A pair that wants to see it, and draws that didn't get there. When either of these two bets the end, it's a hand they're pleased with.",
        want: "To turn the eight over and find out.",
        choices: [
          {
            act: "check",
            grade: "strong",
            say: "A small pair in a small pot. Show it down. You'll win a fair few of these.",
          },
          {
            act: "bet",
            say: "Only if it's been checks all the way, and only small. A three might pay. A ten was going to.",
          },
          {
            act: "call",
            say: "If it's a couple of dollars, look. The station's river bets are the honest kind, so not much more than that.",
          },
          {
            act: "fold",
            say: "To a proper bet, yes. Nobody here is going to bluff you off a pair of eights.",
          },
          {
            act: "raise",
            grade: "leak",
            say: "There isn't a worse hand that calls.",
          },
        ],
      },
    },
    whatIf: [
      {
        ask: "What if you look down at [Ah Qh]?",
        think:
          "Then raise, and make it big: $30 or so. They've both limped $4 with hands you beat, one of them hasn't folded to a raise all night, and there's $11 in there besides yours. The straddle gives you the last word. You want it when you've got something to say.",
      },
      {
        ask: "What if everybody has $80?",
        think:
          "Still check. But know how short that is: $80 is twenty straddles. When you do flop something, two pair or an eight on an eight-high board, there's no reason to be careful with it. It goes in.",
      },
    ],
  },
  again: [
    { holds: { HJ: "Ah 3h", BTN: "Qd Jd" }, runout: "Th 8s 3c 4d 2s" },
    {
      holds: { HJ: "Jd Ts", BTN: "Kc 7c" },
      luck: "The station had a ten from the flop on. Second pair loses to that, and if you kept it cheap it cost you a few dollars. That's the whole defence: small pots with small hands.",
    },
  ],
};

/** $120 is thirty straddles: tens don't get to be careful. */
const thirtyStraddles: StackSetup = {
  id: "straddle-thirty-deep",
  title: "Sixty big blinds is thirty straddles",
  level: 2,
  tests: ["straddle-depth", "commitment", "reg"],
  spot: {
    id: "stack.straddle-thirty-deep",
    hero: "BTN",
    cards: "Ts Td",
    stack: 120,
    villains: {
      CO: { type: "reg", notes: "Has raised four of the last five straddles that got to them." },
    },
    line: { pre: "UTG straddle, HJ fold, CO raise 14" },
  },
  holds: { CO: "Ah 9h" },
  runout: "Jc 6d 2s 9c 4h",
  coach: {
    about:
      "You've got $120, which sounds like sixty big blinds. But somebody straddled, so everything starts at $4 and you've really got thirty. The reg has made a normal raise and it's already more than a tenth of your stack. Tens are a much bigger hand at that depth than they look.",
    plan: "Raise and don't fold, or call and stay with it on most flops. Shoving, making it $40 and calling a shove, or just calling all make about the same. Folding doesn't, and neither does putting in a third of your stack and then changing your mind.",
    streets: {
      pre: {
        they: "Around a quarter of the deck: this is somebody who goes after straddles. Any pair, most aces with a decent card, two big cards, suited things. Jacks and up are about one hand in fourteen of it.",
        want: "The $21 that's out there, or all of it in against ace-nine and pocket sevens.",
        choices: [
          {
            act: "raise",
            to: [34, 1000],
            grade: "strong",
            say: "Most of what they opened can't stand this, and there's $21 to win when it leaves. When it stays you're about even money against the hands that do. At thirty straddles that's a good place for a pair of tens.",
          },
          {
            act: "raise",
            grade: "fine",
            say: "Right idea at a discount. They get to see a flop with everything they opened, and more than half the flops have a card on them that's higher than your tens.",
          },
          {
            act: "call",
            facing: "bet",
            grade: "strong",
            say: "Good too. You're well ahead of what they raise, you act last, and there'll be $35 in the middle with $106 behind. That's three pots, so on most flops you'll be putting it in anyway.",
          },
          {
            act: "call",
            facing: "raise",
            grade: "strong",
            say: "That's what the raise meant. The price is good, and ace-king and ace-queen are in there along with the big pairs.",
          },
          {
            act: "fold",
            facing: "raise",
            grade: "leak",
            say: "You put in a third of your stack and then took the hand back. If they've got jacks or better, that's bad luck. There's too much in the middle to need to know.",
          },
          {
            act: "fold",
            grade: "leak",
            say: "Tens, on the button, against somebody who raises four straddles in five. You'd be waiting for about three hands, and the straddles would eat you first.",
          },
        ],
      },
      flop: {
        they: "If they just raised and got called: overcards that missed, middling pairs, the odd top pair. If they called a raise of yours: better pairs, ace-king, ace-queen, and not much else.",
        want: "The money in while one overcard is all there is to worry about.",
        choices: [
          {
            act: "check",
            say: "Fine for one street if you'd only called before the flop: nothing much is catching you. If you reraised, bet: there's about a pot left, and ace-king would love a free card.",
          },
          {
            act: "bet",
            grade: "strong",
            say: "Sevens, eights and nines call, ace-high has to leave or pay, and there's so little behind that you never have to work out a third bet.",
          },
          {
            act: "call",
            grade: "strong",
            say: "They bet this flop with a lot more than a jack. You're ahead of most of it, and in position.",
          },
          {
            act: "raise",
            say: "With one jack out there, a raise gets it in against jacks and folds the rest. In a big pot that's fine. In a small one a call keeps ace-nine betting.",
          },
          {
            act: "fold",
            facing: "bet",
            grade: "leak",
            say: "One overcard and one bet. They have a jack about one time in seven.",
          },
          {
            act: "fold",
            say: "If most of your stack is still in front of you, one pair can go. If you reraised before the flop, it's too late to be careful.",
          },
        ],
      },
      turn: {
        they: "Whoever's still betting has a jack, a better pair, or a straight draw. Whoever's checked has a small pair or ace-high.",
        want: "One more bet in, from whichever of you is in the mood.",
        choices: [
          {
            act: "check",
            say: "All right after a call: the pot's a decent size and tens are happy to be shown. If they've checked twice, though, a pair of sixes would have paid you.",
          },
          {
            act: "bet",
            grade: "strong",
            say: "About half the pot or more. Small pairs look you up, and ace-high is down to its last three cards or so.",
          },
          {
            act: "call",
            say: "At this depth one more ordinary bet is a call. If it's for the rest of your stack in a pot that was small, think about what this reg does that with.",
          },
          {
            act: "raise",
            say: "If there isn't much left, get it in. If there is, jacks are the ones that call.",
          },
          {
            act: "fold",
            say: "To two big bets with a jack out there, it's allowed. With half your stack in the middle, it isn't.",
          },
        ],
      },
      river: {
        they: "A jack, a pair that wouldn't leave, or a missed draw having one go.",
        want: "The showdown, or a last small bet from a worse pair.",
        choices: [
          {
            act: "check",
            grade: "strong",
            say: "Fine. Tens win most of the pots that get this far quietly.",
          },
          {
            act: "bet",
            say: "If there's only been one bet, a small one gets paid by sevens and eights. After two, what calls has you beaten too often.",
          },
          {
            act: "call",
            say: "With this little behind, the price is usually good enough. Three big bets from the start is a jack or better more often than not.",
          },
          { act: "raise", say: "Nothing worse is calling. A call does the job." },
          {
            act: "fold",
            say: "To a third big bet, reasonable. For the last few dollars of a short stack, no.",
          },
        ],
      },
    },
    whatIf: [
      {
        ask: "What if nobody had straddled, and they'd made it $7?",
        think:
          "Same tens, same $120, and now you've got sixty of the bets everybody's thinking in. Call, or raise to about $22, and you've still got room to fold later. The straddle took that room away. It does it to them as well, and most people don't notice.",
      },
      {
        ask: "What if the nit raises to $14 instead?",
        think:
          "Then call and look for a ten, or let it go. The straddle makes your stack short. It doesn't make the nit's raise any weaker, and tens are behind about half of what this one plays for a big pot.",
      },
    ],
  },
  again: [
    { holds: { CO: "7c 7h" } },
    {
      holds: { CO: "Ac Jd" },
      luck: "Ace-jack, and the jack was the first card off. If it went in before the flop you were ahead when it did. If you called one or two bets after it, so would anybody.",
    },
  ],
};

/** Three-handed, the first straddle is the button's: last to act on every street. */
const lastWord: StackSetup = {
  id: "straddle-last-word",
  title: "The one straddle that gets the best seat",
  level: 2,
  tests: ["straddle", "position", "pot-odds"],
  spot: {
    id: "stack.straddle-last-word",
    players: 3,
    hero: "BTN",
    cards: "Qc 9c",
    villains: {
      BB: { type: "reg", notes: "Raises the straddle nearly every time the small blind folds." },
    },
    line: { pre: "BTN straddle, SB fold, BB raise 12" },
  },
  holds: { BB: "Ad 7d" },
  runout: "Qh 6s 3d Tc 2h",
  coach: {
    about:
      "At a full table the straddle goes in from the worst seat. Three-handed it's yours on the button, so you act last before the flop and last on every street after it. The big blind has raised, and it's $8 more to play queen-nine suited with the best seat in the house.",
    plan: "Call, or re-raise to about $36. If you pair the queen, bet it or call with it for two streets, and don't build the pot for a third with a nine next to it. If you miss, one small bet when they check is enough.",
    streets: {
      pre: {
        they: "They've been at this all night: around a quarter of the deck, and more when they're bored. Any ace, any pair, two big cards, suited connectors.",
        want: "A flop, in position, at this price. Or their $12 right now.",
        choices: [
          {
            act: "call",
            facing: "bet",
            grade: "strong",
            say: "$8 to win $17 needs about one time in three. Queen-nine suited has about four in ten against what they raise, and you get to act last with it.",
          },
          {
            act: "raise",
            facing: "bet",
            to: [28, 46],
            grade: "strong",
            say: "Good too, against somebody who raises this often: most of it can't call $36. When they do call, you've still got the seat and a hand that makes straights and flushes.",
          },
          {
            act: "raise",
            facing: "bet",
            say: "Too little and they call with everything. Too much and you're risking a stack to win $17, and only the good hands look at it.",
          },
          {
            act: "fold",
            facing: "bet",
            grade: "leak",
            say: "In the big blind of a full table, this is close. On the button for $8, with one person to beat who raises every time, it's giving the straddle away.",
          },
          {
            act: "fold",
            facing: "raise",
            grade: "strong",
            say: "You had a go and they've got one of the real ones. Queen-nine doesn't play for stacks.",
          },
          {
            act: "call",
            facing: "raise",
            say: "Only if it's small. A third raise is a much better hand than the first one was, and yours didn't change.",
          },
          {
            act: "raise",
            grade: "leak",
            say: "They've told you twice. All in with queen-high is for people who fold, and they've stopped.",
          },
        ],
      },
      flop: {
        they: "Mostly nothing: ace-high, king-high, little pairs. A better queen is there, about one hand in twelve. They'll bet a lot of it, because they raised and that's what raisers do.",
        want: "Two bets from hands that can't beat a queen.",
        choices: [
          {
            act: "check",
            grade: "fine",
            say: "Not much can hurt you, and they may bet the turn. But sixes and ace-high were good for a small call now, and they won't be later.",
          },
          {
            act: "bet",
            size: [0.2, 1.1],
            grade: "strong",
            say: "They checked and you've got top pair. A small pair looks you up, and ace-high might.",
          },
          {
            act: "bet",
            say: "It mostly folds everything you're beating. A nine for a kicker wants smaller pots than this.",
          },
          {
            act: "call",
            facing: "bet",
            grade: "strong",
            say: "You're ahead of most of what bets here, and nothing scary is coming. Let them bet again.",
          },
          {
            act: "raise",
            facing: "bet",
            grade: "fine",
            say: "You're usually ahead when you do it and not so often when it's called. Calling keeps ace-seven in.",
          },
          {
            act: "fold",
            facing: "bet",
            grade: "leak",
            say: "Top pair against somebody who bets because it's their turn. This is the flop you called for.",
          },
          {
            act: "call",
            say: "They check-raised or came back over you. Regs do that with draws, and there's hardly a draw out there. One call if it's cheap.",
          },
          {
            act: "fold",
            say: "After a raise, fine. On a board this dry it's a good queen or a set more than it's a mood.",
          },
          { act: "raise", say: "One pair, nine kicker, for everything? Call or fold." },
        ],
      },
      turn: {
        they: "If they've bet twice, a queen, a ten with something, or a draw that the ten gave them. If they've slowed down, ace-high and little pairs.",
        want: "The second bet of the two. It doesn't matter who makes it.",
        choices: [
          {
            act: "check",
            grade: "fine",
            say: "It keeps the pot the right size for a nine kicker. If nobody's bet yet, though, you're owed one.",
          },
          {
            act: "bet",
            size: [0.25, 1.1],
            grade: "strong",
            say: "Half the pot or so. Sixes and tens call, and king-jack pays for the card it needs.",
          },
          {
            act: "bet",
            say: "Better queens love this and tens don't. Half would have kept them all.",
          },
          {
            act: "call",
            facing: "bet",
            grade: "strong",
            say: "Still ahead of plenty: tens, king-jack, ace-high having a second go. See the river before you worry.",
          },
          {
            act: "raise",
            say: "You'd fold out the tens and the draws and keep the good queens. They're doing the betting, let them.",
          },
          {
            act: "fold",
            facing: "bet",
            grade: "fine",
            say: "A bit soon against this person. Against somebody who only bets twice with a real hand it would be right.",
          },
          {
            act: "call",
            say: "After a raise, only at a very good price. Queen-nine isn't top of anybody's list.",
          },
          {
            act: "fold",
            say: "They raised the turn. That's a better hand than yours most of the time.",
          },
        ],
      },
      river: {
        they: "Queens and tens if a lot has gone in, small pairs and ace-high if it hasn't, and straight draws that never came.",
        want: "A cheap end to it, or one last small one from a ten.",
        choices: [
          {
            act: "check",
            grade: "strong",
            say: "Two streets was the plan. A pair of queens wins most of the hands that get here.",
          },
          {
            act: "bet",
            size: [0.2, 0.7],
            say: "Good if there's only been one bet so far: tens and sixes have a look. After two, count the better queens that call before you put it out.",
          },
          { act: "bet", say: "Big with a nine kicker gets called by the queens that beat it." },
          {
            act: "call",
            facing: "bet",
            say: "A normal bet, yes: the draws missed, and this one raised with half of nothing in the first place. A very big one is a better queen or better.",
          },
          {
            act: "fold",
            say: "To something big, or to a raise, fine. To an ordinary bet you've got too good a hand for this opponent.",
          },
          { act: "raise", say: "Worse hands fold and better ones don't." },
          { act: "call", say: "They raised the river. If it isn't nearly free, let it go." },
        ],
      },
    },
    whatIf: [
      {
        ask: "What if there were six of you, and you'd straddled from under the gun?",
        think:
          "Then you'd be first to act after the flop, not last. Same $8, same price, and queen-nine suited is a shrug: call against somebody who raises this wide, and fold when it's a tight one. The number of people decides which straddle you're posting.",
      },
      {
        ask: "What if you have [Qc 4d]?",
        think:
          "Fold, or call if they really do raise every time. You've lost the straights, the flushes and the kicker, so all that's left is the seat. The $4 you posted isn't a reason. It's in the pot, and the pot already counted it when you worked out the price.",
      },
    ],
  },
  again: [
    { holds: { BB: "Kd Jd" } },
    {
      holds: { BB: "Ah Qd" },
      luck: "They had a queen with an ace next to it. That's the hand queen-nine pays, and it's why the plan was two streets and not three. You'll meet it now and then. The rest of the time they had ace-seven.",
    },
  ],
};

/** The straddle makes the pot big and the stacks short: top pair goes all the way. */
const shortByFlop: StackSetup = {
  id: "straddle-top-pair-whale",
  title: "The straddle already did half the work",
  level: 1,
  tests: ["spr", "straddle", "whale", "value-bet"],
  spot: {
    id: "stack.straddle-top-pair-whale",
    hero: "CO",
    cards: "Kh Js",
    stack: 160,
    villains: {
      UTG: { type: "whale", notes: "Straddles every chance they get and hasn't folded one yet." },
    },
    line: {
      pre: "UTG straddle, HJ fold, CO raise 16, BTN fold, SB fold, BB fold, UTG call",
      flop: { cards: "Kd 8c 3h", acts: "UTG check" },
    },
  },
  holds: { UTG: "8d 6d" },
  runout: "Kd 8c 3h 5s Qc",
  coach: {
    about:
      "Top pair, a decent kicker, and somebody who won't fold their own straddle. Because of that $4, there's $35 in the middle on the flop and $144 behind: about four pots. Without it there'd be seven or so, and you'd be wondering whether a jack kicker was up to it.",
    plan: "Bet all three streets, two-thirds of the pot or more each time, and it all goes in without a strange-looking bet anywhere. If they raise, you're not going anywhere at this depth either.",
    streets: {
      flop: {
        they: "Nearly half the deck: eights, threes, pocket pairs, ace-high, and plenty that missed and might stay to be sociable. A better king is about one hand in thirty.",
        want: "The first of three bets, while an eight still likes itself.",
        choices: [
          {
            act: "check",
            grade: "leak",
            say: "There's no draw to be scared of, true. There's also a person who pays for all three streets, and you've just given one away.",
          },
          {
            act: "bet",
            size: [0, 0.45],
            grade: "fine",
            say: "They call. Then you need two big bets to finish the job, where three ordinary ones would have done it.",
          },
          {
            act: "bet",
            grade: "strong",
            say: "$25 or $35, and the same hands call either. Now the turn bet is a real one and the river is what's left.",
          },
          {
            act: "raise",
            grade: "strong",
            say: "They've come over the top and there are only about four pots to play for. Eights do this when they're this person's eights. Get it in.",
          },
          {
            act: "call",
            grade: "strong",
            say: "Fine. The rest goes in on the next two streets, and you've kept the silly raises in.",
          },
          {
            act: "fold",
            grade: "leak",
            say: "Top pair, four pots deep, against somebody who hasn't folded a straddle. They'd need to have it nearly every time.",
          },
        ],
      },
      turn: {
        they: "The same pairs. A five didn't frighten anybody or help more than a few.",
        want: "The bet that leaves an easy one for the river.",
        choices: [
          {
            act: "check",
            grade: "leak",
            say: "An eight was calling again. They don't need a reason and you didn't give them the chance.",
          },
          {
            act: "bet",
            size: [0, 0.45],
            grade: "fine",
            say: "Paid, and light. What's left is going to look big next to it.",
          },
          {
            act: "bet",
            grade: "strong",
            say: "Two-thirds of the pot, the pot, or all of it. An eight calls them all, and there isn't much further to go.",
          },
          {
            act: "raise",
            grade: "strong",
            say: "They've bet into you and there's not much behind. Put it in while they like their hand.",
          },
          { act: "call", grade: "strong", say: "Good. The last of it can go in on the river." },
          {
            act: "fold",
            say: "With this much already in, it takes a very big raise and a very strong feeling. Mostly you're just paying them to be loud.",
          },
        ],
      },
      river: {
        they: "Eights, threes, a queen that just got there, ace-high out of loyalty. Two pair now and then.",
        want: "The rest of it.",
        choices: [
          {
            act: "check",
            grade: "fine",
            say: "The queen gave a few of them something. It didn't give it to the eights, and the eights were calling.",
          },
          {
            act: "bet",
            size: [0, 0.35],
            grade: "fine",
            say: "They call this and they'd have called more. If it's all you had left, that's another matter.",
          },
          {
            act: "bet",
            grade: "strong",
            say: "What's left, or most of it. You picked this size on the flop. All you're doing now is finishing.",
          },
          {
            act: "call",
            grade: "strong",
            say: "Yes. The pot's big, your stack isn't, and this person bets the end with eights as well as with queens up.",
          },
          {
            act: "raise",
            say: "If there's a little left, sure. If there's a lot, a call wins against the same hands.",
          },
          {
            act: "fold",
            say: "Only if the pot somehow stayed small and the bet's enormous.",
          },
        ],
      },
    },
    whatIf: [
      {
        ask: "What if you both had $400?",
        think:
          "That's 100 straddles, a normal deep game again. Three bets are still fine against this person. What changes is a raise: with $384 behind, when even a whale wants all of it, king-jack isn't what they were hoping you had.",
      },
      {
        ask: "What if it's the nit who straddled, because everybody made them?",
        think:
          "A nit who calls $16 out of a straddle has a proper hand, not a loyal one. Bet once, about half the pot, and slow down if it's called. The stacks are just as short. The person isn't just as generous.",
      },
    ],
  },
  again: [
    { holds: { UTG: "Ac 3c" } },
    {
      holds: { UTG: "Qh 8h" },
      runout: "Kd 8c 3h 5s Qd",
      luck: "They had an eight all along and the last card gave them a queen to go with it. You got the money in as a big favourite on the flop and the turn. Five cards in the deck did this, and you'd bet into them again.",
    },
  ],
};

/** Two straddles: small pairs need stacks behind them, and there aren't any. */
const doubleFives: StackSetup = {
  id: "straddle-double-fives",
  title: "Two straddles and no room for fives",
  level: 2,
  tests: ["set-mining", "straddle-depth", "nit"],
  spot: {
    id: "stack.straddle-double-fives",
    players: 8,
    hero: "BTN",
    cards: "5h 5c",
    villains: {
      LJ: { type: "nit", notes: "Has folded to every straddle for two hours, until this one." },
    },
    line: { pre: "UTG straddle, UTG1 straddle, LJ raise 28, HJ fold, CO fold" },
  },
  holds: { LJ: "Ks Kc" },
  runout: "Qd 9h 4c 2s 5d",
  coach: {
    about:
      "At $1/$2, $200 behind and a small pair is a nice cheap look for a set. Then two people straddled, it's $8 to play, and the nit has made it $28. It's the same pair and the same stack. The look now costs a seventh of everything you've got.",
    plan: "Fold. A call isn't a disaster, it just doesn't quite pay for itself. If you did call, it's a five or nothing: without one, you're done at the first real bet.",
    streets: {
      pre: {
        they: "Somebody who's folded to every straddle all night doesn't pick this one with ace-ten. Big pairs, ace-king, ace-queen, and maybe tens and nines.",
        want: "To be paid about seven and a half times what the look costs, each time a five comes. That's $210.",
        choices: [
          {
            act: "fold",
            grade: "strong",
            say: "There's $43 in the middle and $172 behind you if you call. Put together that's $215, so you'd need all of it, every time you flop a five, to come out level. They'll have ace-king that missed for some of those.",
          },
          {
            act: "call",
            grade: "fine",
            say: "It's what you'd do for $10 with $300 behind, and there it's right. Here it's $28 with $172, and it comes out a few dollars short. The odds of a five haven't changed. What's behind it has.",
          },
          {
            act: "raise",
            grade: "leak",
            say: "You're asking the tightest person here to fold the only hand they've liked in two hours. The ones who call have you crushed or are flipping.",
          },
        ],
      },
      flop: {
        they: "The same short list. A queen doesn't help kings and doesn't scare them either.",
        want: "A five. Without it, the door.",
        choices: [
          {
            act: "check",
            grade: "strong",
            say: "They've checked, so take the free card. It's the only cheap one you'll see.",
          },
          {
            act: "bet",
            say: "Their check might be ace-king giving up. It might also be kings being slow. One small try is the most this is worth, and it has to be against the first kind.",
          },
          {
            act: "fold",
            grade: "strong",
            say: "You paid for a five and it didn't come. That's most of the time.",
          },
          {
            act: "call",
            grade: "leak",
            say: "Two cards in the deck help you. The $28 was too much for five chances at it, and this is more for fewer.",
          },
          { act: "raise", grade: "leak", say: "A nit bet a flop. Let them have it." },
        ],
      },
      turn: {
        they: "If they're betting, a big pair. If they've checked twice, ace-king or a pair under the queen.",
        want: "Another free one.",
        choices: [
          { act: "check", grade: "strong", say: "Fine. You beat ace-king, and it hasn't bet." },
          {
            act: "bet",
            say: "After two checks it can win it. Keep it to half the pot: if they call, they've got a pair and you're finished.",
          },
          { act: "fold", grade: "strong", say: "Right. Nothing's changed except the price." },
          { act: "call", grade: "leak", say: "Two cards out of forty-six. No." },
          {
            act: "raise",
            grade: "leak",
            say: "They don't fold the pair they waited two hours for.",
          },
        ],
      },
      river: {
        they: "What they had before the flop.",
        want: "With the five, whatever's left. Without it, to see it for nothing.",
        choices: [
          { act: "check", say: "With the set, you've let kings off. Without it, right." },
          {
            act: "bet",
            say: "With the set, all of it: a big pair calls. With a bare pair of fives, no worse hand does.",
          },
          { act: "raise", say: "With the set, everything. Otherwise no." },
          { act: "call", say: "With the set, raise if there's anything left to raise." },
          { act: "fold", say: "Without the five, yes. With it, look again." },
        ],
      },
    },
    luck: "The five came on the river, and the nit had kings. You'd have needed to pay for the flop and the turn to be there when it did, with nothing but fives. Nobody gets there honestly.",
    whatIf: [
      {
        ask: "What if everybody has $600?",
        think:
          "Now it's an easy call. The look still costs $28, and there's $572 behind it to win from somebody who doesn't fold kings. Count your stack in what it costs to play the hand. That's the only number that means anything.",
      },
      {
        ask: "What if it's the maniac making it $28?",
        think:
          "Then a five isn't the only way to win. A pair of fives is a bit better than even money against what they raise, and you're last to act. Call, or shove and take the $43. The stack's just as short, and the list is a lot longer.",
      },
    ],
  },
  again: [
    { holds: { LJ: "As Kd" }, runout: "Qd 9h 4c 2s 7d" },
    { holds: { LJ: "Jd Js" }, runout: "Qd 9h 4c 2s 8d" },
  ],
};

/** Three people limp in behind a straddle, and nobody's hand is worth defending. */
const deadMoney: StackSetup = {
  id: "straddle-dead-money",
  title: "Nineteen dollars and nobody minding it",
  level: 2,
  tests: ["squeeze", "straddle", "limp", "commitment"],
  spot: {
    id: "stack.straddle-dead-money",
    hero: "SB",
    cards: "Ah Ks",
    villains: {
      HJ: {
        type: "rec",
        notes: "Limps for the straddle, folds when somebody makes it real money.",
      },
      CO: { type: "station" },
      BTN: { type: "whale" },
    },
    line: { pre: "UTG straddle, HJ call, CO call, BTN call" },
  },
  holds: { HJ: "Js 8s", CO: "Qd 9d", BTN: "Ac 6d" },
  runout: "Ad 9s 4c 7h 2c",
  coach: {
    about:
      "One straddle and three limps, and there's $19 out there before anybody's shown any interest. You've got ace-king in the worst seat at the table. Putting in $3 to see a flop with five others is how a big hand turns into one pair and a guess.",
    plan: "Make it big, $32 to $50. You'll often win the $19 on the spot. When you're called, there's one or two people, worse aces among them, and only a pot or two behind. Hit, and it goes in. Miss, and it's one small bet at most.",
    streets: {
      pre: {
        they: "Three people who'd have raised with a big hand and didn't. Small pairs, suited cards, weak aces, king-something. Behind them, the big blind and the straddle, with two random cards each.",
        want: "The $19, or one of them along with ace-six.",
        choices: [
          {
            act: "raise",
            to: [28, 60],
            grade: "strong",
            say: "Everybody's got a reason to look, so it has to be a real number. Worse aces call it, which is what you want. The rest leave $4 each behind.",
          },
          {
            act: "raise",
            to: [8, 28],
            grade: "fine",
            say: "The number would be fine without the straddle. With it, you've raised to a few times the bet and everybody's already got one in. You'll get two or three callers, and you're first to act.",
          },
          {
            act: "raise",
            grade: "fine",
            say: "It wins the $19 a lot, and ace-king doesn't mind being called by small pairs. But ace-six folds to this and pays $40, and you'd rather have ace-six.",
          },
          {
            act: "call",
            grade: "fine",
            say: "$3 to win $19 is a price anybody would take. You'll flop a pair one time in three, against five people, out of position, and then you'll wonder which of them made two pair.",
          },
          { act: "fold", grade: "leak", say: "Ace-king, for $3." },
        ],
      },
      flop: {
        they: "If you raised and got called: weak aces, middling pairs, a nine. If you just completed, it could be anything, and there are a lot of anythings.",
        want: "With an ace this good: the rest of the money from a worse one.",
        choices: [
          {
            act: "check",
            say: "In a raised pot, no: the station and the whale call, they don't bet it for you. In a crowd you only limped with, a check is all right if you mean to raise.",
          },
          {
            act: "bet",
            size: [0, 0.4],
            grade: "fine",
            say: "Called by any ace and any nine. They'd have paid more for the same look.",
          },
          {
            act: "bet",
            grade: "strong",
            say: "Top pair, top kicker, on a board with nothing to draw to. Weak aces think they've won. Two-thirds of the pot and up.",
          },
          {
            act: "call",
            say: "In a big pot there isn't much behind, so you're staying. In a small one, a raise from the station is two pair or better a lot of the time.",
          },
          {
            act: "raise",
            say: "If the pot's already big, get it in: weak aces go broke here. If you only limped, calling is enough until you know who it is.",
          },
          {
            act: "fold",
            say: "Not in a raised pot at this depth. In a limped one, to a big raise from the station, it's reasonable.",
          },
        ],
      },
      turn: {
        they: "Aces that haven't noticed their kicker, a nine, a pocket pair being brave.",
        want: "What's left, in the middle.",
        choices: [
          {
            act: "check",
            grade: "fine",
            say: "You're nearly always ahead of a caller here, so it isn't dangerous. It's a street an ace-six would have paid for.",
          },
          {
            act: "bet",
            grade: "strong",
            say: "Half the pot or more. In the raised pot that's most of what's left, and an ace isn't folding for it.",
          },
          {
            act: "call",
            say: "In a big pot, yes. If the pot's small and the station has started betting, look at the price first.",
          },
          {
            act: "raise",
            say: "Over the whale's bet, good. Over the station's, you're raising into the hands they bet.",
          },
          {
            act: "fold",
            say: "With a third of your stack in there already, no. In a small pot, to a big bet from the station, it's allowed.",
          },
        ],
      },
      river: {
        they: "An ace, mostly, with a card next to it that isn't a king.",
        want: "One last bet from it.",
        choices: [
          {
            act: "check",
            grade: "fine",
            say: "You win nearly all of these. You'd have won a bit more.",
          },
          {
            act: "bet",
            grade: "strong",
            say: "The rest of it, or most. They've got top pair. They think that's the end of the question.",
          },
          {
            act: "call",
            say: "The whale's bet, yes. The station's, only if there isn't much of it.",
          },
          { act: "raise", say: "If it's the last few dollars, go on. Otherwise a call is plenty." },
          {
            act: "fold",
            say: "To a big raise in a pot that stayed small, all right. Otherwise you've got the best ace there is.",
          },
        ],
      },
    },
    whatIf: [
      {
        ask: "What if you have [7h 6h] in the same seat?",
        think:
          "Complete for $3 and hope. The $19 is just as tempting, but somebody in a group this loose calls you, and then you're first to act with seven-high in a $100 pot. A squeeze wants a hand that's happy to be called.",
      },
      {
        ask: "What if everybody has $90?",
        think:
          "All in. There's $19 to win, $90 is a bit over twenty straddles, and small pairs and worse aces talk themselves into it. You don't need to see a flop, and it saves you from playing one out of position.",
      },
    ],
  },
  again: [
    { holds: { HJ: "Jh Th", CO: "9h 8h", BTN: "As 5d" }, runout: "Ad 9s 4c Jc 2c" },
    {
      holds: { HJ: "6s 5s", CO: "Kd 8d", BTN: "9d 4d" },
      luck: "Nine-four, from the button, for a big raise, and it flopped both of them. That's the whale's whole game: it does this once an hour and pays for it the rest of the night. You'd raise again and you'd bet again.",
    },
  ],
};

export const STRADDLES: StackSetup[] = [
  freeLook,
  thirtyStraddles,
  lastWord,
  shortByFlop,
  doubleFives,
  deadMoney,
];

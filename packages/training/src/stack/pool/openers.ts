/** The first ten. They're the standard: read a couple before you write one. */
import type { StackSetup } from "../types";

const stationAceQueen: StackSetup = {
  id: "station-ace-queen",
  title: "Three bets into someone who can't fold",
  level: 1,
  tests: ["value-bet", "station", "inelastic"],
  spot: {
    id: "stack.station-ace-queen",
    hero: "HJ",
    cards: "Ah Qh",
    villains: {
      BB: {
        type: "station",
        notes:
          "Showed down third pair twice in the last hour. One of them had called a pot-sized bet.",
      },
    },
    line: { pre: "HJ raise 10, BB call", flop: { cards: "Qd 8s 3c", acts: "BB check" } },
  },
  holds: { BB: "9d 8d" },
  runout: "Qd 8s 3c 5h Jc",
  coach: {
    about:
      "Top pair, best kicker, and the person across from you calls with any pair for any amount. So there are two questions. How much can you get them to put in? And can you let it go the one time they raise?",
    plan: "Bet all three streets, and bet them big: about the pot on the flop, about the pot again on the turn, and whatever's left on the river. $190 goes in quicker than it looks. If they raise anywhere along the way, you're done with the hand.",
    streets: {
      flop: {
        they: "Nearly anything. They called from the big blind with every suited card and most things with a face on it. About a third of that has a pair here, and the pair is usually the eight or something under it, not the queen.",
        want: "Calls. Every pair and every gutshot is staying, and you're miles ahead of nearly all of it.",
        choices: [
          {
            act: "check",
            grade: "leak",
            say: "A check skips a street with somebody who pays on every street. There's no trap to set: they were going to call.",
          },
          {
            act: "bet",
            size: [0, 0.45],
            grade: "fine",
            say: "It gets called by everything, and so would twice as much. The small bet costs you now and again later, because the next two bets grow out of this pot.",
          },
          {
            act: "bet",
            grade: "strong",
            say: "A pair of eights calls this the way it would have called half as much. Now the pot's big enough for the turn and river to matter.",
          },
          {
            act: "call",
            say: "They don't raise to see where they're at. Two pair or a set is most of it, and one more card rarely gets you out in front.",
          },
          {
            act: "fold",
            facing: "raise",
            grade: "strong",
            say: "It hurts with a hand this good, and it's right. Someone who only calls has stopped only calling.",
          },
          {
            act: "raise",
            grade: "leak",
            say: "You're building a pot against the few hands that beat you. Everything you were ahead of just called.",
          },
        ],
      },
      turn: {
        they: "Still mostly one pair, and mostly a worse one. Calling a bet told you they liked something. It didn't tell you they liked it much.",
        want: "Another big one in. The five changes nothing you were worried about.",
        choices: [
          {
            act: "check",
            grade: "leak",
            say: "The hands that pay you haven't gone anywhere. A free card is a present for a pair of eights with five ways to improve.",
          },
          {
            act: "bet",
            size: [0, 0.45],
            grade: "fine",
            say: "Money in, just less than was on offer. Ask what this size keeps in that a bigger one loses. Against this person, close to nothing.",
          },
          {
            act: "bet",
            grade: "strong",
            say: "Same hands, same call, more dollars. This is the bet that sets up the last one.",
          },
          {
            act: "call",
            facing: "bet",
            grade: "strong",
            say: "When they bet into you it's a real hand more often than not, but top pair with an ace is still ahead of enough of it to look at a river. Raising only folds out what you beat.",
          },
          {
            act: "call",
            facing: "raise",
            grade: "leak",
            say: "Two pair and sets, near enough, and there's another bet coming on the river. The price is good. Your hand isn't.",
          },
          {
            act: "fold",
            facing: "raise",
            grade: "strong",
            say: "The cheapest information in the building. They told you, so take it and go.",
          },
          {
            act: "fold",
            facing: "bet",
            grade: "fine",
            say: "A bit early. Respect the bet, but one call here is fine, and a check from them on the river tells you a lot.",
          },
          {
            act: "raise",
            grade: "leak",
            say: "Who calls a raise that you beat? You've turned a hand that wants calls into one that hopes for folds, against somebody who doesn't.",
          },
        ],
      },
      river: {
        they: "If they've called and checked, they still have that pair and still want to see. If they've woken up and bet, it's a very different range: two pair, a set, the straight that got there.",
        want: "One more call from a pair that's never been folded in its life.",
        choices: [
          {
            act: "check",
            grade: "leak",
            say: "You win what's there and miss the easiest bet of the hand. A pair of eights calls because you might have ace-king.",
          },
          {
            act: "bet",
            size: [0, 0.4],
            grade: "fine",
            say: "Called, and it always would have been. The river is where the pot's biggest, so it's the worst street to be shy on.",
          },
          {
            act: "bet",
            grade: "strong",
            say: "Pick the biggest number you can say with a straight face. They're not weighing it up. They have a pair.",
          },
          {
            act: "call",
            facing: "bet",
            say: "You're paying to see a hand they'd have checked if it were one pair. Now and then it's a queen with a bad kicker, which isn't often enough.",
          },
          {
            act: "call",
            facing: "raise",
            grade: "leak",
            say: "This person hasn't raised without the goods since you sat down. The pot being big doesn't make your queen any better.",
          },
          {
            act: "fold",
            grade: "strong",
            say: "Everything they'd call with, they'd have called with. A bet or a raise from a station on the river is the top of what they can have.",
          },
          {
            act: "raise",
            grade: "leak",
            say: "Nothing worse than yours pays off a raise after betting the river, not even here.",
          },
        ],
      },
    },
    whatIf: [
      {
        ask: "What if it's the nit in the big blind?",
        think:
          "The flop bet is fine and gets smaller. Second pair folds to a real turn bet, so the hands paying you on the turn are queens, and there aren't many left when you hold one. Two streets, and be ready to stop.",
      },
      {
        ask: "What if you have [9h 8h] here instead of ace-queen?",
        think:
          "Second pair is a bet against this person. You beat plenty that calls: threes, fives, pocket pairs, ace-high out of spite. Go smaller, about half the pot, twice, and be happy with a cheap river.",
      },
    ],
  },
  again: [
    { holds: { BB: "Qs 7s" }, runout: "Qd 8s 3c 5h 2d" },
    {
      holds: { BB: "Tc 9c" },
      runout: "Qd 8s 3c 5h Jc",
      luck: "The jack filled their straight. Betting the flop and turn was right, and so is folding if they come to life on the river. They paid too much to get there, and today they got there.",
    },
  ],
};

const nitTurnRaise: StackSetup = {
  id: "nit-turn-raise",
  title: "Kings, and a nit who raises the turn",
  level: 1,
  tests: ["nit", "overpair", "commitment"],
  spot: {
    id: "stack.nit-turn-raise",
    hero: "HJ",
    cards: "Kd Kc",
    villains: {
      BTN: { type: "nit", notes: "Has played three hands since dinner and won all three." },
    },
    line: {
      pre: "HJ raise 10, BTN call",
      flop: { cards: "Js 7d 2c", acts: "HJ bet 15, BTN call" },
      turn: { card: "4h", acts: "HJ bet 35, BTN raise 95" },
    },
  },
  holds: { BTN: "7s 7c" },
  runout: "Js 7d 2c 4h Qh",
  coach: {
    about:
      "You bet your kings the way anybody would. Then the quietest person at the table raised the turn. Kings are still a lovely hand, just not the hand this is about any more.",
    plan: "Fold. You've put in $60 and that's the end of it. Calling isn't the careful middle road either: there's $80 behind and it's coming on the river.",
    streets: {
      turn: {
        they: "Go through what a nit calls with before the flop and calls again on jack-seven-deuce. Ace-jack, tens, maybe queens. None of those raise here. Jacks, sevens and deuces do, and there are nine ways to have those.",
        want: "To lose the least. You're not trying to win this pot, you're trying not to pay for it twice.",
        choices: [
          {
            act: "fold",
            grade: "strong",
            say: "You'd do it with a pair of fives and not think about it. Against a set, kings are a pair of fives with two outs.",
          },
          {
            act: "call",
            grade: "leak",
            say: "$60 into $183 looks like a price: you need to be good about one time in four. So for every three sets they'd need to show up with a worse hand once. This person? And the river costs another $80.",
          },
          {
            act: "raise",
            grade: "leak",
            say: "All in gets called by the hands that beat you and folded by the hands that don't exist.",
          },
        ],
      },
      river: {
        they: "The same nine ways to have a set. Nothing on the river changes a hand that was already made.",
        want: "A miracle king, or a free showdown. If neither turns up, stop.",
        choices: [
          {
            act: "check",
            grade: "strong",
            say: "Right. There's nothing worse that calls a bet, and a check at least gives them the chance to do you a favour.",
          },
          {
            act: "bet",
            grade: "leak",
            say: "A bluff with a hand that isn't a bluff, into a hand that isn't folding.",
          },
          {
            act: "fold",
            grade: "strong",
            say: "Calling the turn was the expensive part. Don't let it talk you into the rest.",
          },
          {
            act: "call",
            grade: "leak",
            say: "\"I've come this far\" is a reason to finish a sandwich. They raised the turn and bet the river, and they've played three hands since dinner.",
          },
          {
            act: "raise",
            grade: "leak",
            say: "There's no worse hand left in the building.",
          },
        ],
      },
    },
    whatIf: [
      {
        ask: "What if it's the maniac who raises?",
        think:
          "Same cards, same bet, different hand. A maniac raises here with draws, a jack, and a bad mood. Now kings are ahead of most of it. Call, let them fire the river, and call that too.",
      },
      {
        ask: "What if you'd both started with $90?",
        think:
          "You'd have $30 left to call and over $150 in the middle. A nit puts the last $30 in with ace-jack and queens too, and you only need to be good one time in six. Call. The fold in the real hand is there because there's still a stack to save.",
      },
    ],
  },
  again: [{ holds: { BTN: "2s 2h" } }, { holds: { BTN: "Jh Jd" } }],
};

const maniacTopPair: StackSetup = {
  id: "maniac-top-pair",
  title: "Let them do the betting",
  level: 2,
  tests: ["giving-rope", "maniac", "bluff-catcher"],
  spot: {
    id: "stack.maniac-top-pair",
    hero: "BB",
    cards: "Kc Jd",
    villains: {
      BTN: {
        type: "maniac",
        tendencies: ["barrels-too-much"],
        notes: "Bet all three streets last orbit and turned over jack-high.",
      },
    },
    line: { pre: "BTN raise 10, BB call", flop: { cards: "Ks 8d 4c", acts: "" } },
  },
  holds: { BTN: "Qh Th" },
  runout: "Ks 8d 4c 9h 2s",
  coach: {
    about:
      "You flopped top pair against the one person at the table who does your betting for you. The job isn't getting money in. It's staying out of the way while they do it, and then not folding.",
    plan: "Check and call, all three streets, and decide that now, while it's cheap to be brave. If they check one back, bet the river yourself: they've run out of streets to do it for you.",
    streets: {
      flop: {
        they: "Two cards, more or less. They raise about half of what they're dealt from the button, and most of that has missed a king, an eight and a four.",
        want: "Their bluffs in the pot. A hand like queen-ten puts in $14 if you check and nothing at all if you bet.",
        choices: [
          {
            act: "check",
            grade: "strong",
            say: "They bet this flop nearly every time it's checked to them. You're letting the worst hands they have put money in.",
          },
          {
            act: "bet",
            grade: "fine",
            say: "It's a good hand and betting it isn't a crime. But look at who leaves: all the nothing, which was about to start spending.",
          },
          {
            act: "call",
            grade: "strong",
            say: "That's the plan. Same face, same speed.",
          },
          {
            act: "raise",
            facing: "bet",
            grade: "fine",
            say: "A raise is the one thing that stops them. You win a small pot from the hands that were going to give you a big one.",
          },
          {
            act: "raise",
            facing: "raise",
            say: "It gets the money in against their draws and worse kings, and folds everything else they'd have kept betting.",
          },
          {
            act: "fold",
            grade: "leak",
            say: "Top pair, to one bet, from someone who bets because it's their turn. If this folds, what are you waiting for?",
          },
        ],
      },
      turn: {
        they: "Much the same mess. Most people who bluff once are resting by now. This one's getting comfortable.",
        want: "Another bet from them. Top pair is miles ahead of what's firing here.",
        choices: [
          {
            act: "check",
            grade: "strong",
            say: "Give them the lead again. If they do check behind, no harm done: you'll bet the river.",
          },
          {
            act: "bet",
            say: "Taking over has its place when they've gone quiet. After they've been betting, it mostly tells the bluffs to stop.",
          },
          {
            act: "call",
            grade: "strong",
            say: "The second bet feels heavier. It's the same hands with a bigger number on.",
          },
          {
            act: "raise",
            facing: "bet",
            grade: "fine",
            say: "You're usually ahead, so it isn't terrible. It just ends the story a chapter before the good part.",
          },
          {
            act: "raise",
            facing: "raise",
            say: "They can have it, too. If you were ever going to put the rest in with one pair, this is the person, but calling keeps their bluffs alive.",
          },
          {
            act: "fold",
            grade: "leak",
            say: "This is the fold they make their living from. You wait an hour for a hand that beats a maniac and then let go of it on the turn.",
          },
        ],
      },
      river: {
        they: "Good hands now and then, because they get dealt those as often as you do. Alongside them, a lot of queen-high that ran out of road.",
        want: "To get to the end with your nerve intact.",
        choices: [
          {
            act: "check",
            say: "If they've bet the whole way, check again: let them finish. If the last street went check, check, they may be done, and then your king should bet for itself.",
          },
          {
            act: "bet",
            say: "Good if they went quiet on the turn: eights, nines and ace-high get curious. If they've been betting all along, you've just cut off the last bluff.",
          },
          {
            act: "call",
            facing: "bet",
            grade: "strong",
            say: "You decided this on the flop. They'll show you a set now and then and it'll sting. Over ten of these you're well in front.",
          },
          {
            act: "call",
            facing: "raise",
            say: "Even a maniac's river raise is usually a hand. Usually. You've seen what they turn over.",
          },
          {
            act: "fold",
            facing: "bet",
            grade: "leak",
            say: "You called twice to get here and folded to the bet you were calling for. That's the most expensive way to play it.",
          },
          {
            act: "fold",
            facing: "raise",
            say: "This one's allowed. River raises are the most honest thing a maniac does.",
          },
          {
            act: "raise",
            grade: "leak",
            say: "The bluffs fold and the good hands don't. Just call.",
          },
        ],
      },
    },
    whatIf: [
      {
        ask: "What if you have [8h 7h], second pair?",
        think:
          "Still a call on the flop and nearly always on the turn. By a big river bet you're beating the same bluffs that king-jack beats, only a few worse kings fewer. Close, and not the hero call it feels like.",
      },
      {
        ask: "What if they check the flop back?",
        think:
          "Then read it for what it is: weak, bored, or once in a while a monster on its best behaviour. Bet the turn yourself. The free betting is over, so your king has to go to work.",
      },
    ],
  },
  again: [
    { holds: { BTN: "6d 5d" }, runout: "Ks 8d 4c 2h Tc" },
    {
      holds: { BTN: "Kh 8h" },
      luck: "Today they had it. Kings and eights, from the person who had jack-high last orbit. Calling down still makes money against everything they'd play this way, and one bad showdown doesn't change who they are.",
    },
  ],
};

const recMissedDraw: StackSetup = {
  id: "rec-missed-draw",
  title: "The size that makes them fold",
  level: 3,
  tests: ["bluff", "elastic", "rec"],
  spot: {
    id: "stack.rec-missed-draw",
    hero: "BTN",
    cards: "8s 7s",
    villains: {
      BB: {
        type: "rec",
        tendencies: ["overfolds-to-big-bets"],
        notes: "Called $40 with second pair earlier, then folded the same kind of hand to $120.",
      },
    },
    line: {
      pre: "BTN raise 10, BB call",
      flop: { cards: "Ts 5s 2c", acts: "BB check, BTN bet 12, BB call" },
      turn: { card: "Kd", acts: "BB check, BTN bet 30, BB call" },
      river: { card: "3h", acts: "BB check" },
    },
  },
  holds: { BB: "Td 9c" },
  runout: "Ts 5s 2c Kd 3h",
  coach: {
    about:
      "You had a flush draw, you bet it, and it didn't come. Eight-high never wins this by checking. So it's fold equity or nothing, and this person told you earlier exactly what buys a fold.",
    plan: "Bet the pot or shove, and mean it. Checking gives up a pot this person has shown you how to win. The small, sensible-looking bet is the one to avoid: it costs money and gets called.",
    streets: {
      river: {
        they: "One pair that hoped you'd stop. They play big hands fast, so calling twice means a ten, a five, some pocket pair in between. A few kings. Now and then ace-four or a two pair that crept in.",
        want: "A ten to fold. Not a king: a king might not, and that's all right, there aren't many.",
        choices: [
          {
            act: "check",
            grade: "fine",
            say: "It costs nothing more and it loses the pot: eight-high beats nothing that called two bets. Fair enough if one big fold isn't enough evidence for you. It's enough for me.",
          },
          {
            act: "bet",
            size: [0, 0.55],
            grade: "leak",
            say: "This is a price a pair of tens is happy to pay. Betting small to risk less is how a bluff gets called, and then you've risked it for nothing.",
          },
          {
            act: "bet",
            size: [0.55, 0.85],
            grade: "fine",
            say: "Now some of the tens are sighing. It makes money. It leaves more on the table than it saves, because the last few dollars are what they fold to.",
          },
          {
            act: "bet",
            grade: "strong",
            say: "A pot-sized bet has to work half the time, the shove nearer six in ten. One pair is seven or eight in ten of what they have, and this is the person who folds one pair to a big number.",
          },
          {
            act: "fold",
            facing: "raise",
            grade: "strong",
            say: "Nothing else to do. They had one of the real ones.",
          },
          {
            act: "fold",
            grade: "strong",
            say: "Eight-high can't call anything.",
          },
          { act: "call", grade: "leak", say: "You have eight-high. There's no bluff low enough." },
          {
            act: "raise",
            grade: "leak",
            say: "Someone who checks twice and then bets has decided. Pick on them when they're unsure.",
          },
        ],
      },
    },
    whatIf: [
      {
        ask: "What if this is the calling station?",
        think:
          "Check, and lose it quietly. Same cards, same board, same missed draw. A big bet buys folds only from somebody who folds. Save the story for a person who's listening.",
      },
      {
        ask: "What if you have ace-king here?",
        think:
          "Now you want a call, from the very same tens. $105 folds them and $40 doesn't, so bet $40. Yes, that means your bluffs are big and your value is small. Against someone who'd notice, that's a problem. Here it's just correct.",
      },
    ],
  },
  again: [
    { holds: { BB: "9h 9c" } },
    {
      holds: { BB: "5d 3d" },
      luck: "They found a second pair on the river and weren't going anywhere. That happens. Two pair and better is about one hand in nine here, and you got that one.",
    },
  ],
};

const twoLimpers: StackSetup = {
  id: "two-limpers",
  title: "A whale limps, and you have a hand",
  level: 1,
  tests: ["isolation", "whale", "position"],
  spot: {
    id: "stack.two-limpers",
    hero: "CO",
    cards: "As Js",
    villains: {
      UTG: {
        type: "whale",
        notes: "On a third buy-in and still telling the story about the second.",
      },
      HJ: { type: "rec" },
    },
    line: { pre: "UTG call, HJ call" },
  },
  holds: { UTG: "Jd 9d", HJ: "6h 5h" },
  runout: "Jh 7c 2d Kc 4s",
  coach: {
    about:
      "The whale is in for $2 and will be in for $18 just as happily. You have a better hand, you'll act after them all the way, and there's one button left to get past. Make it a pot.",
    plan: "Raise to somewhere from $14 to $20. When you flop top pair, bet it for real money on every street until somebody shows you a reason to stop. When you miss with two people in, let it go.",
    streets: {
      pre: {
        they: "The whale limps with most of the deck. The rec limps with things that look nice: suited, connected, small pairs. Nobody's saying they're strong.",
        want: "The whale, with a worse ace or a worse jack, paying more to play it from the front.",
        choices: [
          {
            act: "raise",
            to: [13, 26],
            grade: "strong",
            say: "Usual raise, plus a bit for each person already in. The whale isn't folding, and every dollar goes in while you've got the better hand and the better seat.",
          },
          {
            act: "raise",
            to: [4, 12.5],
            grade: "fine",
            say: "Right idea, wrong price tag. With $7 out there already, everybody's getting a deal, and you'll be playing a small pot against four people.",
          },
          {
            act: "raise",
            say: "Big enough that only the good hands stay. You wanted the bad ones.",
          },
          {
            act: "call",
            say: "It's a pretty hand, so take a cheap flop with it? That's what they're all doing. Limping gives the blinds a free go and leaves the whale's money in the whale's stack.",
          },
          {
            act: "fold",
            grade: "leak",
            say: "Ace-jack suited, late, with a whale in the pot. This is the hand you've been folding all those others for.",
          },
        ],
      },
      flop: {
        they: "Anything with a jack or a seven in it, any pair, and a fair amount of nothing that's staying for the company. They've had chances to show a big pair and didn't.",
        want: "To get paid by a worse jack and a stubborn seven. Top pair with the best kicker is a big hand against these two.",
        choices: [
          {
            act: "check",
            grade: "leak",
            say: "Nobody here bets it for you as reliably as they'll call. Ask for the money.",
          },
          {
            act: "bet",
            size: [0, 0.4],
            grade: "fine",
            say: "It gets called, and it leaves the turn and river trying to catch up.",
          },
          {
            act: "bet",
            grade: "strong",
            say: "Most of the pot, on a board where any pair is staying to look. Start big and the stacks go in by the river without anybody blinking.",
          },
          {
            act: "call",
            facing: "bet",
            grade: "strong",
            say: "Fine too. A whale betting into you isn't frightening, and you keep the weird ones in. Just don't stop there on the turn.",
          },
          {
            act: "raise",
            facing: "bet",
            grade: "strong",
            say: "They like something, and you like yours more. A worse jack calls this without a flicker.",
          },
          {
            act: "raise",
            facing: "raise",
            say: "One pair for all of it against a raise. Against the whale you can live with it. Against the rec, two pair is already the usual answer.",
          },
          {
            act: "call",
            facing: "raise",
            say: "If it's the whale, call: their raises are wider than anybody's. If it's the rec, a raise is two pair or better most of the time, and this is where you slow right down.",
          },
          {
            act: "fold",
            facing: "raise",
            say: "Good against the rec. Too careful against the whale.",
          },
          {
            act: "fold",
            grade: "leak",
            say: "Top pair, top kicker, one bet, from people who play most of what they're dealt.",
          },
        ],
      },
      turn: {
        they: "They've called with a pair or a draw to something, and the king is one of the cards they like to play. It helps them now and then. It doesn't help them as often as it scares you.",
        want: "To keep charging sevens and worse jacks, with an eye on anybody who suddenly likes the king.",
        choices: [
          {
            act: "check",
            grade: "fine",
            say: "Careful, and it saves a bit when somebody has the king. Mostly it gives a free card to people who were happy to pay for one.",
          },
          {
            act: "bet",
            grade: "strong",
            say: "Still the best hand most of the time, still against people who don't fold a pair because a picture card arrived.",
          },
          {
            act: "call",
            facing: "bet",
            grade: "strong",
            say: "If they lead at the king, you beat plenty of it and lose to some. A call covers both.",
          },
          {
            act: "call",
            facing: "raise",
            say: "A raise on the turn is a different animal, even from the whale. The price will tempt you. Think about which worse hands do this.",
          },
          {
            act: "raise",
            say: "Top pair turned into second pair on this card. Raising it asks a king to stay and a seven to go.",
          },
          {
            act: "fold",
            facing: "raise",
            grade: "fine",
            say: "Sound. When a caller raises the turn, they've usually got something you don't beat.",
          },
          {
            act: "fold",
            facing: "bet",
            grade: "leak",
            say: "One card you didn't want, and you're gone. Whales bet for all sorts of reasons. Look at the river first.",
          },
        ],
      },
      river: {
        they: "Any pair that's still here is a pair they've decided to go down with.",
        want: "One last payment, sized so a jack with a bad kicker still comes along.",
        choices: [
          {
            act: "check",
            grade: "fine",
            say: "You'll win a decent pot. You'll also see a jack-nine that would have paid you once more.",
          },
          {
            act: "bet",
            grade: "strong",
            say: "Second pair by the board, best hand by the company. A whale doesn't put you on a king and fold. They put you on something and call.",
          },
          {
            act: "call",
            facing: "bet",
            say: "The whale takes a swing often enough to look them up, unless it's a very big one. When the rec bets big on the end, they mean it.",
          },
          {
            act: "call",
            facing: "raise",
            grade: "leak",
            say: "A river raise, from people who call. That's a king or better, and you're paying to have it confirmed.",
          },
          {
            act: "raise",
            grade: "leak",
            say: "Nobody pays off a raise here with a jack. You're only playing against the kings now.",
          },
          {
            act: "fold",
            facing: "raise",
            grade: "strong",
            say: "Money in while they were calling, money saved when they weren't. That's the hand.",
          },
          {
            act: "fold",
            say: "Depends who. The rec: good. The whale: they've earned one call by now.",
          },
        ],
      },
    },
    whatIf: [
      {
        ask: "What if you have [6s 5s] in the same seat?",
        think:
          "Now limp along, and don't feel clever about it. A raise wants to win with one pair, or by making people fold, and the whale won't fold. Six-five wants a cheap flop with lots of people and a big hand twice an hour.",
      },
      {
        ask: "What if the limpers are two regs?",
        think:
          "Odd to begin with, because regs hardly ever limp, so ask why. Smaller raise, more folds, and no plan to bet three streets with one pair.",
      },
    ],
  },
  again: [
    { holds: { UTG: "Td 7d" } },
    {
      holds: { UTG: "Kd 7d" },
      luck: "The whale turned two pair with king-seven, which they were always going to play. Raising it up and betting top pair was right all the same. This is the hand that keeps them coming back.",
    },
  ],
};

const deepSet: StackSetup = {
  id: "deep-set",
  title: "Bottom set, and a lot behind",
  level: 2,
  tests: ["deep", "set", "slowplay"],
  spot: {
    id: "stack.deep-set",
    hero: "BTN",
    cards: "6h 6c",
    stack: 400,
    villains: {
      HJ: {
        type: "rec",
        notes:
          "Makes it bigger before the flop with the hands they don't want to play a flop with.",
      },
    },
    line: {
      pre: "HJ raise 14, BTN call",
      flop: { cards: "Qh 9h 6s", acts: "HJ bet 25" },
    },
  },
  holds: { HJ: "Ad Qs" },
  runout: "Qh 9h 6s 3c Kd",
  coach: {
    about:
      "This is what you called $14 for. There's $386 left and only $31 in the pot when the flop comes, so three ordinary bets don't get it all in. If you want the stack, somebody has to raise, and it's you.",
    plan: "Raise now, to about $75 to $100. They've got a hand they like, on a board with hearts and straights all over it, and they'll put in a lot of money before they think about it. Bet every street after that.",
    streets: {
      flop: {
        they: "A big preflop raise and a big bet: ace-queen, king-queen, kings and aces, jacks or tens wanting it over with, ace-king having a go. About half of it is a big pair or a good queen, and it isn't going to fold those today.",
        want: "$386. A raise turns three medium bets into three big ones. And a third of the deck makes this board ugly, so charge them before it does.",
        choices: [
          {
            act: "raise",
            size: [0, 0.35],
            grade: "fine",
            say: "A raise, so the idea's right. At this size they get a fine price with every draw and the pot still needs a push later.",
          },
          {
            act: "raise",
            grade: "strong",
            say: "Ace-queen calls, kings call, hearts call. The pot is suddenly the right size for the turn and river to finish the job.",
          },
          {
            act: "call",
            grade: "fine",
            say: "The trap. It isn't a disaster, they might bet again. But a heart, a ten, a jack or a king can kill the action or your hand, and you'll be on the river with $250 nobody asked for.",
          },
          {
            act: "fold",
            facing: "raise",
            say: "If they put in a third bet for a huge number, their range really does shrink to queens, nines and the odd pair of aces. This deep, folding a set isn't crazy. It isn't pleasant either.",
          },
          {
            act: "fold",
            grade: "leak",
            say: "Three of a kind. Whatever you were thinking about, think about something else.",
          },
        ],
      },
      turn: {
        they: "Still the good queens and the big pairs, still attached. If a draw came along for the ride it paid to, and the three didn't help it.",
        want: "The turn bet is the one that decides whether the river can be for everything. Make it a big one.",
        choices: [
          {
            act: "check",
            grade: "leak",
            say: "They've got a hand that will pay, and you've given it a street off and a free look at a heart.",
          },
          {
            act: "bet",
            size: [0, 0.3],
            grade: "fine",
            say: "They call, sure, and the pot barely moves. There's a hand here that would pay a real bet, and only one street after this one to get the rest.",
          },
          {
            act: "bet",
            size: [0.3, 0.5],
            say: "If you raised the flop there's about $200 out there, and this still leaves an ordinary river bet for the rest. Good. If you only called, it leaves a river bet of twice the pot or more, so make this one bigger.",
          },
          {
            act: "bet",
            grade: "strong",
            say: "One pair has already decided to call. Now it's calling the size that makes a river shove look normal.",
          },
          {
            act: "raise",
            grade: "strong",
            say: "They're betting your hand for you and still like theirs. Get it in while they do.",
          },
          {
            act: "call",
            facing: "bet",
            grade: "fine",
            say: "You'll win a nice pot. With one card to come and a hand they love, you could win the whole thing.",
          },
          {
            act: "call",
            facing: "raise",
            grade: "strong",
            say: "Once this much is in, it's all going in. A set doesn't fold here.",
          },
          {
            act: "fold",
            grade: "leak",
            say: "They can have a better set. They can have twenty other things first.",
          },
        ],
      },
      river: {
        they: "One pair, mostly, wondering how the pot got so big. The king helped king-queen and worried ace-queen. It also gave jack-ten a straight and pocket kings a bigger set.",
        want: "All of it.",
        choices: [
          {
            act: "check",
            grade: "leak",
            say: "Aces were calling. You'll be told so, at length, while they stack the chips you didn't win.",
          },
          {
            act: "bet",
            size: [0, 0.4],
            grade: "fine",
            say: "A polite end to an impolite hand. They've put in this much with one pair, so ask for the rest.",
          },
          {
            act: "bet",
            grade: "strong",
            say: "This is why you raised the flop. It's a big number and a normal bet at the same time.",
          },
          {
            act: "raise",
            say: "Good when one pair is still in there betting: king-queen and aces will pay it. If they've led big into your flop raise, or checked and then raised, jack-ten and the bigger sets are most of it, and a call does the job.",
          },
          {
            act: "call",
            say: "Never a bad result with a set against somebody this fond of one pair. Raise when there's money left and the bet looks like king-queen. When they've woken up on this exact card, calling is plenty.",
          },
          {
            act: "fold",
            facing: "raise",
            say: "You bet, they raised, and the king filled jack-ten and pocket kings. Against a huge raise it's a real question. Against a small one the price settles it: call.",
          },
          {
            act: "fold",
            grade: "leak",
            say: "To one bet, no. They'd need to have jack-ten or a bigger set almost all the time, and this person bets one pair.",
          },
        ],
      },
    },
    whatIf: [
      {
        ask: "What if you only had $120 to start?",
        think:
          "Then there's no rush. Call and there's about $80 behind with $80 in the pot, and that goes in by the river whatever you do. Calling and letting them keep betting becomes perfectly good.",
      },
      {
        ask: "What if the flop is [Qh 7c 6s] with no hearts to match?",
        think:
          "The raise is still for the money, but there's less hurry. Fewer turns scare anybody, so calling once with this rec, who keeps betting good hands, costs you a lot less.",
      },
    ],
  },
  again: [
    { holds: { HJ: "Ah Ac" } },
    {
      holds: { HJ: "9c 9d" },
      luck: "Set under set. Middle set against bottom set, and all the money was always going in. If you lost less than the lot, you did well. Don't learn anything from this one.",
    },
  ],
};

const strangerThirdBarrel: StackSetup = {
  id: "stranger-third-barrel",
  title: "A stranger bets three times",
  level: 2,
  tests: ["underbluff", "bluff-catcher", "population-read"],
  spot: {
    id: "stack.stranger-third-barrel",
    hero: "BB",
    cards: "Ks Ts",
    villains: { CO: { type: "unknown", notes: "Sat down two hands ago with a coffee." } },
    line: {
      pre: "CO raise 10, BB call",
      flop: { cards: "Kh 9h 4c", acts: "BB check, CO bet 12, BB call" },
      turn: { card: "7d", acts: "BB check, CO bet 35, BB call" },
      river: { card: "2s", acts: "BB check, CO bet 90" },
    },
  },
  holds: { CO: "Ad Kd" },
  runout: "Kh 9h 4c 7d 2s",
  coach: {
    about:
      "The hearts missed, the river's a blank, and the story writes itself: they were drawing, they missed, they're bluffing. It might even be true. But you don't know this person, so the question is what most people have when they bet three times and the last one is $90.",
    plan: "Fold. Calling the flop and turn was fine. The third bet from a stranger is a better hand than king-ten far more often than the price allows.",
    streets: {
      river: {
        they: "Ace-king, king-queen, king-jack, two pair, sets. Those are the hands people bet three times for real money. The missed hearts could do it too, and at this level most of them check, sigh and show you.",
        want: "To pay for a bluff only if there are enough of them. $90 to win $205 means you need to be good three times in ten.",
        choices: [
          {
            act: "fold",
            grade: "strong",
            say: "You're not saying they never bluff. You're saying a stranger does it less than three times in ten, and until you've seen otherwise that's a safe thing to say.",
          },
          {
            act: "call",
            grade: "leak",
            say: "\"The draw missed\" tells you what they could have. It doesn't tell you what they'd do with it. Count what beats you: every better king, every two pair, every set. King-ten only catches bluffs, and you've invented most of them.",
          },
          {
            act: "raise",
            grade: "leak",
            say: "All in folds out exactly the hands you beat and gets called by the ones you don't.",
          },
        ],
      },
    },
    whatIf: [
      {
        ask: "What if it's the maniac betting $90?",
        think:
          "Call, and quickly, before you talk yourself out of it. The board, the bet and your hand are identical. All that's changed is what this person does when the hearts miss.",
      },
      {
        ask: "What if they'd checked the turn and then bet $40 on the river?",
        think:
          "Different story. People don't check ace-king on that turn and then get excited by a deuce. Now a lot of it is nines, small pairs and hopeful nonsense, and king-ten is a comfortable call.",
      },
    ],
  },
  again: [
    { holds: { CO: "9s 9d" } },
    {
      holds: { CO: "Ah Jh" },
      luck: "They did have the missed hearts this time. Of course they did. Folding still costs you less over all the times you're in this seat, and now you know something about the person with the coffee. Use it on the next hand, not on this one.",
    },
  ],
};

const regJacks: StackSetup = {
  id: "reg-jacks-king-high",
  title: "Good enough to win, not to bet",
  level: 3,
  tests: ["pot-control", "showdown", "reg"],
  spot: {
    id: "stack.reg-jacks-king-high",
    hero: "BTN",
    cards: "Jc Jd",
    villains: {
      BB: {
        type: "reg",
        tendencies: ["stabs-when-checked-to"],
        notes: "When a turn goes check, check, their river bet is out before the card has settled.",
      },
    },
    line: {
      pre: "BTN raise 10, BB call",
      flop: { cards: "Kd 7s 4c", acts: "BB check, BTN bet 10, BB call" },
      turn: { card: "2h", acts: "BB check" },
    },
  },
  holds: { BB: "6d 5d" },
  runout: "Kd 7s 4c 2h 2c",
  coach: {
    about:
      "Jacks under a king. You're ahead of a lot of what called, you're way behind a quarter of it, and there aren't two more streets of worse hands to pay you. Your hand wants to reach the end for a fair price, and this person bets rivers for you when you let them.",
    plan: "Check, and call a normal river bet. A small bet now is just as good: it picks up a little from sevens and small pairs. Whichever you choose, one more bet is what this hand is worth. Not two.",
    streets: {
      turn: {
        they: "Some kings, around a quarter. Plenty of sevens, fours and little pairs, and a good bit of ace-high and straight draws that weren't ready to leave.",
        want: "One more bet out of the worse hands, and no big decision with the better ones in there.",
        choices: [
          {
            act: "check",
            grade: "strong",
            say: "You give up a street with a seven and you get it back when they take a swing at the river. You also never find out the hard way that they have a king.",
          },
          {
            act: "bet",
            size: [0, 0.45],
            grade: "strong",
            say: "Small enough that a seven or a pair of eights still looks you up. If it's called, you're finished: check the river and see who wins.",
          },
          {
            act: "bet",
            size: [0.45, 0.75],
            grade: "fine",
            say: "The small pairs are starting to leave now, and the kings aren't. It still makes money. It just gets paid by a worse set of people.",
          },
          {
            act: "bet",
            say: 'Finish the sentence: "a worse hand calls this because…" A reg folds sevens to a bet like that, keeps kings, and leaves you in a big pot with the wrong half.',
          },
          {
            act: "call",
            facing: "raise",
            say: "Mostly sets and two pair, with some straight draws having a go. At a good price it's close. It gets a lot worse if they bet again.",
          },
          {
            act: "fold",
            facing: "raise",
            grade: "strong",
            say: "A turn check-raise from a reg is a very good hand or a very good draw, and jacks don't enjoy either.",
          },
          {
            act: "call",
            facing: "bet",
            grade: "strong",
            say: "You're ahead of enough, and in position. Call and see what they do next.",
          },
          {
            act: "raise",
            grade: "leak",
            say: "Kings and sets call. Everything you beat says thank you and goes home.",
          },
          {
            act: "fold",
            say: "Too soon for one ordinary bet.",
          },
        ],
      },
      river: {
        they: "Depends what you showed them. If you checked the turn, they think you've given up, and they'll bet missed straight draws and ace-high along with their kings. If you bet and got called, it's kings and sevens, and the nonsense has gone.",
        want: "If you checked: a bet to call. If you bet: the cheapest showdown going.",
        choices: [
          {
            act: "check",
            grade: "strong",
            say: "You have a hand that wins at showdown, so go to the showdown. There's nothing left that needs pushing out.",
          },
          {
            act: "bet",
            size: [0, 0.45],
            say: "After a quiet turn, a small one can get a last look from a seven. After they've called the turn, you're mostly betting into kings.",
          },
          {
            act: "bet",
            grade: "leak",
            say: "Only a king calls. It's a bluff with a hand that was winning.",
          },
          {
            act: "call",
            facing: "bet",
            say: "If the turn went check, check, this is the bet you were waiting for: call anything up to about the pot's size. If you bet the turn and they still lead at you, they've got the king.",
          },
          {
            act: "fold",
            facing: "bet",
            say: "Fine if you bet the turn and they lead into you, or if it's huge. After a check, you'd be folding to the exact habit you noticed.",
          },
          {
            act: "raise",
            grade: "fine",
            say: "They'll fold a lot, a weak king now and then included, so it isn't hopeless. It also puts a pile more in to win what a call was winning already.",
          },
          {
            act: "call",
            facing: "raise",
            grade: "leak",
            say: "A reg's river raise isn't about your feelings. It's a big hand.",
          },
          {
            act: "fold",
            facing: "raise",
            grade: "strong",
            say: "You bet, they raised, and jacks under a king are done.",
          },
        ],
      },
    },
    whatIf: [
      {
        ask: "What if it's the station instead of the reg?",
        think:
          "Bet again, a proper amount, and probably once more on the river. A station calls with sevens, fours and ace-high, so there are two streets of worse hands after all. The king is still a worry, just a smaller part of the crowd.",
      },
      {
        ask: "What if you have [Kc Qc]?",
        think:
          "Then bet, and bet more. You're now the hand that jacks would be afraid of, and worse kings and sevens can pay you twice.",
      },
    ],
  },
  again: [
    { holds: { BB: "7h 6h" }, runout: "Kd 7s 4c 2h 9s" },
    {
      holds: { BB: "Ks Ts" },
      luck: "They had the king the whole time. If you checked the turn and called one bet, you lost about as little as anybody could with jacks. That's what checking bought you.",
    },
  ],
};

const shortTens: StackSetup = {
  id: "short-tens",
  title: "Tens, a short stack, and a maniac",
  level: 1,
  tests: ["commitment", "maniac", "squeeze"],
  spot: {
    id: "stack.short-tens",
    hero: "SB",
    cards: "Ts Th",
    stack: 80,
    villains: {
      HJ: { type: "maniac", notes: "Has raised five of the last eight hands." },
      BTN: { type: "whale" },
    },
    line: { pre: "HJ raise 10, BTN call" },
  },
  holds: { HJ: "Ac 8c", BTN: "Kh 7h" },
  runout: "Qd 6s 3h 9c 2c",
  coach: {
    about:
      "Forty big blinds, a pair of tens, a raise from someone who raises everything and a call from someone who calls everything. There's $23 in the middle already. You're not looking for a flop. You're looking for the money to go in now.",
    plan: "All in. A raise to $35 or more puts you in for the rest as well, only now they get to see a flop first and fold when it misses them. Then stop thinking about it.",
    streets: {
      pre: {
        they: "The maniac raises getting on for half of what they're dealt, and the whale called because there was a hand going on. Tens beat nearly all of that. The hands you're scared of, jacks and up, are a sliver.",
        want: "All of it in against one or both of them, or the $23 for nothing. Either's lovely.",
        choices: [
          {
            act: "raise",
            to: [60, 1000],
            grade: "strong",
            say: "Everything that's behind you has to pay for all five cards now. Overcards that would have folded this flop have put the money in already. And if everybody folds, you won $23 with tens.",
          },
          {
            act: "raise",
            to: [35, 60],
            grade: "fine",
            say: "You're not folding after this, so it's nearly the shove. But $35 gets both of them a flop for $25 more, and they only have to pay the rest when it helps them.",
          },
          {
            act: "raise",
            grade: "fine",
            say: "You're raising, which is most of it. At this size they both come along and you'll be first to act on a flop with a queen on it, wishing you'd finished the job.",
          },
          {
            act: "call",
            grade: "fine",
            say: "You'll flop a set about one time in eight. The other seven there's an overcard or a maniac betting, usually both, and you're out of position with the best hand and no idea.",
          },
          {
            act: "fold",
            grade: "leak",
            say: "Tens are a big hand with $80 against these two. Folding now means waiting for aces, and the blinds won't.",
          },
        ],
      },
      flop: {
        they: "Whatever they came with. A queen helps some of it, but the maniac bets this flop either way, so a bet doesn't tell you which.",
        want: "The last of your chips in while tens are still ahead of most of it.",
        choices: [
          {
            act: "check",
            grade: "strong",
            say: "Good, as long as you mean to call. The maniac bets for you.",
          },
          {
            act: "bet",
            grade: "strong",
            say: "One pair, one overcard, and two people who don't need a reason to call. If you put in the big raise before the flop, what's left goes in now.",
          },
          {
            act: "call",
            facing: "bet",
            grade: "strong",
            say: "One queen out there doesn't undo the rest of what they play, and one of these two bets whatever comes. You're not folding tens to the first bet.",
          },
          {
            act: "raise",
            say: "With not much behind, all of it: a free card is worth more to them than to you. If you only called before the flop, there's $70 left and the maniac was going to keep betting, so a call is as good.",
          },
          {
            act: "fold",
            facing: "raise",
            say: "A bet and a raise is two people, and they can't both be messing about. If half your stack's in already, you're staying. If you only called $10, folding here is fine.",
          },
          {
            act: "call",
            facing: "raise",
            say: "With most of your stack in, yes. With $70 behind and two people fighting over a queen-high flop, somebody has the queen.",
          },
          {
            act: "fold",
            facing: "bet",
            grade: "leak",
            say: "You had a good hand and a short stack, and folded to the person who always bets.",
          },
        ],
      },
      turn: {
        they: "Same people, one card less to come.",
        want: "Whatever's left, in the middle.",
        choices: [
          {
            act: "check",
            say: "Only to let the maniac bet. If they've stopped, bet it yourself.",
          },
          { act: "bet", grade: "strong", say: "Any pair calls, and you beat most pairs." },
          {
            act: "call",
            say: "If you raised before the flop, you're nearly all in and still ahead of most of what bets. If you only called, look at who's betting: the maniac, yes. The whale and the maniac both, much less.",
          },
          { act: "raise", say: "The rest. There's nothing left to protect it for." },
          {
            act: "fold",
            say: "With this much of your stack in there, you need a very good reason. One bet from a maniac isn't one.",
          },
        ],
      },
      river: {
        they: "A queen, a nine, or more often nothing they'd want to show.",
        want: "The last few dollars from a worse pair.",
        choices: [
          {
            act: "check",
            grade: "fine",
            say: "Your tens usually win here. A worse pair would've paid a bit.",
          },
          {
            act: "bet",
            grade: "strong",
            say: "Nines, sixes and ace-high all have a look at a small one.",
          },
          {
            act: "call",
            say: "For the last of a short stack, yes: you don't need to be good often. If the pot stayed small and now somebody's bet big, tens are a pair with a card or two over them.",
          },
          {
            act: "raise",
            say: "There's hardly anything left to raise with. Calling does the job.",
          },
          { act: "fold", say: "The pot's big and the bet's small. Look them up." },
        ],
      },
    },
    luck: "Nobody had anything, and tens were good to the end. That is what usually happens, not what always does.",
    whatIf: [
      {
        ask: "What if everybody has $400 instead of $80?",
        think:
          "Then tens shrink. All in is $400 to win $23, and only better hands call that. Raise to about $45 or just call and play a flop. The same two cards go from a hand to finish with to a hand to be careful with.",
      },
      {
        ask: "What if the nit raised to $10 and the station called?",
        think:
          "Call and hope for a ten. A nit's raise from the middle is a short list, and tens are behind a good part of it. You'd be shoving into the hands you were hoping they didn't have.",
      },
    ],
  },
  again: [
    {
      holds: { HJ: "Js Jc" },
      luck: "The maniac woke up with jacks. They get dealt them as often as you do. Putting $80 in with tens against five raises in eight hands is right, and you'd do it again tomorrow.",
    },
    { holds: { HJ: "5h 4h", BTN: "Ad 2h" }, runout: "Qd 6s 3c 9c Kc" },
  ],
};

const stationFlushDraw: StackSetup = {
  id: "station-flush-draw",
  title: "Drawing against someone who pays",
  level: 2,
  tests: ["implied-odds", "pot-odds", "station"],
  spot: {
    id: "stack.station-flush-draw",
    hero: "BTN",
    cards: "Ad 5d",
    villains: {
      BB: { type: "station", notes: "Bets when they have it. Hasn't folded a pair tonight." },
    },
    line: { pre: "BTN raise 10, BB call", flop: { cards: "Jd 8d 3s", acts: "BB bet 12" } },
  },
  holds: { BB: "Js 9s" },
  runout: "Jd 8d 3s 6c 2d",
  coach: {
    about:
      "The best flush draw there is, and somebody who won't fold a pair. That second part kills every bluff in the book, and it's also the best news you could have, because they won't fold a pair when the diamond comes either.",
    plan: "Call the flop. Take a cheap turn or pay a fair price for one. If the diamond lands, bet as much as you dare, and then a bit more. If it doesn't, check and lose a small pot.",
    streets: {
      flop: {
        they: "A pair they like. They don't bet without one very often: a jack, sometimes an eight or better. None of it is folding.",
        want: "To see a diamond for not much money. Nine cards make the nut flush and three aces might be good too.",
        choices: [
          {
            act: "call",
            grade: "strong",
            say: "$12 to win $33, when you'll be paid like this if you get there. It would be fine at a much worse price.",
          },
          {
            act: "raise",
            grade: "fine",
            say: "You have enough outs that it isn't a disaster. But the good part of raising a draw is the fold, and there isn't one here. You're paying triple for the same card.",
          },
          {
            act: "fold",
            grade: "leak",
            say: "Better than one in three to have the nuts by the river, against somebody who'll pay it off. This is the hand you came for.",
          },
        ],
      },
      turn: {
        they: "The same pair, no more and no less nervous than before.",
        want: "The river, as cheaply as they'll sell it. You still have nine diamonds and a maybe with the aces.",
        choices: [
          {
            act: "check",
            grade: "strong",
            say: "A free card, with the only hand that wants one. Take it and say nothing.",
          },
          {
            act: "bet",
            size: [0, 0.4],
            grade: "fine",
            say: "Not much harm: it makes the pot bigger for the times you hit. Just don't think of it as a bluff.",
          },
          {
            act: "bet",
            size: [0.4, 1.1],
            grade: "fine",
            say: "They won't fold, so this isn't a bluff, it's paying more for the same card. You win it back when the diamond comes and the pot's already big. When it doesn't, you've lost more than you had to.",
          },
          {
            act: "bet",
            grade: "leak",
            say: "This only makes sense if they fold, and you've been watching them all night. That's most of your stack on ace-high, about one in five to get there.",
          },
          {
            act: "call",
            facing: "bet",
            say: "It's about one in five to hit, and they'll pay more when you do. Up to half the pot or so, call. Past that, the money you'll win later has to do too much of the work.",
          },
          {
            act: "call",
            facing: "raise",
            say: "Now they've got something big and you've only got one card to come. The price has to be very good.",
          },
          {
            act: "raise",
            grade: "leak",
            say: "They have a hand and they're not folding it. You have ace-high.",
          },
          {
            act: "fold",
            say: "Right if they've made it dear, close to the pot or more. Too soon if it's a normal bet: they pay so well that you can afford a slightly bad price.",
          },
        ],
      },
      river: {
        they: "One pair, usually. They've checked or called their way here with it and they'd like to see yours.",
        want: "Depends on the card. With the diamond, their whole stack. Without it, nothing: you have ace-high and they have a pair.",
        choices: [
          {
            act: "check",
            say: "Without the diamond, exactly right. Give up and wait for the next one. With it, you've let the best customer in the room leave without paying.",
          },
          {
            act: "bet",
            say: "With the diamond, yes, and make it big: they call $90 with the same jack that calls $30. Without it, you're bluffing the one person here who doesn't fold.",
          },
          {
            act: "raise",
            say: "With the flush, raise and raise big. With ace-high, please don't.",
          },
          {
            act: "call",
            say: "With the flush you should be raising. With ace-high you beat nothing that bets.",
          },
          {
            act: "fold",
            say: "Without the diamond, fine: that's what missing costs, and it wasn't much.",
          },
        ],
      },
    },
    whatIf: [
      {
        ask: "What if it's the nit who bets $12?",
        think:
          "Still a call on the price alone, but it's worth less. When the third diamond comes the nit checks and folds, so there's no big payday at the end. Now a raise is worth a thought, because the nit can fold a jack.",
      },
      {
        ask: "What if you have [5d 4d] instead?",
        think:
          "Same nine cards, but the aces are gone and now and then a diamond makes them a bigger flush. Still a call here. You're less thrilled about getting the whole stack in when it comes.",
      },
    ],
  },
  again: [
    {
      runout: "Jd 8d 3s 6c Ks",
      luck: "No diamond. About two times in three it goes like this from the flop, which is why the cheap turn matters so much. If you called once, took your free card and gave up, you lost very little.",
    },
    { holds: { BB: "Jc Tc" }, runout: "Jd 8d 3s 4c 9d" },
  ],
};

export const OPENERS: readonly StackSetup[] = [
  stationAceQueen,
  nitTurnRaise,
  maniacTopPair,
  recMissedDraw,
  twoLimpers,
  deepSet,
  strangerThirdBarrel,
  regJacks,
  shortTens,
  stationFlushDraw,
];

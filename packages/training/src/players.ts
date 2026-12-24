/**
 * The people you meet at $1/$2: what each bucket leans toward, street by street, what their bets
 * and calls usually mean, and what beats them. Lessons, the arena and the Stack Builder all show
 * this, and the bots (bots/profile.ts) are tuned to play it: the bands under `spot` are checked
 * against the bot lab.
 *
 * A bucket leans. It is where a read starts, and one hand you actually watched beats it.
 */
import type { Text } from "./content/types";
import type { PlayerType, Tendency } from "./spot/types";

/** From and to, inclusive, in percent. */
export type Band = readonly [from: number, to: number];

export interface PlayerGuide {
  type: PlayerType;
  /** "Nit". */
  name: string;
  /** "The nit", for a heading. */
  title: string;
  /** One line you can picture across the table. */
  picture: string;
  streets: { pre: Text; flop: Text; turn: Text; river: Text };
  /** What each thing they do usually means. */
  means: { bet: Text; call: Text; check: Text; raise: Text };
  /** What takes their money. */
  beats: Text[];
  /** What hands yours over. */
  loses: Text[];
  spot: {
    /** Hands they put money in by choice, of a full table's worth. */
    vpip: Band;
    /** Hands they raise before the flop. */
    pfr: Band;
    /** After the flop, how often the money they put in is a bet or a raise instead of a call. */
    aggression: { band: Band; words: string };
    /** Hands played in 20 dealt, most of the time. */
    inTwenty: Band;
    signs: Text[];
  };
  /** How much to trust the label, and what would change it. */
  sure: Text;
}

export const PLAYERS: Record<PlayerType, PlayerGuide> = {
  nit: {
    type: "nit",
    name: "Nit",
    title: "The nit",
    picture: "Has been folding since noon and is at peace with it.",
    streets: {
      pre: "Waits for a hand. Big pairs, ace-king, ace-queen, and the smaller pairs when it's cheap to look for a set. Doesn't loosen up much on the button: good cards are good cards. A re-raise is close to a printed list: queens or better and ace-king, and some nits leave off the queens.",
      flop: "Bets when they have it, checks when they don't. Ace-king that missed often fires once, then goes quiet. Folds second pair to a real bet and doesn't lose sleep.",
      turn: "A second bet is a real hand, usually top pair with a good kicker or better. If they were unsure, this is where they stop.",
      river:
        "A big bet is two pair or better far more often than it's anything else. One pair checks and hopes. Missed draws check and give up.",
    },
    means: {
      bet: "I have it. The bigger the bet and the later the street, the more they have it.",
      call: "A decent hand that's worried. On the flop that's top pair or a pair in the pocket; by the river it's something they'd hate to fold.",
      check:
        "Usually what it looks like: nothing much, or one pair that wants a cheap showdown. They trap now and then with a monster, so a check isn't a promise.",
      raise:
        "Two pair at the least, and more often a set. After the flop, one pair is no longer a hand.",
    },
    beats: [
      "Raise their blinds and take the small pots. They let them go one at a time and never send a bill.",
      "Bluff the flop and turn when they look unsure, with sizes that make one pair uncomfortable.",
      "Fold when they wake up. The laydown that feels heroic elsewhere is routine here.",
      "Bet a bit smaller for value. A nit's second-best hand can only stand so much.",
    ],
    loses: [
      'Paying off the river to "keep them honest". They were honest already.',
      "Bluffing after they've called two streets. The folding part of their hands left on the flop.",
      "Betting top pair three times for big money and being surprised about who's still there.",
    ],
    spot: {
      vpip: [9, 16],
      pfr: [4, 10],
      aggression: { band: [50, 78], words: "Rarely in, but they bet when they are" },
      inTwenty: [0, 5],
      signs: [
        "Folds two or three rounds in a row without looking bored.",
        "Someone raises, they re-raise, and the regulars all fold at once.",
        "Shows down few hands. The ones you see are strong.",
      ],
    },
    sure: "Twenty quiet hands is a hint. Someone who plays a quarter of their hands still plays two or fewer in twenty about one time in eleven, so at a full table somebody often looks like a nit by accident. If it goes on for two hours it's hardly ever that. Seeing them fold a hand most people wouldn't gets you there sooner. They can also just be having a night. If they limp queen-six and call a raise, start over.",
  },

  reg: {
    type: "reg",
    name: "Reg",
    title: "The reg",
    picture: "Headphones, a neat stack, and an opinion about your bet size.",
    streets: {
      pre: "Raises or folds, seldom limps. Tight in early seats, much wider near the button. Re-raises good hands and a few suited ones that play well.",
      flop: "Bets often after raising, usually small on dry boards and larger on wet ones. Defends a sensible share of hands against your bet instead of whichever ones they like.",
      turn: "Keeps going with good hands, good draws and some cards that look scary. Most still bluff the second time less than they think they should.",
      river:
        "Will bet a good top pair for value and can have a bluff. How many bluffs depends on the reg: plenty of them are brave for two streets and then remember rent.",
    },
    means: {
      bet: "A range, not a confession: good hands, draws, and some air. The size goes with the board more than with their hand, so it tells you less.",
      call: "A hand that can stand another card: a pair, a draw, or a strong hand that would like you to keep going.",
      check:
        "Often a plan. They check medium hands to keep the pot small and some good ones to let you hang yourself.",
      raise:
        "Strong hands and strong draws on the flop. By the river it's mostly strong hands again.",
    },
    beats: [
      "Position. Play them on their left and call where you'd rather not re-raise.",
      "Work out which kind they are: happy to bet thin, or happy to bluff. Few low-stakes regs are both. Bluff the first once they've checked, pay off the second.",
      "Take them off the script. They've studied the usual line far more than the one where you check a big hand twice.",
      "Mostly, sit somewhere else. The money at the table is in the other seats.",
    ],
    loses: [
      'Fancy bluffs because they "can fold". They can, but at normal depths top pair often doesn\'t.',
      "Playing every pot out of position against them out of pride.",
      "Assuming they never bluff because most of the room doesn't.",
    ],
    spot: {
      vpip: [18, 27],
      pfr: [13, 21],
      aggression: { band: [58, 82], words: "Bets and raises more than they call" },
      inTwenty: [2, 7],
      signs: [
        "Raises nearly every hand they play, to about the same amount.",
        "Plays more hands from the button than from up front.",
        "Buys in for the full amount and tops up after losing a little.",
      ],
    },
    sure: "Raising most of the hands they play is the best early sign, and you can see it in twenty hands. Which kind of reg takes longer: wait until you've seen two rivers they bet. One bluff shown tells you they can, not how often they do.",
  },

  rec: {
    type: "rec",
    name: "Rec",
    title: "The rec",
    picture: "Here for the evening, likes suited cards, has a story about aces.",
    streets: {
      pre: "Limps a lot, calls raises with hands that look nice, and raises when they're excited. The raise gets bigger with the hands they don't want to play a flop with: jacks, tens, ace-king.",
      flop: "Calls with any pair and most draws. Bets a good hand straight away, and raises two pair on a wet board because they've been hurt before.",
      turn: "Still calling, still hoping. A big bet starts to work now on weak pairs. A big bet from them means they like their hand and don't like that card.",
      river:
        "The draws have missed and now they have to decide. They pay with top pair more than they should, fold the small stuff, and bluff now and then with a bet that looks scared.",
    },
    means: {
      bet: "The size talks. Big is a hand they want paid or protected; small is a weak pair, a draw, or a hope.",
      call: "Anything that could win: a pair, a draw, ace-high with a feeling. Raising didn't cross their mind, so a very strong hand is less likely.",
      check:
        "Nothing they love. They play big hands fast, so checking twice usually means you're up against one pair or less.",
      raise:
        "Two pair or better on the flop, with the odd big draw. On the river it's a very good hand, even though it doesn't feel fair.",
    },
    beats: [
      "Bet your good hands and bet them bigger. Top pair with a good kicker is worth three streets on a lot of boards.",
      "Raise their limps with hands that make strong top pairs, in position, and play the pot with just them.",
      "Believe the big bets and raises. Attack the small ones.",
      "Save river bluffs for when the draws missed and they've shown weakness, and tell a story they can follow.",
    ],
    loses: [
      "Bluffing a rec who already likes their hand. They're looking at their cards, not at your story.",
      "Checking a good hand to be tricky. They were going to call.",
      'Hero-calling a river raise because the line "makes no sense". It makes sense to them.',
    ],
    spot: {
      vpip: [31, 43],
      pfr: [5, 13],
      aggression: { band: [28, 50], words: "Calls more than they bet" },
      inTwenty: [4, 11],
      signs: [
        "Limps, then calls the raise. Every time.",
        "Raise sizes jump around: $8 one hand, $17 the next.",
        "Bought in for less than the most, or for a round number in twenties.",
      ],
    },
    sure: "This is most of the room, so it's a good first guess. What matters more is which rec: watch whether they pay off rivers (closer to a station) and whether they can fold top pair. One showdown is worth more than the label.",
  },

  station: {
    type: "station",
    name: "Station",
    title: "The calling station",
    picture: "Would like to see it. Has a pair, believes in the pair.",
    streets: {
      pre: "Limps and calls with anything that has a face, a friend or a matching suit. Almost never raises, so when they do it's a very big hand.",
      flop: "Calls with any pair, any draw, sometimes just ace-high. How much you bet barely changes it.",
      turn: "The same. Picks up a gutshot and settles in for the long haul.",
      river:
        "Calls with pairs other people fold. When they bet, and mostly when they raise, they have a hand they'd happily show their mother.",
    },
    means: {
      bet: "A good hand, nearly always. They don't bet to move you: they never move, so it doesn't occur to them that you would.",
      call: "Very little. A pair, a draw, a queen, a mood. Don't put them on a strong hand for calling twice.",
      check: "Everything else. Now and then a big hand they forgot to be excited about.",
      raise:
        "Fold. On the turn or river it's a straight, a flush, a full house, or two pair at the least.",
    },
    beats: [
      "Bet for value, again, for more. Second pair can be a bet here when it would be a check against anybody else.",
      "Size up. If they call half the pot they'll usually call the whole thing with the same hand.",
      "Play hands that make big pairs. You'll need to win at showdown because nobody's folding.",
      "Get away the moment they raise. It's the cheapest information in the building.",
    ],
    loses: [
      "Bluffing. The third barrel isn't a story to them, it's a price.",
      "Slowplaying. You're trapping someone who was already in the trap.",
      "Getting cross about the river card. They were always going to be there for it.",
    ],
    spot: {
      vpip: [39, 57],
      pfr: [2, 9],
      aggression: { band: [10, 32], words: "Calls, and then calls" },
      inTwenty: [5, 13],
      signs: [
        "Shows down third pair and looks pleased with it, win or lose.",
        "Hasn't raised before the flop since you sat down.",
        "Calls quickly, for any amount, with the same face.",
      ],
    },
    sure: "One light river call can be curiosity. Two is a habit. Check what they called with, too: some people call every flop and then fold rivers, and those you can bluff on the end. The one who won't fold a pair on the river is the real thing.",
  },

  whale: {
    type: "whale",
    name: "Whale",
    title: "The whale",
    picture:
      "Third buy-in, best mood at the table, plays what they're dealt because they were dealt it.",
    streets: {
      pre: "Plays most hands. Limps, calls raises, calls re-raises, and sometimes raises because it's been a while.",
      flop: "Any piece of the board is a hand and any two cards that nearly connect are a draw. Leads out when the mood strikes.",
      turn: "Continues with all of it. Size doesn't come into it unless it's their whole stack, and not always then.",
      river:
        "Calls with a pair, any pair. Will also take a stab at a pot with nothing, so some of their bets are real and some are weather.",
    },
    means: {
      bet: "Wider than anyone's. Could be top pair, could be seven-high with ideas. A big one on the river still leans strong.",
      call: "Two cards.",
      check: "Didn't hit, or didn't look.",
      raise:
        "Better than their other actions, though not by as much as you'd like. Two pair and up mostly, with some big draws and some fun.",
    },
    beats: [
      "Be in the pot with them, with a better hand, in position. Give up a little to make that happen: re-raise to get everyone else out.",
      "Bet big with good hands and keep betting. Pick the size that gets the most from the worst hand that calls.",
      "Call a little lighter than against the others. Top pair is a strong hand here.",
      "Be good company. They're having fun and could be having it at another table.",
    ],
    loses: [
      "Bluffing. See the station, then turn the volume up.",
      "Loosening up to match. They have bad cards and don't mind; you have bad cards and do.",
      "Getting frustrated after they spike it. That's the fee for the other forty hands.",
    ],
    spot: {
      vpip: [54, 77],
      pfr: [6, 17],
      aggression: { band: [32, 56], words: "Bets when it's fun, calls the rest" },
      inTwenty: [8, 16],
      signs: [
        "In more hands than out of them.",
        "Shows down a hand that nobody can explain.",
        "Rebuys without counting what's left.",
      ],
    },
    sure: "The fastest read in poker: playing half their hands for an hour isn't a run of cards. Do check whether they're raising a lot. If the money's going in by raises you've got a maniac, and the plan changes from betting to letting them bet.",
  },

  maniac: {
    type: "maniac",
    name: "Maniac",
    title: "The maniac",
    picture: "Bets because it's their turn.",
    streets: {
      pre: "Raises a third of their hands or more, re-raises light, and picks sizes by feel. Folding is for people with somewhere to be.",
      flop: "Bets nearly every time it's checked to them, whatever's out there. Raises draws, and sometimes just your tone.",
      turn: "Keeps firing. The people who bluff once are resting by now; this one's getting comfortable.",
      river:
        "Has too many bluffs, because all those flop and turn bets had to go somewhere. They also get dealt real hands as often as you do, and bet those the same way.",
    },
    means: {
      bet: "Less than anyone else's bet. Good hands, draws, and a lot of nothing.",
      call: "Stranger than a bet. They had a chance to raise and passed: often a medium hand, sometimes a trap.",
      check:
        "Weak, or bored, and occasionally a hand so good that they've suddenly developed patience.",
      raise:
        "Wider than the room's, so top pair with a good kicker doesn't have to run. A river raise is still mostly the goods, even here.",
    },
    beats: [
      "Let them bet. Check good hands, call down, and allow them to finish the story themselves.",
      "Widen your calls with pairs, and decide it before the river so you don't lose your nerve on the last bet.",
      "Sit on their left when you can: you act after the storm.",
      "Re-raise good hands before the flop. Ace-jack and tens go up in value a lot.",
    ],
    loses: [
      "Bluffing the ones who take a raise as an invitation. A few bet everything and fold to the first raise, but watch it happen before you count on it.",
      "Folding top pair to the second barrel, night after night, because this time it feels real.",
      "Joining in. Two maniacs is one too many and the other one is better at it.",
    ],
    spot: {
      vpip: [48, 72],
      pfr: [29, 47],
      aggression: { band: [68, 90], words: "Bets and raises far more than they call" },
      inTwenty: [7, 15],
      signs: [
        "Raising a third of the hands or more, from any seat.",
        "Three bets in a row, then a hand with no pair in it.",
        "The whole table has started limping and waiting.",
      ],
    },
    sure: "Aces twice in an orbit looks just like this, so wait for a showdown. You want to see the junk. Once you have, hold on to the read: they'll have it sometimes, and that doesn't mean they stopped bluffing. Do notice when a losing maniac goes quiet. The next big bet from someone who's gone quiet is a different player's.",
  },

  unknown: {
    type: "unknown",
    name: "Unknown",
    title: "Someone new",
    picture: "Just sat down. Could be anyone, so probably like most people here.",
    streets: {
      pre: "Assume the room's average: too many limps and calls, not many raises, and very few re-raises. A re-raise from a stranger is a strong hand until they show you otherwise.",
      flop: "Assume they call with pairs and draws and raise with two pair or better.",
      turn: "Assume that a second bet is mostly real. Most people run out of bluffs about here.",
      river:
        "Assume big bets are value and raises are very strong. The average player at $1/$2 bluffs rivers less than the math says they could.",
    },
    means: {
      bet: "Mostly a hand. Big leans strong, small leans weak, and neither one is a rule yet.",
      call: "Any pair or draw.",
      check: "Not much. Most people here bet a big hand instead of trapping with it.",
      raise: "Two pair or better, and closer to the nuts on the river.",
    },
    beats: [
      "Solid, simple poker: good hands in position, bet for value.",
      "Fold to river raises until they've earned a call.",
      "Watch the hands you're not in. That's when they stop being unknown.",
    ],
    loses: [
      "Big bluffs into someone you've never seen fold.",
      "Making up a whole personality from one hand, or from a hat.",
    ],
    spot: {
      vpip: [25, 40],
      pfr: [6, 15],
      aggression: { band: [34, 58], words: "No idea yet, which is the point" },
      inTwenty: [3, 10],
      signs: [
        "How they bought in: the full amount hints at a reg, a short round number at a rec.",
        "Whether they posted at once or waited for the big blind.",
        "The first hand they show down. Remember what they did with it on each street.",
      ],
    },
    sure: "It's a guess, and a guess about the whole room beats a guess about a stranger's haircut. Lean on it, then drop it as soon as you see a hand that disagrees.",
  },
};

export interface TendencyGuide {
  id: Tendency;
  name: string;
  /** What you'd have seen. */
  seen: Text;
  /** What to do about it. */
  so: Text;
}

export const TENDENCIES: Record<Tendency, TendencyGuide> = {
  "underbluffs-rivers": {
    id: "underbluffs-rivers",
    name: "Doesn't bluff rivers",
    seen: "Bets flops and turns with draws, then checks when they miss. The rivers they bet and showed were all good hands.",
    so: "Fold your bluff-catchers when they bet the river. Call earlier streets a little more freely, because the last bill often never comes.",
  },
  "overfolds-to-big-bets": {
    id: "overfolds-to-big-bets",
    name: "Folds to big bets",
    seen: "Called small bets all night and folded to a pot-sized one three times. The last fold was top pair, face up.",
    so: "Bluff big and bet value small. Keep the big bluffs for boards where one pair is the best they usually have.",
  },
  "calls-any-size": {
    id: "calls-any-size",
    name: "Calls any size",
    seen: "Called $20 and called $90 on the same kind of river with the same kind of hand.",
    so: "Make the value bet bigger. The size is free money. Don't bluff.",
  },
  "stabs-when-checked-to": {
    id: "stabs-when-checked-to",
    name: "Stabs when checked to",
    seen: "Two people check, and their chips are in before the second one has finished.",
    so: "Check good hands to them. A bet after everyone checks is worth much less than a bet into people.",
  },
  slowplays: {
    id: "slowplays",
    name: "Slowplays big hands",
    seen: "Checked a set twice, or only called with it, and then sprang to life on the river.",
    so: "Their checks and calls can hide a monster, so don't fire big at quiet lines. Their early bets are weaker for the same reason.",
  },
  "raises-only-the-nuts": {
    id: "raises-only-the-nuts",
    name: "Raises only the nuts",
    seen: "Just called with two pair and with a set. The one raise you saw was a full house.",
    so: "Fold nearly everything to a raise. Their calls are stronger than most people's, so slow down on the river after they've called twice.",
  },
  "barrels-too-much": {
    id: "barrels-too-much",
    name: "Can't stop betting",
    seen: "Bet the flop, bet the turn, bet the river, got called, turned over jack-high. Then did it again an hour later.",
    so: "Call down with decent pairs, and don't raise. A raise is the only thing that stops them.",
  },
  "gives-up-turns": {
    id: "gives-up-turns",
    name: "Gives up on turns",
    seen: "Bets most flops, then checks the turn and folds when somebody bets.",
    so: "Call the flop with almost anything reasonable and take it away on the turn. When they do bet twice, believe it.",
  },
};

export const PLAYER_TYPES: readonly PlayerType[] = [
  "nit",
  "reg",
  "rec",
  "station",
  "whale",
  "maniac",
  "unknown",
];

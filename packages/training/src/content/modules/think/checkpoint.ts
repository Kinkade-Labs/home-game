import { type Spot, vary } from "../../../spot";
import type { DrillItem } from "../../types";

const nitRaise: Spot = {
  id: "think.cp-aq-raised",
  hero: "BTN",
  cards: "Ah Qc",
  villains: { BB: { type: "nit", notes: "Has been reading the menu for an hour." } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Qs 9d 4c", acts: "BB check, BTN bet 14, BB raise 50" },
  },
};

const regChecks: Spot = {
  id: "think.cp-at-reg",
  hero: "BB",
  cards: "Ac Tc",
  villains: {
    BTN: {
      type: "reg",
      notes: "Bets good hands three times. Pays one bet with second pair to keep you honest.",
    },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Td 6s 2h", acts: "BB check, BTN bet 8, BB call" },
    turn: { card: "4c", acts: "BB check, BTN check" },
    river: { card: "4s", acts: "" },
  },
};

const recJacks: Spot = {
  id: "think.cp-jj-rec",
  hero: "CO",
  cards: "Jc Js",
  villains: {
    BB: {
      type: "rec",
      notes: "Calls two streets with top pair. Folded second pair twice tonight, to $35 and $40.",
    },
  },
  line: {
    pre: "CO raise 12, BB call",
    flop: { cards: "Qd 9h 5s", acts: "BB check, CO bet 12, BB call" },
    turn: { card: "3c", acts: "BB check" },
  },
};

const stationBusted: Spot = {
  id: "think.cp-busted-station",
  hero: "BTN",
  cards: "Kh Jh",
  villains: {
    BB: { type: "station", notes: "Has said “I'm not folding to you” to four different people." },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Qh 7h 3c", acts: "BB check, BTN bet 14, BB call" },
    turn: { card: "5s", acts: "BB check, BTN check" },
    river: { card: "2c", acts: "BB check" },
  },
};

const whaleKings: Spot = {
  id: "think.cp-kj-whale",
  hero: "CO",
  cards: "Kd Jd",
  stack: 300,
  villains: {
    BB: {
      type: "whale",
      notes: "Played ten of the last thirteen. Called three bets with bottom pair.",
    },
  },
  line: {
    pre: "CO raise 12, BB call",
    flop: { cards: "Ks Tc 4d", acts: "BB check, CO bet 18, BB call" },
    turn: { card: "4s", acts: "BB check, CO bet 45, BB call" },
    river: { card: "7h", acts: "BB check" },
  },
};

const maniacNines: Spot = {
  id: "think.cp-99-maniac",
  hero: "BB",
  cards: "9s 9d",
  villains: {
    BTN: {
      type: "maniac",
      notes: "Has bet every flop they've been checked to. Showed nine-high and jack-high.",
    },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Tc 5h 2s", acts: "BB check, BTN bet 16" },
  },
};

const queenThree: Spot = {
  id: "think.cp-q3",
  hero: "CO",
  cards: "Qd 3s",
  villains: { UTG: { type: "reg" }, BB: { type: "rec" } },
  line: { pre: "UTG raise 12" },
};

const eightsPlan: Spot = {
  id: "think.cp-88-plan",
  hero: "BTN",
  cards: "8s 8c",
  villains: { BB: { type: "rec", notes: "Quiet. The two rivers they've bet were both two pair." } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "9h 4d 2c", acts: "BB check, BTN bet 12, BB call" },
    turn: { card: "Kh", acts: "BB check, BTN check" },
    river: { card: "6s", acts: "BB bet 40" },
  },
};

const queensRiver: Spot = {
  id: "think.cp-qq-rec",
  hero: "HJ",
  cards: "Qc Qd",
  villains: {
    BB: {
      type: "rec",
      notes: "Two small leads tonight, one pair both times. One big one, and it was two pair.",
    },
  },
  line: {
    pre: "HJ raise 12, BB call",
    flop: { cards: "Jh 8c 3d", acts: "BB check, HJ bet 15, BB call" },
    turn: { card: "6s", acts: "BB check, HJ bet 35, BB call" },
    river: { card: "2h", acts: "BB bet 30" },
  },
};
const queensRiverBig = vary(queensRiver, {
  id: "think.cp-qq-rec-big",
  line: { river: { card: "2h", acts: "BB bet 100" } },
});
const queensManiacBig = vary(queensRiverBig, {
  id: "think.cp-qq-maniac-big",
  villains: {
    BB: {
      type: "maniac",
      notes:
        "Four big river bets shown tonight: six-high, a straight, jack-high, fours. Asked if anyone was hungry after each.",
    },
  },
});
const jackTenRec = vary(queensRiver, { id: "think.cp-jt-rec", cards: "Jc Tc" });

export const CHECKPOINT: DrillItem[] = [
  {
    id: "queen-three",
    table: { spot: queenThree },
    tags: { level: 1, street: "pre", depth: "normal" },
    questions: [
      {
        id: "move",
        think: "choose",
        concepts: ["range"],
        kind: "act",
        prompt: "$12 to call, three people still to act behind you.",
        options: [
          {
            id: "fold",
            act: "fold",
            verdict: "best",
            why: "That took you longer to read than to play.",
          },
          {
            id: "call",
            act: "call",
            verdict: "wrong",
            why: "If a queen comes, you've got the worst one.",
          },
          {
            id: "raise",
            act: "raise",
            to: 40,
            verdict: "wrong",
            why: "Somebody raised first to act. Pick a better one to argue with.",
          },
        ],
        explain: "A raise from up front is a good hand. Yours isn't. No questions needed.",
      },
    ],
  },
  {
    id: "menu",
    table: { spot: nitRaise },
    tags: {
      level: 2,
      players: ["nit"],
      street: "flop",
      depth: "normal",
      position: "in",
      pot: "single",
      multiway: false,
    },
    questions: [
      {
        id: "read",
        think: "read",
        concepts: ["nit", "range"],
        kind: "choice",
        prompt:
          "You bet $14 with top pair, top kicker. The nit, first raise in an hour, makes it $50. What's that, mostly?",
        options: [
          {
            id: "sets",
            label: "Nines or fours",
            verdict: "best",
            why: "They called ten dollars hoping for exactly this flop.",
          },
          {
            id: "queen",
            label: "K-Q, protecting it",
            verdict: "wrong",
            why: "K-Q calls. One pair isn't a hand they raise.",
          },
          {
            id: "draw",
            label: "J-T, taking a shot",
            verdict: "wrong",
            why: "Others would. This one hasn't taken a shot at anything but the soup.",
          },
        ],
        explain:
          "Six ways to have a set and very little else that raises. Queens would have re-raised you before the flop.",
      },
      {
        id: "move",
        think: "choose",
        concepts: ["nit"],
        kind: "act",
        prompt: "$36 to call, $140 behind it.",
        options: [
          {
            id: "fold",
            act: "fold",
            verdict: "best",
            why: "You lose $24 with a good hand. That's a good result against a set.",
          },
          {
            id: "call",
            act: "call",
            verdict: "wrong",
            why: "What turn are you hoping for? And what do you do when they bet it?",
          },
          {
            id: "shove",
            act: "allin",
            verdict: "wrong",
            why: "The hands that call are the hands you just named.",
          },
        ],
        explain:
          "Best hand you've had in an hour, and it's a fold. From a maniac the same $50 would be an easy call.",
      },
    ],
  },
  {
    id: "quiet-turn",
    table: { spot: regChecks },
    tags: {
      level: 3,
      players: ["reg"],
      street: "river",
      depth: "normal",
      position: "out",
      pot: "single",
      multiway: false,
    },
    questions: [
      {
        id: "read",
        think: "read",
        concepts: ["reg", "range"],
        kind: "pick",
        prompt:
          "The reg bet the flop and checked the [4c]. The river pairs the four. “Bets good hands three times.” What's still likely?",
        options: [
          { id: "nines", label: "9-9 and 8-8", right: true },
          { id: "ace-king", label: "A-K and K-J", right: true },
          { id: "six", label: "A-6", right: true },
          { id: "queens", label: "Q-Q", right: false, why: "It'd be on its third bet by now." },
          {
            id: "tens",
            label: "T-T",
            right: false,
            why: "You've got one of the tens, the board has another, and it would have bet again.",
          },
        ],
        explain: "Middling pairs and big cards that gave up. Your tens are ahead of the lot.",
      },
      {
        id: "move",
        think: "choose",
        concepts: ["value-bet"],
        kind: "act",
        prompt: "You're first. $37 in the middle.",
        options: [
          {
            id: "check",
            act: "check",
            verdict: "fine",
            why: "Now and then A-K bluffs. Mostly eights turn over and say “nice hand”.",
          },
          {
            id: "half",
            act: "bet",
            size: 0.5,
            verdict: "best",
            why: "“Pays one bet with second pair.” Here's one bet.",
          },
          {
            id: "huge",
            act: "bet",
            size: 2.5,
            verdict: "wrong",
            why: "Nines were going to keep you honest. Not for $95.",
          },
        ],
        explain:
          "I'm betting so that nines, eights and a six call. There's your blank filled in, by someone who told you they would.",
      },
    ],
  },
  {
    id: "jacks-under-queen",
    table: { spot: recJacks },
    tags: {
      level: 2,
      players: ["rec"],
      street: "turn",
      depth: "normal",
      position: "in",
      pot: "single",
      multiway: false,
    },
    questions: [
      {
        id: "job",
        think: "predict",
        concepts: ["value-bet", "showdown-value"],
        kind: "sort",
        prompt: "Say you bet $40 into $49. What does each group do?",
        buckets: [
          { id: "call-beats", label: "Calls, beats you" },
          { id: "folds", label: "Folds" },
        ],
        items: [
          { id: "queens", label: "K-Q, Q-T, Q-8", hands: "KQ, QT, Q8", in: "call-beats" },
          { id: "nines", label: "A-9, T-9, 9-8", hands: "A9, T9, 98", in: "folds" },
          { id: "fives", label: "A-5, 6-5", hands: "A5, 65", in: "folds" },
          { id: "sets", label: "9-9 and 5-5", hands: "99, 55", in: "call-beats" },
          { id: "eights", label: "8-8 and 7-7", hands: "88, 77", in: "folds" },
        ],
        explain:
          "Everything you beat leaves, and everything that beats you stays. Against a rec who hangs on to nines you'd sort this differently, and betting would be right.",
      },
      {
        id: "move",
        think: "choose",
        concepts: ["showdown-value"],
        kind: "act",
        prompt: "They've checked. $49 in the middle.",
        options: [
          {
            id: "check",
            act: "check",
            verdict: "best",
            why: "Your jacks win plenty of these for nothing.",
          },
          {
            id: "small",
            act: "bet",
            size: 0.35,
            verdict: "fine",
            why: "It's the $40 bets they've folded to. $17 is a price a nine can pay.",
          },
          {
            id: "big",
            act: "bet",
            size: 0.82,
            verdict: "wrong",
            why: "You've just sorted what it does.",
          },
        ],
        explain:
          "If the bet has a job, it's a small one, aimed at the nines. If you want the big one, wait until you've got the queen.",
      },
    ],
  },
  {
    id: "not-folding-to-you",
    table: { spot: stationBusted },
    tags: {
      level: 1,
      players: ["station"],
      street: "river",
      depth: "normal",
      position: "in",
      pot: "single",
      multiway: false,
    },
    questions: [
      {
        id: "read",
        think: "read",
        concepts: ["station", "range"],
        kind: "choice",
        prompt:
          "The hearts missed and you've got king-high. The station checks. What have they got, mostly?",
        options: [
          {
            id: "pair",
            label: "A pair of something",
            verdict: "best",
            why: "They called the flop and the board stayed low.",
          },
          {
            id: "nothing",
            label: "A miss, like yours",
            verdict: "wrong",
            why: "Some. Fewer than you'd like.",
          },
          {
            id: "monster",
            label: "Something huge, being sly",
            verdict: "wrong",
            why: "Sly isn't in the repertoire.",
          },
        ],
        explain: "Queens, sevens, threes, and a few draws that missed with you.",
      },
      {
        id: "move",
        think: "choose",
        concepts: ["station", "bluff"],
        kind: "act",
        prompt: "$49 in the middle.",
        options: [
          {
            id: "check",
            act: "check",
            verdict: "best",
            why: "You lose the pot and keep the rest.",
          },
          {
            id: "half",
            act: "bet",
            size: 0.6,
            verdict: "wrong",
            why: "“I'm not folding to you.” They've said it four times.",
          },
          {
            id: "big",
            act: "bet",
            size: 1.5,
            verdict: "wrong",
            why: "It's a bigger present, that's all.",
          },
        ],
        explain:
          "You needed a better hand that folds. This person has the better hand and doesn't do the other thing.",
      },
    ],
  },
  {
    id: "ten-of-thirteen",
    table: { spot: whaleKings },
    tags: {
      level: 2,
      players: ["whale"],
      street: "river",
      depth: "deep",
      position: "in",
      pot: "single",
      multiway: false,
    },
    questions: [
      {
        id: "fear",
        think: "read",
        concepts: ["whale", "combo"],
        kind: "choice",
        prompt:
          "The whale has called twice on [Ks Tc 4d 4s 7h]. A voice says “they've got a four”. How do you answer it?",
        options: [
          {
            id: "right",
            label: "Good point. A whale plays any four",
            verdict: "wrong",
            why: "They do, and they play any ten and any king as well. There are only two fours left.",
          },
          {
            id: "never",
            label: "They can't have a four, they'd have raised",
            verdict: "wrong",
            why: "Don't replace a fear with a hope. They can have it.",
          },
          {
            id: "and",
            label: "Maybe. They've also got every king, ten and seven",
            verdict: "best",
            why: "The four's on the list. It's a short line on a long list.",
          },
        ],
        explain:
          "And what else? Kings with bad kickers, lots of tens, missed Q-J, a seven that's just arrived.",
      },
      {
        id: "move",
        think: "choose",
        concepts: ["value-bet", "whale"],
        kind: "act",
        prompt: "They check. $151 in the middle, $225 behind.",
        options: [
          {
            id: "check",
            act: "check",
            verdict: "wrong",
            why: "They called three bets with bottom pair. Give them the chance.",
          },
          {
            id: "small",
            act: "bet",
            size: 0.33,
            verdict: "fine",
            why: "They'd call this with a feeling.",
          },
          {
            id: "big",
            act: "bet",
            size: 0.75,
            verdict: "best",
            why: "Tens and worse kings pay it. That's a lot of hands.",
          },
        ],
        explain:
          "You'll run into a four now and then, and it'll be memorable. The tens won't be, and there are more of them.",
      },
    ],
  },
  {
    id: "every-flop",
    table: { spot: maniacNines },
    tags: {
      level: 2,
      players: ["maniac"],
      street: "flop",
      depth: "normal",
      position: "out",
      pot: "single",
      multiway: false,
    },
    questions: [
      {
        id: "read",
        think: "read",
        concepts: ["maniac"],
        kind: "choice",
        prompt: "The maniac bets $16 into $21. What does the bet tell you?",
        options: [
          {
            id: "ten",
            label: "They've got a ten or better",
            verdict: "wrong",
            why: "From somebody who doesn't bet every flop.",
          },
          {
            id: "little",
            label: "That they were checked to",
            verdict: "best",
            why: "It's happened every time, with everything.",
          },
          {
            id: "weak",
            label: "That they've got nothing",
            verdict: "wrong",
            why: "They bet tens this way too. You're no wiser.",
          },
        ],
        explain:
          "Their list is as long as it was before the bet. Nines do well against a long list.",
      },
      {
        id: "move",
        think: "choose",
        concepts: ["maniac", "giving-rope"],
        kind: "act",
        prompt: "$16 to call. And have a think about the turn while you're at it.",
        options: [
          {
            id: "fold",
            act: "fold",
            verdict: "wrong",
            why: "One ten on the board and you're off? They'd love that.",
          },
          {
            id: "call",
            act: "call",
            verdict: "best",
            why: "And you're calling again on most turns. They're going to bet those too.",
          },
          {
            id: "raise",
            act: "raise",
            size: 0.75,
            verdict: "wrong",
            why: "The junk leaves and the tens stay. You had the junk paying you.",
          },
        ],
        explain:
          "Calling once is easy. The plan has to include the second bet, or you've paid $16 to fold later.",
      },
    ],
  },
  {
    id: "two-pair-twice",
    table: { spot: eightsPlan },
    tags: {
      level: 2,
      players: ["rec"],
      street: "river",
      depth: "normal",
      position: "in",
      pot: "single",
      multiway: false,
    },
    questions: [
      {
        id: "argue",
        think: "predict",
        concepts: ["line", "showdown-value"],
        kind: "choice",
        prompt:
          "You checked the turn with eights to get to the end cheaply. Now this rec bets $40 into $45. The two rivers they've bet tonight were both two pair. Does folding argue with your turn check?",
        options: [
          {
            id: "yes",
            label: "Yes. I checked to win at showdown, so I have to call",
            verdict: "wrong",
            why: "That holds against somebody who bluffs. You checked against somebody who doesn't.",
          },
          {
            id: "no",
            label: "No. I wanted a free look, and their bet's an honest one",
            verdict: "best",
            why: "Check, and fold if they bet. It was a plan all along.",
          },
          {
            id: "sunk",
            label: "It doesn't matter. The turn's in the past",
            verdict: "wrong",
            why: "Then you'd never find out whether your plans make sense.",
          },
        ],
        explain:
          "The same two actions can be a contradiction against one person and a plan against another.",
      },
      {
        id: "move",
        think: "choose",
        concepts: ["showdown-value"],
        kind: "act",
        prompt: "$40 to call, $85 in the middle.",
        options: [
          {
            id: "fold",
            act: "fold",
            verdict: "best",
            why: "A nine beats you as well, and they'd rather check that.",
          },
          {
            id: "call",
            act: "call",
            verdict: "wrong",
            why: "You need 32%. Where's it coming from?",
          },
          {
            id: "raise",
            act: "allin",
            verdict: "wrong",
            why: "Two pair isn't leaving. You've never seen them leave.",
          },
        ],
        explain:
          "Boring, cheap and right. You saved $40 by paying attention to two hands you weren't in.",
      },
    ],
  },
  {
    id: "reasons-given",
    tags: { level: 2 },
    questions: [
      {
        id: "sentence",
        think: "goal",
        concepts: ["value-bet", "bluff", "equity-denial"],
        kind: "pick",
        prompt:
          "Four people explain a bet. Which of them could make money with the reason they gave?",
        options: [
          { id: "worse", label: "“So that a worse ace calls. She never folds one.”", right: true },
          {
            id: "protect",
            label: "“To protect my hand. He's not folding, though.”",
            right: false,
            why: "Then it isn't protecting anything. It might be value; that's another reason.",
          },
          {
            id: "tens",
            label: "“So that tens fold. I've got ace-high and he hates this card.”",
            right: true,
          },
          {
            id: "find-out",
            label: "“To find out if she's got the king.”",
            right: false,
            why: "It costs $60 and the answer's usually yes.",
          },
        ],
        explain:
          "The good ones have a hand in them and say what it does. That's the test, whoever's talking.",
      },
    ],
  },
  {
    id: "queens-four-ways",
    tags: { level: 3, street: "river", position: "in", pot: "single", depth: "normal" },
    questions: [],
    whatIf: {
      id: "queens",
      title: "Queens, and a river bet",
      start: {
        table: { spot: queensRiver },
        question: {
          id: "small",
          think: "choose",
          concepts: ["range", "bet-sizing-tell"],
          kind: "act",
          prompt:
            "You've bet twice and been called twice. Now the rec leads out for $30 into $125. You've seen them do this twice tonight, with one pair each time.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "wrong",
              why: "It's been one pair both times. You've got a bigger one.",
            },
            {
              id: "call",
              act: "call",
              verdict: "fine",
              why: "You win. You also win when you raise, and it's more.",
            },
            {
              id: "raise",
              act: "raise",
              size: 0.4,
              verdict: "best",
              why: "K-J and A-J have put themselves on show. Ask for a bit more.",
            },
          ],
          explain:
            "A small lead from this person is a jack, usually. You beat jacks, and a jack can call $100 or so.",
        },
      },
      twists: [
        {
          id: "big",
          changes: "size",
          from: "start",
          say: "Same rec, same cards. Now they bet $100.",
          table: { spot: queensRiverBig },
          question: {
            id: "big",
            think: "choose",
            concepts: ["bet-sizing-tell", "range"],
            kind: "act",
            prompt: "$100 to call, $225 in the middle.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "best",
                why: "The one time they went big it was two pair. Jack-eight, a set, five-four.",
              },
              {
                id: "call",
                act: "call",
                verdict: "wrong",
                why: "You need 31%, and everything you've seen says the big number is the good hands.",
              },
              {
                id: "shove",
                act: "allin",
                verdict: "wrong",
                why: "Into the hands you just named.",
              },
            ],
            explain:
              "One hand isn't a lot of evidence, but it agrees with how most recs bet: small when they hope, big when they like it. If you'd seen a couple of big ones turn out to be missed draws, you'd be calling.",
          },
          shift:
            "Your queens and the board stayed put. Seventy dollars more and it's a different list.",
        },
        {
          id: "maniac",
          changes: "player",
          from: "last",
          say: "Same $100. The person who bet it has shown four of these tonight: six-high, a straight, jack-high and fours.",
          table: { spot: queensManiacBig },
          question: {
            id: "maniac",
            think: "choose",
            concepts: ["maniac"],
            kind: "act",
            prompt: "$100 to call.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "wrong",
                why: "The big number was information from the rec. Here it's a habit.",
              },
              {
                id: "call",
                act: "call",
                verdict: "best",
                why: "Jacks, eights, Q-T, and whatever six-high turns into.",
              },
              {
                id: "shove",
                act: "allin",
                verdict: "wrong",
                why: "The six-highs fold. They're who you're calling for.",
              },
            ],
            explain:
              "They'll have it sometimes. You need them not to have it one time in three, and tonight it's been three in four.",
          },
          shift:
            "Same number, same cards, and now it's a call. What changed is who picks that number, and with what.",
        },
        {
          id: "jack-ten",
          changes: "cards",
          from: "start",
          say: "Back to the rec's $30 lead. You've got [Jc Tc] now, not queens.",
          table: { spot: jackTenRec },
          question: {
            id: "jack-ten",
            think: "goal",
            concepts: ["value-bet", "range"],
            kind: "act",
            prompt: "$30 to call, $155 in the middle.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "wrong",
                why: "You need one time in six, and eights lead small too.",
              },
              {
                id: "call",
                act: "call",
                verdict: "best",
                why: "Ahead of the eights and J-9, behind the better jacks. A call covers all of it.",
              },
              {
                id: "raise",
                act: "raise",
                size: 0.4,
                verdict: "wrong",
                why: "K-J and A-J call that. They were behind queens. They're ahead of you.",
              },
            ],
            explain:
              "With queens, a raise got called by worse jacks. With jack-ten it gets called by better ones.",
          },
          shift:
            "They've got exactly the same hands as the first time. The raise lost its job, and the call kept its own.",
        },
      ],
      lesson:
        "Size, person, cards. Each time, one of the four answers moved and the others stayed where they were.",
    },
  },
];

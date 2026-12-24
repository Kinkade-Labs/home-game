import { type Spot, vary } from "../../../spot";
import type { DrillItem } from "../../types";

const aceKingMissed: Spot = {
  id: "multiway.check-ak-queen-high",
  stack: 300,
  hero: "BB",
  cards: "Ad Kc",
  villains: {
    UTG: { type: "reg" },
    CO: { type: "rec" },
    BTN: { type: "rec" },
  },
  line: {
    pre: "UTG raise 10, CO call, BTN call, BB call",
    flop: { cards: "Qh 7s 3d", acts: "BB check, UTG bet 22, CO call, BTN fold" },
  },
};

const jacksOverpair: Spot = {
  id: "multiway.check-jj-overpair",
  stack: 300,
  hero: "BTN",
  cards: "Jc Js",
  villains: { CO: { type: "rec" }, BB: { type: "rec" } },
  line: {
    pre: "CO call, BTN raise 12, BB call, CO call",
    flop: { cards: "Td 6c 2h", acts: "BB check, CO check" },
  },
};

const ninesManiacLast: Spot = {
  id: "multiway.check-99-maniac-last",
  stack: 300,
  hero: "UTG",
  cards: "9d 9s",
  villains: {
    HJ: { type: "rec" },
    CO: { type: "nit" },
    BTN: { type: "maniac", notes: "Bet the last four pots that were checked to him." },
  },
  line: {
    pre: "UTG raise 10, HJ call, CO call, BTN call",
    flop: { cards: "9h 8h 5c", acts: "" },
  },
};

const eightsStationNext: Spot = {
  id: "multiway.check-88-station-next",
  stack: 300,
  hero: "SB",
  cards: "8d 8c",
  villains: {
    HJ: { type: "station" },
    BTN: { type: "reg", notes: "Hasn't bluffed into two people all night." },
  },
  line: {
    pre: "HJ call, BTN raise 12, SB call, BB fold, HJ call",
    flop: { cards: "Kh 8s 4c", acts: "" },
  },
};

const comboDrawMiddle: Spot = {
  id: "multiway.check-87-big-draw-middle",
  stack: 300,
  hero: "CO",
  cards: "8s 7s",
  villains: { HJ: { type: "rec" }, BTN: { type: "station" }, BB: { type: "rec" } },
  line: {
    pre: "HJ raise 10, CO call, BTN call, BB call",
    flop: { cards: "9s 6d 2s", acts: "BB check, HJ bet 25" },
  },
};

const limpedNuts: Spot = {
  id: "multiway.check-65-limped-nuts",
  hero: "BB",
  cards: "6c 5c",
  villains: {
    UTG: { type: "rec" },
    HJ: { type: "rec" },
    BTN: { type: "station" },
    SB: { type: "rec" },
  },
  line: {
    pre: "UTG call, HJ call, BTN call, SB call",
    flop: { cards: "8d 7c 4s", acts: "SB check" },
  },
};

const stationKills: Spot = {
  id: "multiway.check-76-station-in",
  stack: 300,
  hero: "BTN",
  cards: "7h 6h",
  villains: {
    SB: { type: "rec" },
    BB: { type: "station" },
    HJ: { type: "nit" },
  },
  line: {
    pre: "HJ call, BTN raise 12, SB call, BB call, HJ call",
    flop: { cards: "Ac Jd 4s", acts: "SB check, BB check, HJ check, BTN check" },
    turn: { card: "Jh", acts: "SB check, BB check, HJ check" },
  },
};

const aceTwoRecs: Spot = {
  id: "multiway.check-t9-second-ace",
  stack: 300,
  hero: "BTN",
  cards: "Th 9h",
  villains: { SB: { type: "rec" }, BB: { type: "rec" } },
  line: {
    pre: "BTN raise 10, SB call, BB call",
    flop: { cards: "As 8d 3c", acts: "SB check, BB check, BTN check" },
    turn: { card: "Ad", acts: "SB check, BB check" },
  },
};

const smallLeadAndCall: Spot = {
  id: "multiway.check-ak-lead-and-call",
  stack: 300,
  hero: "BTN",
  cards: "As Kh",
  villains: {
    HJ: { type: "rec" },
    SB: { type: "rec" },
    BB: { type: "station" },
  },
  line: {
    pre: "HJ call, BTN raise 12, SB call, BB call, HJ call",
    flop: { cards: "Kd Tc 5h", acts: "SB bet 15, BB fold, HJ call" },
  },
};

const aceTenQuiet: Spot = {
  id: "multiway.check-at-five-ways",
  stack: 300,
  hero: "BTN",
  cards: "Ad Td",
  villains: {
    UTG: { type: "rec" },
    CO: { type: "rec" },
    SB: { type: "rec" },
    BB: { type: "station" },
  },
  line: {
    pre: "UTG call, CO call, BTN raise 14, SB call, BB call, UTG call, CO call",
    flop: { cards: "Ah 7c 2s", acts: "SB check, BB check, UTG check, CO check" },
  },
};
const aceTenRaised = vary(aceTenQuiet, {
  id: "multiway.check-at-raised",
  line: {
    flop: {
      cards: "Ah 7c 2s",
      acts: "SB check, BB check, UTG check, CO check, BTN bet 20, SB fold, BB call, UTG raise 75, CO fold",
    },
  },
});

const aceQueenSide: Spot = {
  id: "multiway.check-aq-one-all-in",
  hero: "CO",
  cards: "As Qd",
  villains: { HJ: { type: "rec", stack: 50 }, BB: { type: "rec" } },
  line: {
    pre: "HJ raise 12, CO call, BB call",
    flop: { cards: "Qh 9s 4d", acts: "BB check, HJ allin, CO call, BB call" },
    turn: { card: "6c", acts: "BB check" },
  },
};

const sixesTwoCallers: Spot = {
  id: "multiway.check-66-who-listens",
  hero: "BTN",
  cards: "6c 6d",
  villains: {
    UTG: { type: "whale", notes: "Called $60 on a turn tonight with a gutshot. Hit it, too." },
    BB: { type: "station" },
  },
  line: {
    pre: "UTG call, BTN raise 12, BB call, UTG call",
    flop: { cards: "Js 6s 5h", acts: "BB check, UTG check" },
  },
};

export const CHECKPOINT: DrillItem[] = [
  {
    id: "ak-queen-high",
    table: { spot: aceKingMissed },
    tags: {
      level: 1,
      players: ["reg", "rec"],
      street: "flop",
      depth: "deep",
      position: "out",
      pot: "single",
      multiway: true,
    },
    questions: [
      {
        id: "read",
        think: "read",
        concepts: ["multiway", "range"],
        kind: "choice",
        prompt:
          "The reg raised under the gun and bet $22 into three people. The cutoff called. What do they have between them?",
        options: [
          {
            id: "cbet",
            label: "The usual bet from him, and a float from the other one",
            verdict: "wrong",
            why: "That's the heads-up version of both of them. People don't float with someone behind and someone in front.",
          },
          {
            id: "pairs",
            label: "At least one queen or better, most of the time",
            verdict: "best",
            why: "A bet into three from the tightest seat, and a call with the button still to act.",
          },
          {
            id: "draws",
            label: "Mostly draws, on a board like this",
            verdict: "wrong",
            why: "Queen-seven-three with no flush draw. What would they be drawing to?",
          },
        ],
        explain: "Two people have put $22 in on a dry flop. They like their pairs.",
      },
      {
        id: "act",
        think: "choose",
        concepts: ["pot-odds"],
        kind: "act",
        prompt: "$22 to you, $85 in the middle.",
        options: [
          {
            id: "fold",
            act: "fold",
            verdict: "best",
            why: "Six cards at best, some of them no good, and nothing cheap about the turn.",
          },
          {
            id: "call",
            act: "call",
            verdict: "wrong",
            why: "You need 21%. Against a raiser's bet and a caller you're somewhere between 10 and 15, first to act for two more streets.",
          },
          {
            id: "raise",
            act: "raise",
            size: 0.7,
            verdict: "wrong",
            why: "To fold out a queen *and* another queen?",
          },
        ],
        explain: "Ace-king that missed, two people who didn't. Next hand.",
      },
    ],
  },
  {
    id: "jj-on-ten-high",
    table: { spot: jacksOverpair },
    tags: {
      level: 1,
      players: ["rec"],
      street: "flop",
      depth: "deep",
      position: "in",
      pot: "single",
      multiway: true,
    },
    questions: [
      {
        id: "read",
        think: "predict",
        concepts: ["value-target"],
        kind: "choice",
        prompt:
          "Two recs check to you. If you bet and they *both* call, what are you usually looking at?",
        options: [
          {
            id: "better",
            label: "At least one hand that beats jacks",
            verdict: "wrong",
            why: "Sets and ten-six. There are a few, but not many, and those often raise.",
          },
          {
            id: "overcards",
            label: "Two people with big cards, hoping",
            verdict: "wrong",
            why: "One might peel. Most ace-queens let go when there are two others in.",
          },
          {
            id: "worse",
            label: "Tens, sixes and smaller pocket pairs",
            verdict: "best",
            why: "All worse. You're still about 57% to win against two hands like that.",
          },
        ],
        explain: "Picture two calls. On ten-six-two with jacks, two calls is a good picture.",
      },
      {
        id: "act",
        think: "choose",
        concepts: ["value-bet"],
        kind: "act",
        prompt: "$37 in the middle.",
        options: [
          {
            id: "check",
            act: "check",
            verdict: "wrong",
            why: "Any queen, king or ace on the turn and you'll wish they'd paid.",
          },
          {
            id: "half",
            act: "bet",
            size: 0.5,
            verdict: "best",
            why: "$19. Three of you, a clear overpair, and nobody left to bet it for you.",
          },
          {
            id: "pot",
            act: "bet",
            size: 1.75,
            verdict: "wrong",
            why: "$65 turns sixes and eights into folds.",
          },
        ],
        explain: "Nothing clever. A good hand, two callers with worse, and you're last.",
      },
    ],
  },
  {
    id: "nines-out-front",
    table: { spot: ninesManiacLast },
    tags: {
      level: 2,
      players: ["maniac", "rec", "nit"],
      street: "flop",
      depth: "deep",
      position: "out",
      pot: "single",
      multiway: true,
    },
    questions: [
      {
        id: "read",
        think: "read",
        concepts: ["maniac"],
        kind: "choice",
        prompt:
          "Top set, first to act, three behind you. Which one of them decides how you play this?",
        options: [
          {
            id: "nit",
            label: "The nit in the cutoff",
            verdict: "wrong",
            why: "If he raises you, you'll listen. He isn't going to start anything.",
          },
          {
            id: "maniac",
            label: "The maniac on the button",
            verdict: "best",
            why: "He's last, and he's bet four in a row when it was checked to him.",
          },
          {
            id: "rec",
            label: "The rec next to me",
            verdict: "wrong",
            why: "He might bet an overpair. He might not.",
          },
        ],
        explain: "Look for whoever will put the first chip in.",
      },
      {
        id: "act",
        think: "choose",
        concepts: ["check-raise"],
        kind: "act",
        prompt: "$43 in the middle.",
        options: [
          {
            id: "check",
            act: "check",
            verdict: "best",
            why: "A wet board, three people, and him. Somebody bets, and then you raise.",
          },
          {
            id: "half",
            act: "bet",
            size: 0.5,
            verdict: "fine",
            why: "Solid. Hearts and pairs call. You'll never see the seven-high he'd have fired.",
          },
          {
            id: "pot",
            act: "bet",
            size: 1.5,
            verdict: "wrong",
            why: "It gets rid of the two you beat and leaves the one who's flopped a straight.",
          },
        ],
        explain:
          "If the button were one more quiet rec, you'd bet it yourself and nobody would blame you.",
      },
    ],
  },
  {
    id: "eights-next-to-her",
    table: { spot: eightsStationNext },
    tags: {
      level: 2,
      players: ["station", "reg"],
      street: "flop",
      depth: "deep",
      position: "out",
      pot: "single",
      multiway: true,
    },
    questions: [
      {
        id: "read",
        think: "read",
        concepts: ["station", "value-target"],
        kind: "choice",
        prompt:
          "A set of eights in the small blind. Station next, then the reg who raised. If you check, what's likely?",
        options: [
          {
            id: "he-bets",
            label: "He bets, as the raiser should",
            verdict: "wrong",
            why: "Into one person, sure. Look at what he's actually been doing.",
          },
          {
            id: "she-bets",
            label: "She bets any king",
            verdict: "wrong",
            why: "She calls with any king. It's a different skill.",
          },
          {
            id: "checked",
            label: "She checks, and unless he has a king, so does he",
            verdict: "best",
            why: "He hasn't bluffed into two people all night, and she isn't a bettor.",
          },
        ],
        explain: "One won't bluff and the other won't bet. That's a lot of free turns.",
      },
      {
        id: "act",
        think: "choose",
        concepts: ["donk-bet", "value-bet"],
        kind: "act",
        prompt: "$38 in there, you're first.",
        options: [
          {
            id: "check",
            act: "check",
            verdict: "fine",
            why: "The standard play. You need the reg to have a king.",
          },
          {
            id: "half",
            act: "bet",
            size: 0.55,
            verdict: "best",
            why: "$20. She calls with any king, any four and most pocket pairs, before he gets a say.",
          },
          {
            id: "big",
            act: "bet",
            size: 2,
            verdict: "wrong",
            why: "Even she knows $75 into $38 is odd.",
          },
        ],
        explain: "The customer's between you and the raiser, so go to her directly.",
      },
    ],
  },
  {
    id: "big-draw-in-the-middle",
    table: { spot: comboDrawMiddle },
    tags: {
      level: 2,
      players: ["rec", "station"],
      street: "flop",
      depth: "deep",
      position: "middle",
      pot: "single",
      multiway: true,
    },
    questions: [
      {
        id: "read",
        think: "goal",
        concepts: ["combo-draw", "out"],
        kind: "number",
        prompt:
          "You're in the middle: bettor on one side, two people behind you. How many cards make you a straight or a flush on the turn?",
        hint: "Nine spades, then tens and fives. Don't count any twice.",
        answer: 15,
        within: 0,
        unit: "outs",
        explain:
          "Nine spades, four tens and four fives, less the ten and five of spades you've already counted. Fifteen.",
      },
      {
        id: "act",
        think: "choose",
        concepts: ["semi-bluff", "multiway"],
        kind: "act",
        prompt: "$25 to you, $66 in the middle. The station and the big blind are still to come.",
        options: [
          {
            id: "fold",
            act: "fold",
            verdict: "wrong",
            why: "Folding in the middle is for hands that hate company. You're about even against the bettor and still over 40% three-handed.",
          },
          {
            id: "call",
            act: "call",
            verdict: "best",
            why: "Let them come. The station won't fold to a raise anyway, and she'll pay when you hit.",
          },
          {
            id: "raise",
            act: "raise",
            size: 0.9,
            verdict: "fine",
            why: "It can't be far wrong with fifteen outs. It works better without a station behind you.",
          },
        ],
        explain:
          "The raise wants folds and there's somebody here who doesn't sell them. The call wants customers and there are two behind you.",
      },
    ],
  },
  {
    id: "limped-monster",
    table: { spot: limpedNuts },
    tags: {
      level: 1,
      players: ["rec", "station"],
      street: "flop",
      depth: "normal",
      position: "middle",
      pot: "limped",
      multiway: true,
    },
    questions: [
      {
        id: "read",
        think: "read",
        concepts: ["limp"],
        kind: "choice",
        prompt:
          "Nobody raised. You're in the big blind with the best possible hand. Who's going to bet if you don't?",
        options: [
          {
            id: "nobody",
            label: "Nobody I'd rely on",
            verdict: "best",
            why: "No raiser, a $10 pot, and four people who paid $2 to look at cards.",
          },
          {
            id: "button",
            label: "The button, since it'll be checked to them",
            verdict: "wrong",
            why: "The button's a station.",
          },
          {
            id: "anyone",
            label: "Anyone with an eight, to protect it",
            verdict: "wrong",
            why: "Maybe one time in three. They'd call with it nearly every time.",
          },
        ],
        explain: "In a raised pot the raiser starts things. Here it's you or it's nobody.",
      },
      {
        id: "act",
        think: "choose",
        concepts: ["value-bet", "limp"],
        kind: "act",
        prompt: "$10 in the middle, $198 behind.",
        options: [
          {
            id: "check",
            act: "check",
            verdict: "wrong",
            why: "Any six, five, nine, ten or jack makes this board uglier. Now's when they pay.",
          },
          {
            id: "third",
            act: "bet",
            size: 0.3,
            verdict: "fine",
            why: "$3. It's called by everyone and it's still $3.",
          },
          {
            id: "pot",
            act: "bet",
            size: 1.2,
            verdict: "best",
            why: "$12. Eights, sevens, nines and tens with a draw all call, and you've got $198 to get in.",
          },
          {
            id: "huge",
            act: "bet",
            size: 5,
            verdict: "wrong",
            why: "$50 to win $10. Congratulations on the $10.",
          },
        ],
        explain: "Small pot, big stack, great hand. Start now, around the size of the pot.",
      },
    ],
  },
  {
    id: "second-jack",
    table: { spot: stationKills },
    tags: {
      level: 2,
      players: ["station", "nit", "rec"],
      street: "turn",
      depth: "deep",
      position: "in",
      pot: "single",
      multiway: true,
    },
    questions: [
      {
        id: "read",
        think: "predict",
        concepts: ["fold-equity"],
        kind: "choice",
        prompt: "Everybody's checked twice and another jack's come. Who are you thinking about?",
        options: [
          {
            id: "nit",
            label: "The hijack",
            verdict: "wrong",
            why: "He folds everything but an ace or a jack, and he'd have said something by now.",
          },
          {
            id: "rec",
            label: "The small blind",
            verdict: "wrong",
            why: "He could go either way. He's not the one who settles it.",
          },
          {
            id: "station",
            label: "The big blind",
            verdict: "best",
            why: "She'll call with a four. She'll call with a shy ace. She'll call to see what you've got.",
          },
        ],
        explain:
          "Start with the one least likely to fold. All three can't fold more often than she does, so if she won't, the others don't come into it.",
      },
      {
        id: "act",
        think: "choose",
        concepts: ["bluff", "multiway"],
        kind: "act",
        prompt: "Seven-high on the button. $48.",
        options: [
          {
            id: "check",
            act: "check",
            verdict: "best",
            why: "Three folds needed and one of them's a station. It's free to look at the river.",
          },
          {
            id: "third",
            act: "bet",
            size: 0.38,
            verdict: "wrong",
            why: "Weak aces check that flop all day in a four-way pot, and none of them's folding for $18.",
          },
          {
            id: "pot",
            act: "bet",
            size: 1,
            verdict: "wrong",
            why: "A bigger number for her to ignore.",
          },
        ],
        explain:
          "Two rounds of checks makes it look free. There are aces in there, and there's her.",
      },
    ],
  },
  {
    id: "second-ace",
    table: { spot: aceTwoRecs },
    tags: {
      level: 3,
      players: ["rec"],
      street: "turn",
      depth: "deep",
      position: "in",
      pot: "single",
      multiway: true,
    },
    questions: [
      {
        id: "read",
        think: "read",
        concepts: ["capped", "range"],
        kind: "choice",
        prompt:
          "Two recs in the blinds. The flop was checked through, another ace came, and they've both checked again. What do they mostly have?",
        options: [
          {
            id: "ace",
            label: "A weak ace, playing it slow",
            verdict: "wrong",
            why: "It can be. Checking an ace to the raiser on the flop is what most people do. But there are only two left, and after you checked, most people holding one would bet it now.",
          },
          {
            id: "nothing",
            label: "No pair, or a small one",
            verdict: "best",
            why: "About two hands in three that call your raise have nothing at all on this board. That's a lot more than the ones with an ace.",
          },
          {
            id: "kings",
            label: "Big pairs that are scared of the ace",
            verdict: "wrong",
            why: "Kings and queens would've re-raised before the flop.",
          },
        ],
        explain:
          "Their flop checks tell you hardly anything, because everybody checks to the raiser. The second check tells you a little. What makes this good is the pile in the middle: two people, mostly with nothing, and nothing is what folds.",
      },
      {
        id: "act",
        think: "choose",
        concepts: ["bluff", "break-even"],
        kind: "act",
        prompt: "Ten-high, last to act, $30 in the middle.",
        options: [
          {
            id: "check",
            act: "check",
            verdict: "fine",
            why: "You won't lose anything. You won't win anything either, with ten-high.",
          },
          {
            id: "small",
            act: "bet",
            size: 0.4,
            verdict: "best",
            why: "$12 has to work 29% of the time. If each folds six in ten it works 36.",
          },
          {
            id: "pot",
            act: "bet",
            size: 1.5,
            verdict: "wrong",
            why: "$45 folds the same empty hands and has to work 60% of the time.",
          },
        ],
        explain:
          "Two people, neither a station, nobody behind you, and only two aces left for them to be sitting on. Take the shot, once. If one of them calls, believe it.",
      },
    ],
  },
  {
    id: "lead-and-a-call",
    table: { spot: smallLeadAndCall },
    tags: {
      level: 3,
      players: ["rec"],
      street: "flop",
      depth: "deep",
      position: "in",
      pot: "single",
      multiway: true,
    },
    questions: [
      {
        id: "read",
        think: "read",
        concepts: ["donk-bet", "range"],
        kind: "sort",
        prompt:
          "The small blind bet $15 into $48, into three people. The hijack called. Which of these are still likely?",
        buckets: [
          { id: "likely", label: "Fits what they did" },
          { id: "unlikely", label: "Doesn't fit" },
        ],
        items: [
          {
            id: "qj",
            label: "Q-J",
            hands: "QJ",
            in: "likely",
            why: "An open-ended draw. It calls.",
          },
          {
            id: "aces",
            label: "A-A",
            hands: "AA",
            in: "unlikely",
            why: "Raised before the flop, by either of them.",
          },
          {
            id: "tens",
            label: "Q-T and J-T",
            hands: "QT, JT",
            in: "likely",
            why: "Second pair. It calls $15 to see one more, and some people bet it.",
          },
          {
            id: "low",
            label: "8-7 and 7-6 suited",
            hands: "87s, 76s",
            in: "unlikely",
            why: "Nothing here to bet into three people or to call with.",
          },
          {
            id: "kings",
            label: "K-Q, K-J and K-9",
            hands: "KQ, KJ, K9",
            in: "likely",
            why: "The most common thing in here by a distance.",
          },
        ],
        explain:
          "A lead into a crowd is a pair. A call behind it is a pair or a draw. You have the best pair.",
      },
      {
        id: "act",
        think: "choose",
        concepts: ["value-bet", "value-target"],
        kind: "act",
        prompt: "Two of them in, one gone, you're last. $15 to you, $78 in the middle.",
        options: [
          {
            id: "call",
            act: "call",
            verdict: "fine",
            why: "You keep the tens in. You also let king-jack and queen-jack see a card for $15.",
          },
          {
            id: "raise",
            act: "raise",
            size: 0.55,
            verdict: "best",
            why: "$65. Worse kings call from both seats, and you're over 60% against the pair of them.",
          },
          {
            id: "shove",
            act: "allin",
            verdict: "wrong",
            why: "$288 gets called by king-ten and fives.",
          },
        ],
        explain:
          "“A bet and a call” scared you off kings on ten-nine-eight. Here you've done the reading, and what they've got is what you beat.",
      },
    ],
  },
  {
    id: "one-all-in",
    table: { spot: aceQueenSide },
    tags: {
      level: 2,
      players: ["rec"],
      street: "turn",
      position: "in",
      pot: "single",
      multiway: true,
    },
    questions: [
      {
        id: "read",
        think: "goal",
        concepts: ["side-pot"],
        kind: "choice",
        prompt:
          "The hijack's in for his last $38 and you both called. $151 in the middle. The big blind has $150 left, like you, and checks. Who's a bet for?",
        options: [
          {
            id: "hijack",
            label: "The hijack, to make him pay for trying to outdraw me",
            verdict: "wrong",
            why: "He's paid all he's going to.",
          },
          {
            id: "bb",
            label: "The big blind",
            verdict: "best",
            why: "He's the only one who can still say yes or no.",
          },
          {
            id: "nobody",
            label: "Nobody. With one player all in we both check",
            verdict: "wrong",
            why: "Only with a hand that has nothing to sell. You've got the best top pair there is.",
          },
        ],
        explain: "One passenger, one customer.",
      },
      {
        id: "act",
        think: "choose",
        concepts: ["value-bet", "side-pot"],
        kind: "act",
        prompt: "Nothing in the side pot yet.",
        options: [
          {
            id: "check",
            act: "check",
            verdict: "wrong",
            why: "Jack-ten and king-ten get a free look at $151, and worse queens keep their money.",
          },
          {
            id: "sixty",
            act: "bet",
            size: 0.4,
            verdict: "best",
            why: "$60. He called $38 cold, he's looking at $211, and king-queen isn't going anywhere.",
          },
          {
            id: "shove",
            act: "allin",
            verdict: "fine",
            why: "$150 isn't mad with this much out there. You lose his nines and his weaker queens.",
          },
        ],
        explain:
          "Whatever the hijack turns over, the side pot's yours whenever you beat the big blind, and you mostly do.",
      },
    ],
  },
  {
    id: "sixes-who-listens",
    table: { spot: sixesTwoCallers },
    tags: {
      level: 1,
      players: ["whale", "station"],
      street: "flop",
      depth: "normal",
      position: "in",
      pot: "single",
      multiway: true,
    },
    questions: [
      {
        id: "read",
        think: "predict",
        concepts: ["inelastic", "wet"],
        kind: "choice",
        prompt:
          "A set of sixes, and a whale and a station check to you. What's different about their hands if you bet $35 instead of $15?",
        options: [
          {
            id: "half",
            label: "About half of what would have called drops out",
            verdict: "wrong",
            why: "Two ordinary recs, maybe. Look who's here.",
          },
          {
            id: "same",
            label: "Not a lot. Mostly the same hands call",
            verdict: "best",
            why: "Pairs, spades and straight draws, from two people who don't ask how much.",
          },
          {
            id: "all",
            label: "Only a jack or better comes along",
            verdict: "wrong",
            why: "He called $60 with a gutshot. A five will do him nicely.",
          },
        ],
        explain: "Nobody's listening, twice over: the board's jumpy and so are they.",
      },
      {
        id: "act",
        think: "choose",
        concepts: ["value-bet", "multiway"],
        kind: "size",
        prompt: "$37 in the middle, $188 behind. How much?",
        from: 0.2,
        to: 3,
        bands: [
          {
            upTo: 0.55,
            verdict: "fine",
            why: "Called, by one or both. They'd have paid double.",
          },
          {
            upTo: 1.4,
            verdict: "best",
            why: "$20-odd to $50. The spades pay full price and the pot's big enough to get the rest in by the river.",
          },
          {
            upTo: 3,
            verdict: "fine",
            why: "You might get away with it here. Most nights even these two notice $90 into $37.",
          },
        ],
        explain:
          "A crowd usually means a smaller slice, for the people who mind. If nobody minds, charge.",
      },
    ],
  },
  {
    id: "at-five-ways",
    tags: {
      level: 3,
      players: ["rec", "station"],
      street: "flop",
      depth: "deep",
      position: "in",
      pot: "single",
      multiway: true,
    },
    questions: [],
    whatIf: {
      id: "at-hand",
      title: "Ace-ten on the button",
      start: {
        table: { spot: aceTenQuiet },
        question: {
          id: "flop",
          think: "choose",
          concepts: ["thin-value", "multiway"],
          kind: "act",
          prompt: "Five of you, and all four check to you. $70 in the middle.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "fine",
              why: "Five ways with a middling kicker, it's allowed. It's a very quiet board to be that shy on.",
            },
            {
              id: "small",
              act: "bet",
              size: 0.29,
              verdict: "best",
              why: "$20. Weak aces and sevens call, nothing's drawing, and you're a bit better than even share against two callers.",
            },
            {
              id: "pot",
              act: "bet",
              size: 1,
              verdict: "wrong",
              why: "$70 is called by ace-queen, ace-jack and sevens. Weak aces were the point.",
            },
          ],
          explain:
            "It's right on the bar. The board's as still as they come, you're last, and they've all checked, so take a small bet from the worse aces.",
        },
      },
      twists: [
        {
          id: "raised",
          changes: "action",
          from: "start",
          say: "You bet $20. The station calls, and then the rec under the gun, who checked, makes it $75.",
          table: { spot: aceTenRaised },
          question: {
            id: "raised",
            think: "choose",
            concepts: ["multiway", "check-raise"],
            kind: "act",
            prompt: "$55 more to you, $185 in the middle. The station's still in.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "best",
                why: "He check-raised a bettor and a caller. That's sevens, deuces, ace-seven, or an ace that has yours beaten.",
              },
              {
                id: "call",
                act: "call",
                verdict: "wrong",
                why: "Two more streets of this with a ten kicker, and her behind you deciding whether to come along.",
              },
              {
                id: "shove",
                act: "allin",
                verdict: "wrong",
                why: "There's no draw for him to have. You're only called by better.",
              },
            ],
            explain: "You bet small so that this would be cheap. It was. $20.",
          },
          shift:
            "On the flop you were reading four checks. Now there's one raise through two people, and it outweighs all four.",
        },
      ],
      lesson: "Bet thin when it's quiet, and be gone when it isn't.",
    },
  },
];

import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";
import {
  ask,
  best,
  CALLED,
  drill,
  FLOP,
  key,
  move,
  no,
  TURN,
  tags,
  text,
  trap,
  wrong,
  yes,
} from "./kit";

export const queensEights: Spot = {
  id: "boards.qq-885",
  stack: 300,
  hero: "HJ",
  cards: "Qs Qc",
  villains: {
    BB: {
      type: "rec",
      notes:
        "An hour ago the board paired, somebody bet big, and they folded a flush draw face up. Since then they've raised a small bet with three jacks, and just called a big one with three nines.",
    },
  },
  line: {
    pre: "HJ raise 10, BB call",
    flop: { cards: "8s 8d 5d", acts: "BB check, HJ bet 10, BB call" },
    turn: { card: "6c", acts: "BB check, HJ bet 15, BB raise 55" },
  },
};
const fullHouse = vary(queensEights, { id: "boards.66-8856", cards: "6d 6h" });
const unpaired = vary(queensEights, {
  id: "boards.qq-875",
  line: {
    flop: { cards: "8s 7d 5d", acts: "BB check, HJ bet 10, BB call" },
    turn: { card: "2c", acts: "BB check" },
  },
});

const kingsPaired: Spot = {
  id: "boards.a5-kk6",
  stack: 300,
  hero: "CO",
  cards: "Ac 5c",
  villains: { BB: { type: "rec" } },
  line: { pre: "CO raise 10, BB call", flop: { cards: "Kh Ks 6d", acts: "BB check" } },
};
const relaxed: Spot = {
  id: "boards.aj-j77",
  stack: 300,
  hero: "BB",
  cards: "Ac Jh",
  villains: {
    BTN: {
      type: "rec",
      notes: "Bets big with one pair and leans back in the chair with monsters.",
    },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Jd 7c 7s", acts: "BB check, BTN bet 10, BB call" },
    turn: { card: "3h", acts: "BB check, BTN check" },
    river: { card: "2d", acts: "BB bet 25, BTN raise 90" },
  },
};
const riverPairs: Spot = {
  id: "boards.missed-river-pairs",
  stack: 300,
  hero: "BTN",
  cards: "Qd Td",
  villains: { BB: { type: "rec" } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Jc 9d 4s", acts: "BB check, BTN bet 12, BB call" },
    turn: { card: "2d", acts: "BB check, BTN bet 30, BB call" },
    river: { card: "9c", acts: "BB check" },
  },
};
const boat: Spot = {
  id: "boards.99-t9t",
  stack: 300,
  hero: "BTN",
  cards: "9c 9h",
  villains: { BB: { type: "station" } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Ts 9s 4d", acts: "BB check, BTN bet 15, BB call" },
    turn: { card: "Th", acts: "BB check" },
  },
};
const trips: Spot = {
  id: "boards.a7-774",
  stack: 300,
  hero: "BB",
  cards: "Ah 7h",
  villains: {
    CO: {
      type: "rec",
      notes:
        "Paid off two river raises tonight, with aces and with top pair. Said “show me” both times.",
    },
  },
  line: {
    pre: "CO raise 10, BB call",
    flop: { cards: "7d 7s 4c", acts: "BB check, CO bet 10, BB call" },
    turn: { card: "Qh", acts: "BB check, CO bet 22, BB call" },
    river: { card: "2s", acts: "BB check, CO bet 45" },
  },
};
/** Trips with a bad kicker, bet three times in a limped pot, then raised by someone who doesn't. */
const badKicker: Spot = {
  id: "boards.86-885-limped",
  hero: "BB",
  cards: "8h 6h",
  villains: {
    UTG: { type: "station", notes: "One raise all night. It was a full house." },
    CO: { type: "rec" },
  },
  line: {
    pre: "UTG call, HJ fold, CO call, BTN fold, SB fold",
    flop: { cards: "8s 8d 5d", acts: "BB bet 5, UTG call, CO fold" },
    turn: { card: "Kc", acts: "BB bet 12, UTG call" },
    river: { card: "2s", acts: "BB bet 25, UTG raise 90" },
  },
};

export const paired: Lesson = {
  id: "boards.paired",
  title: "The board pairs",
  asks: "Two of the same on board. Who's got the third?",
  summary: "Usually nobody. Then they call, and it's a different question.",
  teaches: ["paired-board", "trips"],
  steps: [
    {
      id: "how-many",
      title: "The eight they always have",
      table: { spot: queensEights, at: FLOP },
      blocks: [
        text(
          "Queens on eight-eight-five. Somewhere at the back of your head a voice has already said “they've got an eight”.\n\nMake the voice do some sums. Two eights are on the board, so there are two left.",
        ),
        ask({
          id: "random-eight",
          think: "read",
          concepts: ["paired-board", "trips"],
          kind: "number",
          prompt:
            "Take any two cards from the ones you can't see. How often is at least one of them an eight?",
          hint: "Two cards, each with about a 2-in-47 chance.",
          answer: 8,
          within: 3,
          unit: "%",
          explain:
            "About 8%, or 1 hand in 12. A loose big blind likes eights a bit more than average, so for them it's 51 {combo|combos} out of 477: 1 in 9. The other eight times in nine they looked down at this flop and felt nothing, or found a five.",
        }),
      ],
    },
    {
      id: "whose-third",
      title: "Whose card is it?",
      blocks: [
        text(
          "Not every pair on board is equally likely to matter. It depends on whether people play that card. The seat that raised plays aces and kings. The loose caller plays everything, and that includes eights.",
        ),
        {
          kind: "compare",
          head: ["Flop", "First-seat raiser has the third", "Loose big blind has it"],
          rows: [
            ["[As Ad 6c]", "1 in 4", "1 in 5"],
            ["[Kh Ks 6d]", "1 in 8", "1 in 9"],
            ["[8s 8d 5d]", "1 in 28", "1 in 10"],
            ["[4c 4d 9h]", "1 in 71", "1 in 29"],
          ],
          note: "Shares of each {range} before anyone bets. The raiser opens about 11% of hands here and the big blind calls with about 45%.",
        },
        text(
          "High pair: both of you can have it, the raiser as much as anyone. Middle pair, eights or sevens: the caller's. Low pair, fours or threes: hardly anybody's, and most of the time you're both looking at an ordinary board with a decoration on it.",
        ),
      ],
    },
    {
      id: "most-miss",
      title: "What everybody else has",
      table: { spot: queensEights, at: FLOP },
      blocks: [
        text(
          "A paired flop has only two ranks on it, so there's less to hit. On eight-eight-five, two thirds of a loose caller's hands have no pair of their own and no draw worth the name.\n\nThat's why small bets do well here. There's a lot of nothing about, and nothing folds to $7 as happily as it folds to $20.",
        ),
        ask({
          id: "after-the-call",
          think: "read",
          concepts: ["paired-board", "range"],
          kind: "choice",
          prompt: "You bet $10 into $21 and they call. How often do they have an eight now?",
          options: [
            wrong(
              "same",
              "Still about 1 in 9",
              "Half of what they had just left, and it was the half with nothing.",
            ),
            best(
              "one-in-five",
              "About 1 in 5",
              "Eights, fives, pocket pairs, diamonds and some ace-highs are what's left. The eights are a real chunk of that.",
            ),
            wrong(
              "mostly",
              "Most of the time: nobody calls without one",
              "Fives, sevens, tens, diamonds and a stubborn ace all call $10. That's still the bigger pile.",
            ),
          ],
          explain:
            "Say they only call with an eight. That's 51 combos before your bet and 51 after it. What they're sitting next to shrank from 477 to about 240, so 1 in 9 became 1 in 5. If this is somebody who raises an eight on the flop, the call means it's less.\n\nSo “they never have it” is a fair guess before you bet and a worse one after every call.",
        }),
      ],
    },
    {
      id: "nervous-draws",
      title: "Draws get shy",
      table: { spot: queensEights, at: TURN },
      blocks: [
        text(
          "The turn's a six. You're beating nines, tens, sevens, fives, all the diamonds. You'd like to be paid by those, and the diamond draws are the big group.\n\nSo you think: charge them. On most boards you'd be right. A flush draw on a blank turn calls anything.\n\nHere there's a pair out there. A flush might come and lose to a full house. Most people don't work that out. They just get a bad feeling, and a bad feeling plus a big bet is often a fold.",
        ),
        ask({
          id: "who-stays-for-100",
          think: "predict",
          concepts: ["paired-board", "elastic"],
          kind: "choice",
          prompt: "They check, with $41 in the middle. Say you bet $50. Who's still here?",
          options: [
            best(
              "eights",
              "Eights, and a stubborn pair of tens",
              "You've paid extra to play against trips.",
            ),
            wrong(
              "draws",
              "Diamonds: they came this far",
              "On a blank, sure. With a pair out there, this is the price that sends them home.",
            ),
            wrong(
              "all",
              "Everything that called the flop",
              "They called $10. Fifty is a different conversation.",
            ),
          ],
          explain:
            "The size picks your opponent. $50 plays mostly against eights. $15 plays against everything: diamonds, nines, tens and fives can all say yes to it.\n\nThis isn't true of everybody. You've got it in the note for this one. Someone who calls draws for any price gets charged the usual amount, pair or no pair.",
        }),
      ],
    },
    {
      id: "in-love",
      title: "Two habits worth knowing",
      blocks: [
        text(
          "**People fall in love with trips.** Someone with king-eight on this board has waited all night. They'll call three bets, kicker or no kicker. The same goes for two pair when half of it is on the board: ace-five on eight-eight-five thinks it's got aces up. So when somebody shows real interest in a paired board, put the bluff away.\n\n**The biggest hands slow right down.** With a full house nothing can catch you, so there's no rush, and most people suddenly find some patience.",
        ),
        ask({
          id: "relaxed-bet",
          think: "read",
          concepts: ["bet-sizing-tell", "paired-board"],
          kind: "choice",
          prompt:
            "Queen-queen-four, you both check. On the turn a player who usually bets their pairs hard slides out $12 into $60 and asks about your weekend. What's that?",
          options: [
            wrong(
              "weak",
              "A weak pair, hoping for a cheap river",
              "That's what a small bet usually means. This person bets their pairs *hard*, and there's nothing on this board to be afraid of.",
            ),
            best(
              "monster",
              "Quite possibly a queen or better, in no hurry at all",
              "No fear, no rush, please call. It's the one board where the tiny bet can be the scary one.",
            ),
            wrong(
              "draw",
              "A draw, buying a card",
              "On queen-queen-four there's not much to draw at, and chatty people usually have chatty hands.",
            ),
          ],
          explain:
            "Small means weak on boards where big hands are nervous. A full house isn't nervous. So look at whether the board gives them anything to be afraid of before you raise a little bet.",
        }),
        trap(
          "Queens, and a very expensive look",
          "You have an {overpair}, they've called and called, and now they raise. “They're only representing the eight.” {rec|Recs} don't represent eights. They have them.",
        ),
      ],
    },
    {
      id: "what-if",
      title: "Same table, change one thing",
      blocks: [
        {
          kind: "what-if",
          whatIf: {
            id: "paired-run",
            title: "Queens on eights and a five",
            start: {
              table: { spot: queensEights, at: TURN },
              question: {
                id: "start",
                think: "choose",
                concepts: ["paired-board", "elastic"],
                kind: "act",
                prompt: "They called the flop, the [6c] came, they check. $41 in the middle.",
                options: [
                  move("check", "check", "fine", "Fine and safe."),
                  move("small", "bet", "best", "Everything you beat can call this.", 0.37),
                  move("big", "bet", "wrong", "It folds the shy ones and keeps the eights.", 1.2),
                ],
                explain: "Small, because the hands you want are the ones that scare.",
              },
            },
            twists: [
              {
                id: "raised",
                changes: "action",
                from: "start",
                say: "You bet $15 and the rec makes it $55.",
                table: { spot: queensEights },
                question: {
                  id: "raised",
                  think: "choose",
                  concepts: ["check-raise", "trips"],
                  kind: "act",
                  prompt: "$40 more to you.",
                  options: [
                    move(
                      "fold",
                      "fold",
                      "best",
                      "An eight, a full house, or nine-seven and seven-four, which just made straights. Tens don't raise here.",
                    ),
                    move(
                      "call",
                      "call",
                      "wrong",
                      "You need 27% and you've got two queens to hit. Then there's a river bet.",
                    ),
                    move("raise", "allin", "wrong", "Queens beat nothing that raises."),
                  ],
                  explain:
                    "The small bet kept this cheap. It cost $15 to hear it, and it would have cost $50 the other way.",
                },
                shift:
                  "The board and your hand are what they were. A rec raised a paired turn, and the hands that do that all beat queens.",
              },
              {
                id: "sixes",
                changes: "cards",
                from: "start",
                say: "Rewind to the check. You've got [6d 6h]: that six gave you a full house.",
                table: { spot: fullHouse, at: TURN },
                question: {
                  id: "sixes",
                  think: "choose",
                  concepts: ["paired-board", "value-bet"],
                  kind: "act",
                  prompt: "Sixes full, $41 in the middle.",
                  options: [
                    move(
                      "check",
                      "check",
                      "fine",
                      "An eight might bet the river for you. Or it might check, and you've lost a street.",
                    ),
                    move(
                      "small",
                      "bet",
                      "best",
                      "Diamonds come along, drawing dead, and eights can't resist raising it.",
                      0.37,
                    ),
                    move(
                      "big",
                      "bet",
                      "fine",
                      "Right against somebody who only ever calls with an eight. This one raises small bets with trips, so you're paying to lose the diamonds.",
                      1.2,
                    ),
                  ],
                  explain:
                    "Same $15. With queens you were keeping the price down in case they had it. With sixes you're hoping they do.\n\nIt leans on the note, though. The eights are your best customers, and if all they ever did was call, $50 would be better: $35 more from each of them now, and a normal-sized river to follow. This person raises the small one. That gets the same money in, and the diamonds pay as well.",
                },
                shift:
                  "The play didn't move an inch and the reason turned over completely. A raise would have been terrible news a minute ago.",
              },
              {
                id: "unpaired",
                changes: "board",
                from: "start",
                say: "Queens again. This time it was [8s 7d 5d] and the turn is the [2c].",
                table: { spot: unpaired },
                question: {
                  id: "unpaired",
                  think: "choose",
                  concepts: ["wet", "inelastic"],
                  kind: "act",
                  prompt: "Same call, same check, no pair on the board.",
                  options: [
                    move(
                      "check",
                      "check",
                      "wrong",
                      "Diamonds, nines, sixes and tens have one card to come. Make them pay for it.",
                    ),
                    move(
                      "small",
                      "bet",
                      "fine",
                      "They'll all call. They'd have called double.",
                      0.37,
                    ),
                    move(
                      "big",
                      "bet",
                      "best",
                      "Draws don't fold when nothing's paired, and eights think they're good.",
                      0.8,
                    ),
                  ],
                  explain:
                    "The draws are the same cards as before. Take the pair off the board and they stop worrying, so the price goes up.",
                },
                shift: "The diamonds never changed. Their mood did.",
              },
            ],
            lesson:
              "On a paired board the draws are shy and the trips are stubborn. Bet for the shy ones, and believe the stubborn ones.",
          },
        },
        key(
          "Two seconds, two questions",
          "Do people *play* this card? And has anybody shown they like it? If it's no and no, the pot's yours for a small bet.",
        ),
      ],
    },
  ],
  takeaways: [
    "Before anyone bets, the third one is rare. After they call, not so rare.",
    "High pairs are everybody's, middle pairs are the caller's, low pairs are hardly anyone's.",
    "Draws care about the price once the board pairs. Bet a number they'll say yes to.",
    "People don't fold trips, and that includes you. When a rec raises a paired board, look at your kicker.",
  ],
  drills: [
    drill(
      "who-plays-it",
      undefined,
      { level: 1, street: "flop" },
      {
        id: "sort-thirds",
        think: "read",
        concepts: ["paired-board", "range"],
        kind: "sort",
        prompt: "First-seat raise, loose big-blind call. Who's more likely to have the third one?",
        buckets: [
          { id: "either", label: "Either of them" },
          { id: "caller", label: "The caller" },
          { id: "nobody", label: "Hardly anyone" },
        ],
        items: [
          { id: "aa", label: "[Ac As 9d]", in: "either" },
          { id: "kk", label: "[Kd Kc 5s]", in: "either" },
          { id: "88", label: "[8h 8c 3d]", in: "caller" },
          { id: "77", label: "[7s 7c Jd]", in: "caller" },
          { id: "33", label: "[3h 3c Td]", in: "nobody" },
          { id: "22", label: "[2s 2d 9c]", in: "nobody" },
        ],
        explain:
          "Think of the card in somebody's hand before the flop. Would they have put $20 in with it?",
      },
    ),
    drill(
      "count-the-kings",
      undefined,
      { level: 1, street: "flop" },
      {
        id: "king-queen",
        think: "read",
        concepts: ["combo", "trips"],
        kind: "number",
        prompt: "The flop is [Kh Ks 6d]. How many ways can somebody have king-queen?",
        answer: 8,
        within: 0,
        unit: "combos",
        explain:
          "Two kings left, four queens: 8. On a flop with one king it would be 12. The pair on the board uses up the card you're worried about.",
      },
    ),
    drill(
      "ace-high-on-kings",
      { spot: kingsPaired },
      tags(1, "flop", "in", "rec", { depth: "deep" }),
      {
        id: "stab-kk6",
        think: "choose",
        concepts: ["paired-board", "c-bet"],
        kind: "act",
        prompt: "You've got ace-five and nothing else. The rec checks. $21 in the middle.",
        options: [
          move(
            "check",
            "check",
            "fine",
            "Ace-high wins a few of these on its own. There's money on the table, though.",
          ),
          move(
            "small",
            "bet",
            "best",
            "Seven in ten of their hands have no king, no six and no pocket pair. Those don't need $20 to go away.",
            0.33,
          ),
          move("big", "bet", "wrong", "It folds the same hands $7 folds.", 1),
        ],
        explain:
          "Lots of nothing, so a small price. If they call, they've got a six, a pair or a king, and you're done.",
      },
    ),
    drill(
      "will-it-call",
      undefined,
      { level: 2, street: "turn" },
      {
        id: "same-draw-three-boards",
        think: "predict",
        concepts: ["elastic", "paired-board"],
        kind: "sort",
        prompt:
          "A rec has [Ah 6h]. You bet three quarters of the pot on the turn. Easy call, or starting to wobble?",
        buckets: [
          { id: "calls", label: "Calls without looking" },
          { id: "wobbles", label: "Starts to wobble" },
        ],
        items: [
          { id: "blank", label: "[Kh 9h 4c 2s]", in: "calls" },
          { id: "paired-king", label: "[Kh 9h 4c Kd]", in: "wobbles" },
          { id: "quiet", label: "[Jh 7h 3c 2d]", in: "calls" },
          { id: "paired-nine", label: "[Kh 9h 4c 9d]", in: "wobbles" },
        ],
        explain:
          "Same nine hearts each time, near enough. Two of the boards make them wonder whether nine is enough.",
      },
    ),
    drill(
      "leaning-back",
      { spot: relaxed },
      tags(3, "river", "out", "rec", { depth: "deep" }),
      {
        id: "read-the-raise",
        think: "read",
        concepts: ["trips", "bet-sizing-tell"],
        kind: "choice",
        prompt:
          "They bet the jack-seven-seven flop, checked the turn, and now they raise your $25 to $90 while leaning back. What fits?",
        options: [
          best(
            "seven",
            "A seven or a full house that took a street off",
            "Nothing could catch it on the turn, so it waited. You've even been told about the chair.",
          ),
          wrong(
            "jack",
            "A worse jack, for value",
            "King-jack calls $25 here. Recs don't raise one pair on the river.",
          ),
          wrong(
            "bluff",
            "A bluff: the check on the turn showed weakness",
            "It showed no hurry. On a paired board that isn't the same.",
          ),
        ],
        explain:
          "A checked turn usually takes the big hands out. A board nobody can catch up on is the exception.",
      },
      {
        id: "aj-river",
        think: "choose",
        concepts: ["trips", "pot-odds"],
        kind: "act",
        prompt: "$65 more to win $156.",
        options: [
          move(
            "fold",
            "fold",
            "best",
            "Top pair, top kicker, and beaten by everything that does this.",
          ),
          move(
            "call",
            "call",
            "wrong",
            "You need 29%. That's three bluffs in ten from somebody who doesn't bluff-raise rivers.",
          ),
          move(
            "raise",
            "allin",
            "wrong",
            "Sevens aren't folding. They've been waiting since the flop.",
          ),
        ],
        explain:
          "Your $25 was a good bet: jacks and eights pay it. A good bet can still end in a fold.",
      },
    ),
    drill(
      "bluff-it-or-not",
      { spot: riverPairs },
      tags(2, "river", "in", "rec", { depth: "deep" }),
      {
        id: "nine-river",
        think: "read",
        concepts: ["paired-board"],
        kind: "choice",
        prompt:
          "You bet jack-nine-four twice with a draw and missed. The river pairs the nine. What did it do to the hands you were hoping would fold?",
        options: [
          best(
            "stuck",
            "It turned the nines I was aiming at into trips",
            "Your best target just became a hand that never folds.",
          ),
          wrong(
            "scared",
            "It scares jacks, so more folds",
            "A jack that's called twice isn't scared of a nine. Most people just think “nice, two pair”.",
          ),
          wrong("nothing", "Nothing much", "It would be nothing if they'd called with jacks only."),
        ],
        explain:
          "Second pair is what gives up on rivers. When second pair pairs, there's nobody left to bluff.",
      },
      {
        id: "give-up",
        think: "choose",
        concepts: ["bluff", "paired-board"],
        kind: "act",
        prompt: "$105 in the middle. They check. You have queen-high.",
        options: [
          move(
            "check",
            "check",
            "best",
            "You had a list of hands that fold. Cross them off and there's no list.",
          ),
          move("half", "bet", "wrong", "Jacks and nines call. Who else is here?", 0.5),
          move(
            "big",
            "bet",
            "wrong",
            "You might fold a weak jack. You'd need that nearly half the time.",
            0.9,
          ),
        ],
        explain:
          "If the river's a five, a big bet can move the nines and it's worth a try. When it's a nine, you're donating.",
      },
    ),
    drill("tens-and-nines", { spot: boat }, tags(2, "turn", "in", "station", { depth: "deep" }), {
      id: "size-the-boat",
      think: "choose",
      concepts: ["station", "value-bet"],
      kind: "size",
      prompt:
        "Nines full, against a station who called the flop. $51 in the middle and they've checked. How much?",
      from: 0.2,
      to: 2,
      bands: [
        {
          upTo: 0.45,
          verdict: "fine",
          why: "Called by everyone. With this person you're leaving some behind.",
        },
        {
          upTo: 1.1,
          verdict: "best",
          why: "Tens, spades, straight draws, a stubborn four. A station's draws don't get shy, so the usual discount doesn't apply.",
        },
        { upTo: 2, verdict: "fine", why: "The tens call. The rest start to drop, even here." },
      ],
      explain:
        "Against a rec you'd go smaller to keep the spades happy. A station doesn't read boards, so charge the ordinary price. The advice about shy draws is about people who get shy.",
    }),
    drill(
      "your-own-trips",
      { spot: trips },
      tags(2, "river", "out", "rec", { depth: "deep" }),
      {
        id: "what-bets-three",
        think: "read",
        concepts: ["trips", "range"],
        kind: "pick",
        prompt:
          "This time the seven's yours, with an ace. A rec raised before the flop and bets all three streets. Which of these could they be doing it with?",
        options: [
          yes("aq", "[As Qd]"),
          yes("aa", "[Ac Ad]"),
          no(
            "missed",
            "[Kh Jh]",
            "King-high fires the flop. From most recs it doesn't fire three times.",
          ),
          no("77", "7-7", "You have one and two are on the board. They can't."),
          yes("44", "[4d 4h]", "Yes, and it's one of the few that beat you."),
        ],
        explain:
          "Mostly queens and big pairs. Very little beats ace-seven: fours, queens full, queen-seven, and that's about it.",
      },
      {
        id: "trips-river",
        think: "choose",
        concepts: ["trips", "value-bet"],
        kind: "act",
        prompt: "$85 in the middle before their $45. Your move.",
        options: [
          move("fold", "fold", "wrong", "Then what are you waiting for?"),
          move(
            "call",
            "call",
            "fine",
            "You win nearly always. With this person, ace-queen gets off lightly.",
          ),
          move(
            "raise",
            "raise",
            "best",
            "Ace-queen, kings and aces pay it. You've watched this one do it twice.",
            0.6,
          ),
        ],
        explain:
          "Beating the bet is easy. The raise has a harder question: who *calls* it? Ace-queen, kings and aces are 18 combos. Fours, queens full and queen-seven are about seven, and those never fold. If most of the 18 pay, raise. If only a third do, you're raising to hear from the full houses.\n\nYou've seen this person pay twice, so raise. Against someone you haven't, or a careful reg, just call. It's as good.",
      },
    ),
    drill(
      "bad-kicker",
      { spot: badKicker },
      tags(3, "river", "out", "station", { pot: "limped", players: ["station", "rec"] }),
      {
        id: "lead-trips",
        at: { street: "flop", acts: 0 },
        think: "choose",
        concepts: ["trips", "value-bet"],
        kind: "act",
        prompt:
          "Two people limped, you checked your blind, and look what came. $7 in the middle, you're first.",
        options: [
          move(
            "check",
            "check",
            "fine",
            "Fine if one of them always bets for you. Limpers mostly don't, and then nobody's put a dollar in.",
          ),
          move("bet", "bet", "best", "Fives, diamonds and pocket pairs all call $5.", 0.7),
          move(
            "huge",
            "bet",
            "fine",
            "The station calls that as well, with any pair. The rec doesn't, and three times the pot tells everyone awake what you've got.",
            2.9,
          ),
        ],
        explain:
          "Nobody raised, so nobody's told you anything. Bet your good hand and find out who's interested.",
      },
      {
        id: "raised-by-who",
        think: "read",
        concepts: ["trips", "station"],
        kind: "choice",
        prompt:
          "They called $5 and $12. You bet $25 on the river and the one who never raises makes it $90. Suppose they've got trips too. How do you feel about that?",
        options: [
          best(
            "kicker",
            "Bad: their other card is nearly always better",
            "Two eights are on the board and one's in your hand, so there's one left. Look at what sits next to it: an ace, a queen, a jack, a ten, a nine, a seven.",
          ),
          wrong(
            "any",
            "Fine: we've both got trips",
            "You do, and then the next card counts. Yours is a six. And king-eight isn't trips here, it's a full house.",
          ),
          wrong(
            "none",
            "Better than if it's a king",
            "You beat a king. A station with a king calls you, and doesn't raise.",
          ),
        ],
        explain:
          "Count the lot. Ace, queen, jack, ten, nine or seven with the last eight, plus the full houses: 42 combos beat you if they play them all. Eight-six splits with you, 3 combos. The eights you beat are eight-four and eight-three, 8 combos, and that's if they play those.",
      },
      {
        id: "fold-trips",
        think: "choose",
        concepts: ["trips", "pot-odds", "station"],
        kind: "act",
        prompt: "$65 more to win $156.",
        options: [
          move(
            "fold",
            "fold",
            "best",
            "You need 29%. With 42 combos ahead of you and 8 behind, you've got about 18, and that's giving them every bad eight.",
          ),
          move(
            "call",
            "call",
            "wrong",
            "“I can't fold trips” is the sentence they're counting on, or would be if they were the counting kind.",
          ),
          move("shove", "allin", "wrong", "It might fold eight-four. Everything else says yes."),
        ],
        explain:
          "You've read this hand from the other side already: nobody folds trips. The kicker is the part people forget to look at. Three bets with it were fine. They were getting called by fives, kings and diamonds. A raise from this seat isn't any of those.",
      },
    ),
    drill(
      "say-the-size",
      { spot: queensEights, at: CALLED },
      tags(2, "flop", "in", "rec", { depth: "deep" }),
      {
        id: "say-plan",
        think: "predict",
        concepts: ["paired-board"],
        kind: "say",
        prompt:
          "They call your $10. Before the turn comes, say what they have, how often it's an eight, and how much you'll bet if it's a blank.",
        model:
          "Fives, sevens, nines, tens, diamonds, some ace-highs, and an eight maybe one time in five. If it's quiet I bet about $15. If they raise, it's the eight or better and I'm gone.",
        points: [
          "The eight was part of your list and not the whole list",
          "You kept the next bet small because of the draws and small pairs",
          "You decided about the raise in advance",
        ],
        explain:
          "That's the whole lesson in three sentences, and it takes less time than the dealer does.",
      },
    ),
  ],
};

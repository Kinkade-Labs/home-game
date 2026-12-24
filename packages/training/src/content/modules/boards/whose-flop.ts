import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";
import { ask, best, drill, fine, key, move, no, tags, text, trap, wrong, yes } from "./kit";

/** The first seat's raise: about 11% of hands. */
const EARLY = "66+, A9s+, A3s-A5s, KTs+, QTs+, JTs, T9s, 98s, 87s, 76s, AQo+";
/** A sensible regular calling it from the big blind, about 14%. JJ+ and A-K re-raise. */
const REG_CALLS =
  "22-TT, ATs-AQs, A2s-A5s, KTs+, QTs+, J9s+, T8s+, 97s+, 86s+, 75s+, 65s, 54s, AJo, AQo, KQo";

const tenEightSix: Spot = {
  id: "boards.ak-t86",
  players: 9,
  stack: 300,
  hero: "UTG",
  cards: "Ad Ks",
  villains: { BB: { type: "reg" } },
  line: { pre: "UTG raise 12, BB call", flop: { cards: "Th 8s 6d", acts: "BB check" } },
};
const kingQueenFour = vary(tenEightSix, {
  id: "boards.ak-kq4",
  line: { flop: { cards: "Kd Qh 4s", acts: "BB check" } },
});
const fromTheButton = vary(tenEightSix, {
  id: "boards.ak-t86-button",
  hero: "BTN",
  line: { pre: "BTN raise 12, BB call" },
});
const againstStation = vary(tenEightSix, {
  id: "boards.ak-t86-station",
  villains: {
    BB: {
      type: "station",
      notes: "Called two bets with bottom pair last orbit and showed it proudly.",
    },
  },
});

const jacksOnSeven: Spot = {
  id: "boards.jj-765",
  players: 9,
  stack: 300,
  hero: "UTG",
  cards: "Js Jc",
  villains: { BB: { type: "reg" } },
  line: { pre: "UTG raise 12, BB call", flop: { cards: "7s 6h 5d", acts: "BB check" } },
};
const aceKingSeven: Spot = {
  id: "boards.98-ak7-station",
  stack: 300,
  hero: "CO",
  cards: "9h 8h",
  villains: {
    BB: { type: "station", notes: "Hasn't folded an ace since you sat down. Nor a king." },
  },
  line: { pre: "CO raise 10, BB call", flop: { cards: "Ac Kd 7s", acts: "BB check" } },
};
const kingsUpHand: Spot = {
  id: "boards.aq-kq4-hand",
  players: 9,
  stack: 300,
  hero: "UTG",
  cards: "As Qs",
  villains: { BB: { type: "reg", notes: "Check-raised a flop earlier with two pair." } },
  line: {
    pre: "UTG raise 12, BB call",
    flop: { cards: "Qd 8h 3c", acts: "BB check, UTG bet 15, BB raise 55" },
  },
};

export const whoseFlop: Lesson = {
  id: "boards.whose-flop",
  title: "Whose flop is it?",
  asks: "Before anyone acts, who likes this more?",
  summary: "Put both {range|ranges} on the board and see which hands it made. You get two answers.",
  teaches: ["range-advantage", "nut-advantage"],
  steps: [
    {
      id: "who-has-it",
      title: "Nobody's moved yet",
      table: { spot: tenEightSix, at: { street: "flop", acts: 0 } },
      blocks: [
        text(
          "You raised from the first seat at a full table, so you don't have rubbish. A {reg} in the big blind called. The flop is [Th 8s 6d], and neither of you has done anything about it.",
        ),
        ask({
          id: "who-has-the-top",
          think: "read",
          concepts: ["nut-advantage", "range"],
          kind: "choice",
          prompt:
            "Think of all the hands you raise from here, and all the hands they call with. Who has more hands that would happily play for $288 on this flop?",
          options: [
            wrong(
              "me",
              "I do: aces, kings, queens and jacks are mine",
              "They're yours, and they're ahead right now. Would you be happy to put $288 in with one pair on ten-eight-six? Who's calling?",
            ),
            best(
              "them",
              "They do: nine-seven, ten-eight, eight-six",
              "You fold those in the first seat. They call with them in the big blind, suited ones anyway.",
            ),
            fine(
              "even",
              "Nobody: we both have the same three sets",
              "The sets really are equal, tens, eights and sixes on both sides. The hands on top of that aren't.",
            ),
          ],
          explain:
            "Go by the ranks. The flop is made of a ten, an eight and a six, so ask who plays tens, eights and sixes *together*. Under the gun, hardly ever. In the big blind for $10 more, quite a lot.",
        }),
      ],
    },
    {
      id: "two-lists",
      title: "Both hands on the table",
      blocks: [
        text(
          "Here's what this flop made for each of you. Yours first: a normal first-seat raise, about 11% of hands. Then theirs: a sensible call, about 14%, with the monsters missing. They'd have re-raised those.",
        ),
        {
          kind: "range",
          title: "You, from the first seat",
          board: "Th 8s 6d",
          layers: [
            { label: "Missed, or a small piece", range: EARLY, tone: "air" },
            { label: "A ten", range: "ATs, KTs, QTs, JTs, T9s", tone: "medium" },
            { label: "Bigger pair", range: "JJ+", tone: "accent" },
            { label: "Sets", range: "TT, 88, 66", tone: "value" },
          ],
        },
        {
          kind: "range",
          title: "Them, calling in the big blind",
          board: "Th 8s 6d",
          layers: [
            { label: "Missed, or a small piece", range: REG_CALLS, tone: "air" },
            { label: "A ten", range: "ATs, KTs, QTs, JTs, T9s", tone: "medium" },
            { label: "Straights, two pair", range: "97s, T8s, 86s", tone: "accent" },
            { label: "Sets", range: "TT, 88, 66", tone: "value" },
          ],
          note: "Nine of their {combo|combos} sit in the sets, four are straights and four are two pair.",
        },
      ],
    },
    {
      id: "two-answers",
      title: "Two questions, two winners",
      blocks: [
        {
          kind: "compare",
          head: ["On [Th 8s 6d]", "You", "Them"],
          rows: [
            ["Share of the pot, on average", "57%", "43%"],
            ["Bigger pairs (J-J to A-A)", "24", "0"],
            ["Sets", "9", "9"],
            ["Straights and two pair", "0", "8"],
          ],
          note: "The last three rows are combos.",
        },
        text(
          "So who does this flop belong to? On average, you. All those big pairs are still ahead of most of what they've got. That's called {range-advantage}: whose hands are stronger, taken all together.\n\nAt the very top, them. The hands that can put a whole stack in without blinking are mostly in the big blind. That's {nut-advantage}: who has more of the best ones.",
        ),
        text(
          "They're two separate counts, and on low, joined-up boards they often point at different people. It's why aces feel so good on ten-eight-six for one bet and so bad for three.",
        ),
        trap(
          "Counting the sets twice",
          "“They have all the sets here.” They have the same nine you have. People call with small pairs and raise with them too. What separates two ranges is the hands one of you *folded*.",
        ),
      ],
    },
    {
      id: "ranks-not-wetness",
      title: "It's the ranks",
      blocks: [
        text(
          "You'll hear that wet boards help the caller. Forget wet. Ask which of you plays those three cards *together*.\n\nKings, aces and queens together: that's what a first seat is made of. Eights, sixes and fives together: you threw those away before the flop, and the big blind didn't.",
        ),
        ask({
          id: "sort-flops",
          think: "read",
          concepts: ["nut-advantage"],
          kind: "sort",
          prompt:
            "Same two people. Think only about the top: two pair, sets, straights. Whose range has more of it, hand for hand?",
          buckets: [
            { id: "mine", label: "Mine" },
            { id: "theirs", label: "Theirs" },
          ],
          items: [
            { id: "ak7", label: "[Ac Kd 7s]", in: "mine" },
            { id: "865", label: "[8s 6d 5h]", in: "theirs" },
            {
              id: "qjt",
              label: "[Qh Jh Td]",
              in: "mine",
              why: "About as wet as it gets, and ace-king, queens and jacks are yours.",
            },
            { id: "753", label: "[7s 5h 3d]", in: "theirs" },
            { id: "aq6", label: "[Ad Qc 6s]", in: "mine" },
            { id: "654", label: "[6h 5c 4d]", in: "theirs" },
          ],
          explain:
            "On your three, 15 to 29 in every 100 of your hands are two pair or better, and 2 to 9 of theirs. On the other three it's 2 to 5 of yours and 7 to 10 of theirs.\n\nThe average doesn't flip like that. You're ahead on all six, from 53% up to 64%, because you folded your junk before the flop. Your seat did that. The three cards decide who gets the top.",
        }),
      ],
    },
    {
      id: "king-queen-jack",
      title: "The one that looks like yours",
      blocks: [
        text(
          "[Kd Qs Jh]. You raise kings, queens and jacks for a living, so this must be yours too.\n\nThis time the big blind isn't the reg. It's somebody loose, one of the friends who calls with any two cards that look nice together. Before you claim the flop, find the straights.",
        ),
        ask({
          id: "straights-on-kqj",
          think: "read",
          concepts: ["nut-advantage", "combo"],
          kind: "choice",
          prompt: "Ace-ten and ten-nine are both straights here. Who's holding them?",
          options: [
            wrong(
              "me",
              "Mostly me: it's three big cards",
              "You raise the suited ones. In the first seat you fold ace-ten offsuit and ten-nine offsuit. Your friend doesn't.",
            ),
            best(
              "both",
              "Both of us: 8 combos for me, 32 for them",
              "They have every ace-ten and every ten-nine. You have the suited ones.",
            ),
            wrong(
              "nobody",
              "Nobody, really: it's a big-pair flop",
              "Your big pairs just turned into one pair or a set, with a straight sitting on top of them.",
            ),
          ],
          explain:
            "They play four times as many hands as you do, so 32 against 8 comes out level: about 1 hand in 16 for each of you. You're still ahead on average, 59%, and you've got more of the sets.\n\nSo it's a good flop for one bet. It isn't a flop where you get to say “I've got everything here and you've got nothing”. Against the reg, who folds the offsuit ones, it's closer to that.",
        }),
        text(
          "That goes for loose callers everywhere. They have a bit of everything, on every flop. What they don't have is a range that misses a whole kind of board.",
        ),
      ],
    },
    {
      id: "seats",
      title: "Same flop, other seat",
      table: { spot: fromTheButton, at: { street: "flop", acts: 0 } },
      blocks: [
        text(
          "Now you raised from the button. Same ten-eight-six.\n\nThe board didn't change and your two cards didn't either. Your *range* did. On the button you open nine-seven suited, ten-eight suited, eight-six suited, all of it. The hands you were missing are back.",
        ),
        ask({
          id: "button-gap",
          think: "read",
          concepts: ["nut-advantage", "position"],
          kind: "choice",
          prompt: "Who has the straights on this flop now?",
          options: [
            wrong(
              "them",
              "Still them: big blinds have the connected hands",
              "They do, and now so do you. The question used to have one name in it.",
            ),
            best(
              "both",
              "Both of us now, though they have them more often",
              "Nine-seven suited is in both ranges, four combos each. Yours are spread across a lot more hands.",
            ),
            wrong(
              "me",
              "Me: the button has more hands",
              "More hands, but no more nine-sevens. Extra width spreads out over every rank.",
            ),
          ],
          explain:
            "Being *able* to have a hand isn't the same as having it often. Four nine-sevens among a button's 450 or so hands is about 1 in 110. The same four in this reg's 145 is 1 in 36. From the first seat you had none at all, so the gap has shrunk a lot. It hasn't closed.\n\n“Whose flop is it?” has no answer until you say who raised from where. And your average drops as well. From the first seat you were 57% here. From the button it's about even, because now your range has rubbish in it too.",
        }),
      ],
    },
    {
      id: "what-its-worth",
      title: "What it's worth",
      table: { spot: kingQueenFour },
      blocks: [
        text(
          "All of this is worked out from what each of you came in with, and three cards. A loose caller comes in with more, so that part does depend on who they are. But look at what's missing: nothing in it says what they'll **do** next. Two people with the same cards get the same answer, whether they fold every miss or none.\n\nSo treat it as a first guess. Against a good reg it's a decent one, since they know it's your flop too and they'll fold accordingly. Against most people the first real thing they do is worth more.",
        ),
        ask({
          id: "do-they-fold",
          think: "predict",
          concepts: ["range-advantage", "station"],
          kind: "choice",
          prompt:
            "This flop is lovely for you. Swap the reg for a {station} holding [Qc 9c]. You bet. What does “it's my board” do for you?",
          options: [
            wrong(
              "fold",
              "They'll give it up more often, since I can have so much",
              "That needs them to be thinking about what you can have. They're thinking about their queen.",
            ),
            best(
              "nothing",
              "Nothing. They have a queen and they're calling",
              "Boards don't fold. People do, or in this case they don't.",
            ),
            wrong(
              "raise",
              "They might raise to test me",
              "Stations don't test people. If one raises, they've got it.",
            ),
          ],
          explain:
            "The board says which hands you both have. It says nothing about what the other person does with theirs. When the two disagree, go with the person.",
        }),
        key(
          "The order to ask it in",
          "Whose flop is it? Fine, five seconds. Then: what will *this* person do with the part that missed?",
        ),
      ],
    },
    {
      id: "what-if",
      title: "Move one thing",
      blocks: [
        {
          kind: "what-if",
          whatIf: {
            id: "t86",
            title: "Ace-king on ten-eight-six",
            start: {
              table: { spot: tenEightSix },
              question: {
                id: "start",
                think: "choose",
                concepts: ["nut-advantage", "range-advantage"],
                kind: "act",
                prompt: "First-seat raise, reg in the big blind, they check. You've got ace-king.",
                options: [
                  move(
                    "check",
                    "check",
                    "best",
                    "Ace-high isn't ashamed to see a {free-card}, and this is a flop they can raise with a straight face.",
                  ),
                  move(
                    "small",
                    "bet",
                    "fine",
                    "Small and honest: it folds out some king-queens and nine-high. If they raise, you're gone.",
                    0.33,
                  ),
                  move(
                    "big",
                    "bet",
                    "wrong",
                    "Straights, two pair, sets, tens and draws all stay. You've built a pot for them.",
                    1,
                  ),
                ],
                explain:
                  "You're ahead on average here thanks to the big pairs, and you don't have one. The good hands at the top are theirs, and this is a player who'll use them.",
              },
            },
            twists: [
              {
                id: "station",
                changes: "player",
                from: "start",
                say: "Same everything. The big blind is a station now.",
                table: { spot: againstStation },
                question: {
                  id: "station",
                  think: "read",
                  concepts: ["range-advantage", "station"],
                  kind: "choice",
                  prompt: "What changed about whose flop this is?",
                  options: [
                    best(
                      "nothing",
                      "Next to nothing: the cards fit the same ranges",
                      "They play even more junk, so there are more misses and a few more two pairs. The picture is the same.",
                    ),
                    wrong(
                      "mine",
                      "It's mine now, they're a weaker player",
                      "Weaker with the cards they hold. The cards don't know that.",
                    ),
                    wrong(
                      "theirs",
                      "It's more theirs, they'll call with anything",
                      "That's how they play, a different question from what the flop gave them. It matters a lot, though.",
                    ),
                  ],
                  explain:
                    "And yet your play gets even clearer: check. Ace-king wants folds or a free card, and there aren't many folds at that seat.",
                },
                shift:
                  "The board read stayed put. The prediction moved, and that's the part you act on.",
              },
              {
                id: "kq4",
                changes: "board",
                from: "start",
                say: "Back to the reg. This time the flop is [Kd Qh 4s].",
                table: { spot: kingQueenFour },
                question: {
                  id: "kq4",
                  think: "choose",
                  concepts: ["range-advantage", "value-bet"],
                  kind: "act",
                  prompt: "They check to you.",
                  options: [
                    move(
                      "check",
                      "check",
                      "wrong",
                      "Kings, queens and jack-ten are all ready to call a bet.",
                    ),
                    move(
                      "half",
                      "bet",
                      "best",
                      "Queens, worse kings and straight draws call, and you've got the hands to keep going.",
                      0.5,
                    ),
                    move(
                      "over",
                      "bet",
                      "wrong",
                      "King-jack might stay. Queens won't, and king-queen will be thrilled.",
                      1.5,
                    ),
                  ],
                  explain:
                    "It's your flop, and that isn't why you bet. You bet because top pair, top kicker gets called by worse. Whose flop it is just tells you not to be surprised when they fold a lot.",
                },
                shift:
                  "Two pairs of cards moved the whole flop into your range. The reason to bet still had to be a hand that calls.",
              },
            ],
            lesson:
              "Change the person and the flop still mostly belongs to the same side. Change the board and it doesn't. Only one of those two tells you what happens when you bet.",
          },
        },
      ],
    },
  ],
  takeaways: [
    "Go by the ranks: who plays these three cards together?",
    "Two counts. The raiser's seat mostly decides who's ahead on average, and the three cards decide who has the top.",
    "Whose flop it is says nothing about what they'll do with it. The first thing they do counts for more.",
  ],
  drills: [
    drill(
      "average-or-top",
      { spot: jacksOnSeven },
      tags(2, "flop", "in", "reg"),
      {
        id: "which-count",
        think: "read",
        concepts: ["range-advantage", "nut-advantage"],
        kind: "choice",
        prompt: "First-seat raise, big-blind call, [7s 6h 5d]. Which is true?",
        options: [
          best(
            "split",
            "I'm ahead on average, and they have more two pairs and sets",
            "Jacks through aces are yours alone. Seven-five, six-five, five-five and the rest are mostly theirs.",
          ),
          wrong(
            "both-them",
            "They're ahead on both: it's a caller's flop",
            "You still have jacks and up, and they'd have re-raised those. You're about 54%.",
          ),
          wrong(
            "both-me",
            "I'm ahead on both: I raised",
            "Raising up front is exactly why you don't have seven-five.",
          ),
        ],
        explain:
          "The straights are even, by the way. You both play nine-eight suited. The extra two pairs and the pocket fives are what tilt the top.",
      },
      {
        id: "jacks-move",
        think: "choose",
        concepts: ["dynamic", "value-bet"],
        kind: "act",
        prompt: "They check. $25 in the middle.",
        options: [
          move(
            "check",
            "check",
            "wrong",
            "Eights, nines, a seven and every pair-plus-draw would call you. And the deck is about to get worse.",
          ),
          move(
            "bet",
            "bet",
            "best",
            "You're ahead of most of what calls and hardly any turn makes you feel better. Take the money now, and don't fall in love if they raise.",
            0.66,
          ),
          move(
            "pot-plus",
            "bet",
            "wrong",
            "Now you're playing for a stack with one pair on the flop they like most.",
            2,
          ),
        ],
        explain:
          "“Their flop” isn't a reason to stop betting a good hand. It's a reason to believe a raise.",
      },
    ),
    drill("nine-sevens", { spot: tenEightSix }, tags(1, "flop", "in", "reg"), {
      id: "count-97",
      think: "read",
      concepts: ["combo", "nut-advantage"],
      kind: "number",
      prompt:
        "This reg calls before the flop with nine-seven suited and folds it offsuit. How many straights can they have here?",
      answer: 4,
      within: 0,
      unit: "combos",
      explain:
        "One in each suit. Four isn't many. Against the zero in your range it's plenty, and it's why your overpair doesn't get to play for everything.",
    }),
    drill(
      "what-the-caller-has",
      undefined,
      { level: 2, street: "flop" },
      {
        id: "eight-seven-five",
        think: "read",
        concepts: ["nut-advantage", "range"],
        kind: "pick",
        prompt:
          "[8s 7h 5c]. Which of these can a big-blind caller have that a first-seat raiser mostly can't?",
        options: [
          yes("75s", "7-5 suited"),
          no("88", "8-8", "Both of you play eights. The raiser has this set too."),
          yes("55", "5-5", "Plenty of people fold or limp fives in the first seat."),
          no("aa", "A-A", "The raiser has these. The caller would have re-raised."),
          no(
            "87s",
            "8-7 suited",
            "A sensible first-seat range has a few suited connectors, and this is one.",
          ),
        ],
        explain:
          "Look for hands one of them threw away before the flop. Small pairs and one-gap suited hands are the usual answer.",
      },
    ),
    drill(
      "swap-the-raiser",
      undefined,
      { level: 2, street: "flop" },
      {
        id: "who-raised",
        think: "read",
        concepts: ["range-advantage", "position"],
        kind: "choice",
        prompt:
          "[8d 6s 4c]. In which of these hands does the raiser have the most straights and two pairs?",
        options: [
          best(
            "button",
            "Button raises, big blind calls",
            "Buttons open seven-five and eight-six suited. This flop is close to shared.",
          ),
          wrong(
            "utg",
            "First seat raises at a full table, big blind calls",
            "Lots of big pairs, no seven-five.",
          ),
          wrong(
            "nit",
            "A {nit} raises on the button, big blind calls",
            "Right seat, wrong person. A nit's button looks a lot like everyone else's first seat.",
          ),
        ],
        explain:
          "The seat matters because of what people open from it. When somebody opens the same hands from everywhere, use their range and forget the seat.",
      },
    ),
    drill("board-says-bet", { spot: aceKingSeven }, tags(2, "flop", "in", "station"), {
      id: "nine-high",
      think: "choose",
      concepts: ["range-advantage", "bluff", "station"],
      kind: "act",
      prompt: "Ace-king-seven. A raiser's dream flop, and you've got nine-high. They check.",
      options: [
        move(
          "check",
          "check",
          "best",
          "Aces, kings and sevens aren't folding, and that's what this person keeps.",
        ),
        move(
          "small",
          "bet",
          "fine",
          "$7 needs a fold 1 time in 4 and gets one a bit more often, because even this person misses. It's worth pennies, and then you're done.",
          0.33,
        ),
        move(
          "big",
          "bet",
          "wrong",
          "“They have to respect that I can have aces.” They don't have to do anything.",
          0.8,
        ),
      ],
      explain:
        "Against a reg who folds what missed, the small bet is clearly good. Same cards, same flop, different person, and the person decides.",
    }),
    drill(
      "paint-the-top",
      undefined,
      { level: 2, street: "flop" },
      {
        id: "ak7",
        think: "read",
        concepts: ["nut-advantage", "range"],
        kind: "range",
        prompt:
          "[Ac Kd 7s]. The big blind re-raises jacks and better and ace-king, and calls with the rest. Paint the two-pair-or-better hands that only the raiser has.",
        must: "AA, KK, AKs, AKo",
        not: "77, QQ, JJ, AQs, AQo, A5s",
        explain:
          "Aces, kings and ace-king: 15 combos you can have and they can't. Pocket sevens belong to both of you. When the whole top is on one side like this, that side can bet big and mean it.",
      },
    ),
    drill(
      "which-sentence",
      undefined,
      { level: 1, street: "flop" },
      {
        id: "sort-sentences",
        think: "read",
        concepts: ["range-advantage", "nut-advantage"],
        kind: "sort",
        prompt: "Which count is each sentence about?",
        buckets: [
          { id: "average", label: "Who's stronger on average" },
          { id: "top", label: "Who has the very best hands" },
          { id: "person", label: "Neither: it's about the person" },
        ],
        items: [
          {
            id: "overpairs",
            label: "“I have all the big pairs on this nine-high flop.”",
            in: "average",
          },
          { id: "straights", label: "“Only the big blind plays 7-5 here.”", in: "top" },
          { id: "folds", label: "“She gives up when she misses.”", in: "person" },
          {
            id: "missed",
            label: "“Most of what they call with missed king-queen-four.”",
            in: "average",
          },
          {
            id: "reraise",
            label: "“They'd have re-raised aces, so only I can have that set.”",
            in: "top",
          },
          { id: "stabs", label: "“He bets whenever it's checked to him.”", in: "person" },
        ],
        explain:
          "The first two are worked out from cards and seats. The third you have to see for yourself, and it's the one that pays.",
      },
    ),
    drill(
      "raised-on-my-board",
      { spot: kingsUpHand },
      tags(3, "flop", "in", "reg", { depth: "deep" }),
      {
        id: "whose",
        think: "read",
        concepts: ["range-advantage"],
        kind: "choice",
        prompt: "Go back to before anyone bet. Whose flop is [Qd 8h 3c]?",
        options: [
          best(
            "mine",
            "Mine: more good queens and all the bigger pairs",
            "Aces, kings, ace-queen, and the pocket queens they'd have re-raised.",
          ),
          wrong(
            "theirs",
            "Theirs: they have eights and threes",
            "Threes, yes, and nobody plays them with an eight.",
          ),
          wrong(
            "nobody",
            "Nobody's: it's too dry to matter",
            "Dry just means no draws. Queens still belong to somebody.",
          ),
        ],
        explain: "Hold on to that answer, and see how much it's worth a moment later.",
      },
      {
        id: "raise-means",
        think: "read",
        concepts: ["check-raise", "static"],
        kind: "choice",
        prompt: "You bet $15 and this reg makes it $55. What now has more weight?",
        options: [
          wrong(
            "board",
            "It's still my board, so they're probably at it",
            "The board was a guess about hands nobody had acted on. They've acted.",
          ),
          best(
            "raise",
            "The raise: eights, threes, and a queen or two, with some bluffs",
            "It's the first thing in the hand that they chose. That's worth more than who the queen belongs to.",
          ),
          wrong(
            "neither",
            "Neither: I just look at my own hand",
            "Top pair, top kicker is only good or bad next to what they're raising.",
          ),
        ],
        explain:
          "First guess, then evidence. A reg raising a dry queen-high flop has sets, some good queens and the odd bluff. Knowing it's “your flop” doesn't take one set out of that.",
      },
      {
        id: "respond",
        think: "choose",
        concepts: ["pot-odds", "reg"],
        kind: "act",
        prompt: "$40 to win $95, and you're last to act from here on.",
        options: [
          move(
            "fold",
            "fold",
            "fine",
            "Fine if they only do this with two pair and sets. You've seen that once.",
          ),
          move(
            "call",
            "call",
            "best",
            "You need 30%, you beat their bluffs and worse queens, and the board won't move much.",
          ),
          move("shove", "allin", "wrong", "Everything worse folds and everything better doesn't."),
        ],
        explain:
          "One call, with your eyes open. If a big bet follows on the turn from someone who's shown you two pair here before, one pair has done its job.",
      },
    ),
    drill(
      "wet-helps-the-caller",
      undefined,
      { level: 1, street: "flop" },
      {
        id: "rule-check",
        think: "read",
        concepts: ["wet", "range-advantage"],
        kind: "choice",
        prompt: "“It's a wet board, so it's good for the caller.” Which flop breaks that rule?",
        options: [
          best(
            "qjt",
            "[Qh Jh Td], first-seat raiser",
            "Soaking wet, and made of cards the raiser is made of.",
          ),
          wrong(
            "765",
            "[7h 6h 5d], first-seat raiser",
            "Here the rule happens to work, because of the sevens and sixes.",
          ),
          wrong(
            "k72",
            "[Ks 7d 2c], first-seat raiser",
            "Not wet, so it doesn't test the rule at all.",
          ),
        ],
        explain: "Wet tells you there are draws. The ranks tell you whose.",
      },
    ),
  ],
};

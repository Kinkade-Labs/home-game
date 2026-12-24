import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";
import { ask, best, drill, FLOP, key, move, no, TURN, tags, text, trap, wrong, yes } from "./kit";
import { aqDryAce } from "./spots";

const jackTen = vary(aqDryAce, { id: "boards.jt-dry-ace", cards: "Js Ts" });
const jackTenRiver = vary(aqDryAce, {
  id: "boards.jt-dry-ace-river",
  cards: "Js Ts",
  line: {
    turn: { card: "8c", acts: "BB check, BTN bet 80, BB call" },
    river: { card: "3c", acts: "BB check" },
  },
});
const movingAce = vary(aqDryAce, {
  id: "boards.aq-moving-ace",
  line: { flop: { cards: "Ad 9d 8s", acts: "BB check" }, turn: null },
});
const dryAceStation = vary(aqDryAce, {
  id: "boards.aq-dry-ace-station",
  villains: {
    BB: { type: "station", notes: "Called $45 on a king-high flop with fours. Showed them, too." },
  },
});

/** Three bets into ace-ten, from the big blind. */
const threeBets: Spot = {
  id: "boards.at-three-bets",
  blinds: [2, 5],
  stack: 800,
  hero: "BB",
  cards: "Ah Th",
  villains: { CO: { type: "rec", notes: "Quiet. Has bet a river once tonight, and had it." } },
  line: {
    pre: "CO raise 20, BB call",
    flop: { cards: "As 8d 3c", acts: "BB check, CO bet 30, BB call" },
    turn: { card: "6h", acts: "BB check, CO bet 75, BB call" },
    river: { card: "Kd", acts: "BB check, CO bet 180" },
  },
};
const checkedBack: Spot = {
  id: "boards.99-checked-ace",
  stack: 300,
  hero: "BTN",
  cards: "9c 9d",
  villains: { BB: { type: "rec" } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Ac 6s 2h", acts: "BB check, BTN check" },
    turn: { card: "4d", acts: "BB check" },
  },
};
const setOfTwos: Spot = {
  id: "boards.22-ace-high",
  stack: 300,
  hero: "BTN",
  cards: "2c 2d",
  villains: { BB: { type: "rec" } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "As 9h 2s", acts: "BB check, BTN bet 20, BB call" },
    turn: { card: "Jd", acts: "BB check, BTN bet 50, BB call" },
    river: { card: "5c", acts: "BB check" },
  },
};
const reraised: Spot = {
  id: "boards.jj-ace-reraised",
  blinds: [2, 5],
  stack: 1000,
  hero: "BTN",
  cards: "Kc Qc",
  villains: { CO: { type: "reg" } },
  line: {
    pre: "CO raise 20, BTN raise 70, CO call",
    flop: { cards: "Ah 8d 3s", acts: "CO check" },
  },
};

export const aceHigh: Lesson = {
  id: "boards.ace-high",
  title: "Ace-high and dry",
  asks: "The ace comes and nothing else does. What's going on?",
  summary: "Nobody hurries, nobody folds an ace, and a small bet does very little.",
  teaches: ["c-bet"],
  steps: [
    {
      id: "sleepy",
      title: "The sleepiest flop in poker",
      table: { spot: aqDryAce, at: FLOP },
      blocks: [
        text(
          "[Ad 7s 2h]. You raised, one caller, and you've got the ace with a queen. They check.\n\nYou know this board already: dry, and it hardly moves. Now see what that does to the person across from you, because it changes what a bet is worth.",
        ),
        ask({
          id: "fourteen-dollars",
          think: "predict",
          concepts: ["static", "range"],
          kind: "sort",
          prompt:
            "Say you bet $14, a third of the pot, like everyone on the internet. What does each group do?",
          buckets: [
            { id: "raises", label: "Raises" },
            { id: "calls", label: "Calls" },
            { id: "folds", label: "Folds, mostly" },
          ],
          items: [
            {
              id: "sets",
              label: "7-7 and 2-2",
              hands: "77, 22",
              in: "calls",
              why: "What's the hurry? Nothing can catch them.",
            },
            { id: "two-pair", label: "A-7 and A-2", hands: "A7, A2", in: "calls" },
            { id: "good-aces", label: "A-J down to A-8", hands: "AJ-A8", in: "calls" },
            { id: "small-aces", label: "A-6 down to A-3", hands: "A6-A3", in: "calls" },
            {
              id: "sevens",
              label: "Suited sevens, like 8-7",
              hands: "K7s, Q7s, J7s, T7s, 97s, 87s, 76s, 75s, 74s",
              in: ["calls", "folds"],
            },
            {
              id: "pairs",
              label: "J-J to 8-8, 6-6 to 3-3",
              hands: "JJ-88, 66-33",
              in: ["folds", "calls"],
              why: "They put you on ace-king. Everybody puts the raiser on ace-king.",
            },
            { id: "broadways", label: "K-Q, K-J, Q-J, J-T", hands: "KQ, KJ, QJ, JT", in: "folds" },
          ],
          explain:
            "Look at the first bucket. It's empty. On jack-nine-deuce a small bet gets raised by the monsters and called by the scraps, so you learn something and win something. Here the monsters sit tight and the scraps leave.",
        }),
      ],
    },
    {
      id: "small-does-little",
      title: "What $14 bought",
      table: { spot: aqDryAce, at: FLOP },
      blocks: [
        {
          kind: "compare",
          head: ["They have", "You bet $14", "You bet $40"],
          rows: [
            ["A set or two pair (18 {combo|combos})", "Calls", "Calls"],
            ["An ace you beat (64)", "Calls", "Calls, nearly all"],
            ["A seven (26)", "Calls, often", "Half of them fold"],
            ["A pocket pair (48)", "Folds, mostly", "Folds"],
            ["Two big cards", "Folds", "Folds"],
          ],
          note: "Combos from a loose {rec}'s big-blind calls, with your ace and queen taken out.",
        },
        text(
          "Nobody with an ace is folding a dry flop to $40. So the small size gives the aces a discount, and all it wins in exchange is a few sevens.\n\nWith a good ace, then, bet something that looks like a bet. With a hand that wants a cheap evening, check, and lose very little by it, since so few cards change anything. It's the size in between trying to do a bit of both that does neither.",
        ),
        ask({
          id: "bet-aq",
          think: "choose",
          concepts: ["value-bet", "static"],
          kind: "act",
          prompt: "Your ace-queen, $42 in the middle.",
          options: [
            move(
              "check",
              "check",
              "fine",
              "Safe here, which isn't true on most flops. But a rec with ace-six won't bet it for you.",
            ),
            move(
              "small",
              "bet",
              "fine",
              "Called by the same aces that would have put in $40.",
              0.33,
            ),
            move(
              "big",
              "bet",
              "best",
              "Sixty-four combos of worse aces, and they've been waiting for a flop like this.",
              0.95,
            ),
          ],
          explain:
            "You beat 64 combos of aces and lose to 18 bigger hands, plus the odd ace-king they forgot to re-raise. The solver likes a small bet with everything here, because the player it imagines raises correctly and folds correctly. Yours does neither, so the good hands can just charge.",
        }),
      ],
    },
    {
      id: "call-says-nothing",
      title: "Two calls later",
      table: { spot: jackTenRiver, at: { street: "turn", acts: 2 } },
      blocks: [
        text(
          "Same flop, worse cards. You had [Js Ts], bet $40 “to represent the ace”, and got called. The [8c] gave you a {gutshot}, you bet $80, and they call that too.",
        ),
        ask({
          id: "what-is-left",
          think: "read",
          concepts: ["static", "capped", "uncapped"],
          kind: "choice",
          prompt: "What have two calls on this board taken out of their {range}?",
          options: [
            wrong(
              "top",
              "The top: sets and two pair would have raised by now",
              "On a board that moves, yes. Here you've been doing their work for them. Why stop you?",
            ),
            best(
              "bottom",
              "The bottom: pocket pairs, sevens, curiosity",
              "They're gone. What's left is aces and everything that beats aces.",
            ),
            wrong(
              "middle",
              "The middle: only sets and nothing are left",
              "The middle *is* the range. It's all aces, and they're comfortable.",
            ),
          ],
          explain:
            "This is the trouble with firing at a dry ace. The hands that fold leave straight away, for the first bet. After that every dollar goes to people who aren't leaving, and you can't even tell yourself they're capped.",
        }),
        trap(
          "“They have to believe I've got the ace”",
          "They do believe it. They just have one as well. A bluff needs a better hand that folds, and on this flop those went home for the first $40.",
        ),
      ],
    },
    {
      id: "three-bets",
      title: "Now you're the one calling",
      table: { spot: threeBets },
      blocks: [
        text(
          "Turn the table round. You're in the big blind with ace-ten. A quiet rec has bet the flop, bet the turn, and now bets $180 into $252 on the river.",
        ),
        ask({
          id: "who-fires-three",
          think: "read",
          concepts: ["underbluff", "static"],
          kind: "choice",
          prompt: "You've called twice on ace-high. What does this person fire a third time with?",
          options: [
            best(
              "beats-you",
              "Ace-king, ace-queen, two pair, sets",
              "They know you've got an ace, because what else calls twice? They bet anyway.",
            ),
            wrong(
              "missed",
              "Missed draws",
              "Which ones? Ace-eight-three, three suits. There was never anything to miss.",
            ),
            wrong(
              "weak",
              "Ace-nine, ace-seven, for value",
              "A brave {reg} might. A quiet rec checks those and hopes.",
            ),
          ],
          explain:
            "A board with no draws has no busted draws. That's the other thing “dry” tells you: when the river comes there's no natural bluff in anybody's hand.",
        }),
        ask({
          id: "at-river",
          think: "choose",
          concepts: ["bluff-catcher", "pot-odds"],
          kind: "act",
          prompt: "$180 to call into $432.",
          options: [
            move(
              "fold",
              "fold",
              "best",
              "You need 29%, and you'd struggle to name three hands they'd do this with that you beat.",
            ),
            move(
              "call",
              "call",
              "wrong",
              "“I have an ace” was a good reason twice. They've heard it.",
            ),
            move("shove", "allin", "wrong", "Ace-king might fold, once a year. The sets won't."),
          ],
          explain:
            "Top pair on the least scary board there is, and it's still a fold. Against a {maniac}, or somebody who's shown you a river bluff, call and don't agonise.",
        }),
      ],
    },
    {
      id: "different-aces",
      title: "Which aces are different",
      blocks: [
        text(
          "All of that is about one kind of flop: an ace, two cards that don't talk to each other, and a pot with one raise in it. Change the setup and the advice changes with it.",
        ),
        {
          kind: "compare",
          head: ["Flop", "What's different", "So"],
          rows: [
            ["[Ad 9d 8s]", "Draws, and hands in a hurry", "Back to normal. Sets raise, draws pay"],
            ["[As Kd 6c]", "King-x calls too", "A bit more room for value"],
            ["[Ac Td 9h]", "Straight draws everywhere", "It moves. Bet good hands now"],
            [
              "[Ah 8d 3s], re-raised pot",
              "Fewer aces out there, lots of pairs",
              "A small bet with nearly everything is fine",
            ],
          ],
        },
        text(
          "The last row is worth a second. In a re-raised pot people have tens, jacks, nines, king-queen suited. A third of the pot is real money, and those pairs do have something to think about. So a small bet starts doing its job again.",
        ),
        key(
          "Ask it like this",
          "On a dry ace: “Who raises this? Who folds?” If the answers are *nobody* and *people I was beating*, the small bet isn't doing anything.",
        ),
      ],
    },
    {
      id: "what-if",
      title: "Same flop, other hands",
      blocks: [
        {
          kind: "what-if",
          whatIf: {
            id: "dry-ace",
            title: "Ace-seven-deuce",
            start: {
              table: { spot: aqDryAce, at: FLOP },
              question: {
                id: "aq",
                think: "goal",
                concepts: ["value-target", "static"],
                kind: "choice",
                prompt: "Ace-queen, and you put in $40. Which hands is that bet for?",
                options: [
                  best("aces", "Worse aces", "Sixty-four combos, and they call nearly any price."),
                  wrong(
                    "pairs",
                    "Pocket pairs and sevens",
                    "Nice when it happens. Most of them are leaving, whatever you bet.",
                  ),
                  wrong(
                    "fold",
                    "Making everyone fold",
                    "You've got a great hand. Who are you getting rid of?",
                  ),
                ],
                explain: "You want aces to call, and they do.",
              },
            },
            twists: [
              {
                id: "jack-ten",
                changes: "cards",
                from: "start",
                say: "Now you've got [Js Ts].",
                table: { spot: jackTen, at: FLOP },
                question: {
                  id: "jt",
                  think: "choose",
                  concepts: ["air", "static"],
                  kind: "act",
                  prompt: "Same person, same check.",
                  options: [
                    move(
                      "check",
                      "check",
                      "best",
                      "Against what calls a bet you've got about 1 chance in 8. Look at a {free-card} and get on with your life.",
                    ),
                    move(
                      "small",
                      "bet",
                      "fine",
                      "It picks up king-high and some small pairs. It isn't terrible, as long as you stop after one.",
                      0.33,
                    ),
                    move(
                      "big",
                      "bet",
                      "wrong",
                      "It folds the same hands $14 folds, for $40.",
                      0.95,
                    ),
                  ],
                  explain:
                    "Who folds is decided by whether they have an ace, not by your size. If you're going to take one shot, take the cheap one.",
                },
                shift:
                  "Their reactions are exactly the same. You wanted the aces a minute ago and now you want them gone, and they don't do gone.",
              },
              {
                id: "station",
                changes: "player",
                from: "start",
                say: "Ace-queen again, and it's a {station}. You've seen them call $45 on king-high with pocket fours.",
                table: { spot: dryAceStation, at: FLOP },
                question: {
                  id: "station",
                  think: "choose",
                  concepts: ["station", "value-bet"],
                  kind: "act",
                  prompt: "They check.",
                  options: [
                    move(
                      "check",
                      "check",
                      "wrong",
                      "This is the one person who'd have paid you with fours.",
                    ),
                    move(
                      "small",
                      "bet",
                      "wrong",
                      "They'd call this. They'd call three of these.",
                      0.33,
                    ),
                    move("big", "bet", "best", "Aces, sevens, pocket pairs, the lot.", 0.95),
                  ],
                  explain:
                    "The same bet as against the rec, and it earns more, because here the bottom of their range pays as well.",
                },
                shift: "The play didn't change. The list of people paying for it doubled.",
              },
              {
                id: "moving",
                changes: "board",
                from: "start",
                say: "Back to the rec. The flop's [Ad 9d 8s].",
                table: { spot: movingAce },
                question: {
                  id: "moving",
                  think: "predict",
                  concepts: ["dynamic", "wet"],
                  kind: "choice",
                  prompt: "You bet half the pot. What's new compared with ace-seven-deuce?",
                  options: [
                    best(
                      "both",
                      "Big hands raise now, and draws call",
                      "Diamonds, jack-ten and seven-six. Your bet has jobs to do again.",
                    ),
                    wrong(
                      "nothing",
                      "Nothing: an ace-high board is an ace-high board",
                      "The ace is the only thing they've got in common.",
                    ),
                    wrong(
                      "scarier",
                      "I should check, it's too dangerous",
                      "Dangerous is the reason to bet. They pay to chase you.",
                    ),
                  ],
                  explain:
                    "Now a call means something too. When they just call here, nine-eight and the sets are mostly gone.",
                },
                shift:
                  "The top card is still an ace, so overcards don't matter. The nine and eight did the work: somebody has a reason to stay, and somebody has a reason to hurry.",
              },
            ],
            lesson:
              "On a dry ace the only question that matters is whether they have one. On any other ace, you're back to playing poker.",
          },
        },
      ],
    },
  ],
  takeaways: [
    "Dry ace: big hands call, weak hands fold, and a small bet doesn't change either.",
    "Good ace? Bet properly. Nothing? Check, or take one cheap shot.",
    "Three big bets from an ordinary player on a dry ace means they beat your ace.",
  ],
  drills: [
    drill(
      "different-or-not",
      undefined,
      { level: 1, street: "flop" },
      {
        id: "sort-aces",
        think: "read",
        concepts: ["static", "dynamic"],
        kind: "sort",
        prompt:
          "One raise, one caller. Is this the sleepy kind of ace, or a flop where people hurry?",
        buckets: [
          { id: "sleepy", label: "Sleepy" },
          { id: "awake", label: "Awake" },
        ],
        items: [
          { id: "a83", label: "[Ah 8c 3d]", in: "sleepy" },
          { id: "at9", label: "[As Ts 9d]", in: "awake" },
          { id: "a72", label: "[Ad 7c 2s]", in: "sleepy" },
          {
            id: "a65",
            label: "[Ac 6h 5h]",
            in: "awake",
            why: "Hearts, and every seven, eight and four wants to know what's next.",
          },
          { id: "a94", label: "[Ac 9h 4s]", in: "sleepy" },
          { id: "aj8", label: "[Ad Jd 8c]", in: "awake" },
        ],
        explain:
          "Ignore the ace and look at the other two cards. If they're strangers in different suits, everyone goes to sleep.",
      },
    ),
    drill(
      "nines-turn",
      { spot: checkedBack },
      tags(2, "turn", "in", "rec", { depth: "deep" }),
      {
        id: "checked-twice",
        think: "read",
        concepts: ["static", "capped"],
        kind: "choice",
        prompt:
          "You checked nines behind on the flop. Now they've checked again. What do they usually have?",
        options: [
          best(
            "no-ace",
            "A six, a small pair, or two big cards",
            "A rec with an ace checks it once to the raiser. After you check too, most of them bet it.",
          ),
          wrong(
            "trap",
            "An ace, still trapping",
            "Some. But slow-playing twice against somebody who already said “no thanks” wins them nothing.",
          ),
          wrong(
            "nothing",
            "Nothing at all, every time",
            "They called $10 with something, and sixes and small pairs are a big part of what checks twice.",
          ),
        ],
        explain:
          "One check on a dry ace tells you little. Two, after you've shown no interest, tells you quite a bit.",
      },
      {
        id: "bet-nines",
        think: "choose",
        concepts: ["value-bet", "thin-value"],
        kind: "act",
        prompt: "$21 in the middle.",
        options: [
          move(
            "check",
            "check",
            "fine",
            "You'll win most showdowns, and nobody pays you anything.",
          ),
          move(
            "half",
            "bet",
            "best",
            "Sixes, fours and small pairs call $11 because you checked the flop, so you can't have an ace. King-queen folds its six outs.",
            0.5,
          ),
          move(
            "big",
            "bet",
            "wrong",
            "Now you're representing the ace you just told them you don't have, and only aces call.",
            1.5,
          ),
        ],
        explain:
          "Checking the flop cost you very little on this board, and it made this bet believable. That's the upside of a still one.",
      },
    ),
    drill(
      "who-folds-the-ace",
      { spot: jackTenRiver },
      tags(3, "river", "in", "rec", { depth: "deep" }),
      {
        id: "third-barrel",
        think: "read",
        concepts: ["bluff", "static"],
        kind: "choice",
        prompt:
          "You've bet jack-ten twice and been called twice. The river's a [3c] and they check. Which better hand are you hoping folds?",
        options: [
          wrong(
            "aces",
            "Weak aces: ace-six, ace-four",
            "They called $40 and $80 with it. What did the three change?",
          ),
          best(
            "none",
            "I can't really name one",
            "Then you have the answer to the next question as well.",
          ),
          wrong(
            "pairs",
            "Pocket nines and tens",
            "They'd be a fine target. They left on the flop.",
          ),
        ],
        explain: "Every hand that folds to a bluff has already folded.",
      },
      {
        id: "third-barrel-act",
        think: "choose",
        concepts: ["bluff", "static"],
        kind: "act",
        prompt: "$282 in the middle, $860 behind.",
        options: [
          move("check", "check", "best", "It cost $120 to find out. It doesn't have to cost $400."),
          move("half", "bet", "wrong", "Aces call $140 with a sigh of relief.", 0.5),
          move(
            "pot",
            "bet",
            "wrong",
            "Some weak aces fold. Not half of them, and half is what you need.",
            1,
          ),
        ],
        explain:
          "A pot-size bluff has to work half the time. Against somebody who's called two bets on a board where nothing got there, it doesn't.",
      },
    ),
    drill(
      "set-of-deuces",
      { spot: setOfTwos },
      tags(2, "river", "in", "rec", { depth: "deep" }),
      {
        id: "still-aces",
        think: "read",
        concepts: ["value-target"],
        kind: "pick",
        prompt:
          "You bet twice with your set and they called twice. Which of these are still in there and worse than yours?",
        options: [
          yes("aq", "[Ah Qc]"),
          yes("aj", "[Ac Jc]", "Two pair, and it thinks it's winning."),
          no("missed", "[Ks Qs]", "It's in there, but it missed. It won't pay you a cent."),
          no("99", "[9c 9d]", "In there, and it beats you. Not much you can do about that one."),
          yes("a8", "[Ad 8d]"),
        ],
        explain:
          "Aces, mostly. They've been calling the whole time and nothing's happened to change their mind.",
      },
      {
        id: "size-it",
        think: "choose",
        concepts: ["value-bet", "inelastic"],
        kind: "act",
        prompt: "$161 in the middle, $220 behind.",
        options: [
          move("check", "check", "wrong", "Third time's when they pay the most."),
          move("third", "bet", "fine", "Called. Then you'll wonder about the other $80.", 0.33),
          move(
            "big",
            "bet",
            "best",
            "Ace-jack and good aces call this. They've got top pair or better on a dry board, and they've been told a story twice.",
            0.8,
          ),
        ],
        explain:
          "The board that made a bluff so poor makes this so good. Nobody wants to fold an ace here.",
      },
    ),
    drill(
      "small-in-a-big-pot",
      { spot: reraised },
      tags(3, "flop", "in", "reg", { pot: "3bet", depth: "deep" }),
      {
        id: "kq-reraised",
        think: "choose",
        concepts: ["range-bet", "bluff"],
        kind: "act",
        prompt:
          "You re-raised with king-queen and a reg called. Ace-eight-three, no draws. They check.",
        options: [
          move(
            "check",
            "check",
            "fine",
            "Fine. You give up on some pots you could have had for $50.",
          ),
          move(
            "small",
            "bet",
            "best",
            "Nines, tens, jacks and king-jack all have to think about $49, and you can have every big ace.",
            0.33,
          ),
          move(
            "big",
            "bet",
            "wrong",
            "The pairs that fold to $120 mostly fold to $49. The aces don't fold to either.",
            0.8,
          ),
        ],
        explain:
          "It's the same dry ace, and the small bet works here because their range is different. A reg who calls a re-raise has a pocket pair at least as often as an ace. In the one-raise pot, aces outnumbered pocket pairs by nearly two to one.",
      },
    ),
    drill(
      "check-hides",
      { spot: aqDryAce, at: TURN },
      tags(1, "turn", "in", "rec", { depth: "deep" }),
      {
        id: "eight-turn",
        think: "read",
        concepts: ["brick", "static"],
        kind: "choice",
        prompt:
          "You bet $40, they called, and the turn's the [8c]. How much worse is your ace-queen than it was?",
        options: [
          best(
            "bit",
            "Barely: ace-eight got there, and that's about all",
            "Six combos. Everything else is where it was.",
          ),
          wrong(
            "lot",
            "A lot: any card could have helped",
            "Any card helps a few hands. This one helped ace-eight.",
          ),
          wrong(
            "better",
            "Better: now they can't have a set",
            "They can have the same sets as before, plus eights.",
          ),
        ],
        explain:
          "It's what a still board feels like from the inside. Cards come and nothing much happens.",
      },
      {
        id: "eight-turn-act",
        think: "choose",
        concepts: ["value-bet"],
        kind: "act",
        prompt: "They check. $122 in the middle.",
        options: [
          move(
            "check",
            "check",
            "fine",
            "Not a disaster, but it's a street of ace-six money you don't get back.",
          ),
          move(
            "half",
            "bet",
            "best",
            "Worse aces call again. If you're raised, you can believe it and leave.",
            0.55,
          ),
          move(
            "over",
            "bet",
            "wrong",
            "Ace-jack hangs on. Ace-four finally folds, and it was paying you.",
            1.6,
          ),
        ],
        explain: "Same hands, same reason, second bet.",
      },
    ),
    drill(
      "why-is-it-dry",
      undefined,
      { level: 2, street: "river" },
      {
        id: "no-draws-no-bluffs",
        think: "read",
        concepts: ["dry", "underbluff"],
        kind: "choice",
        prompt:
          "Two rivers. On [Ac 8d 3s 6h Kd] and on [Jh Th 4c 2s 3d], the same rec has bet all three streets. On which one can they have a missed draw?",
        options: [
          best(
            "jack",
            "The jack-ten board",
            "Hearts, king-queen, nine-eight, queen-nine. All of it missed.",
          ),
          wrong("ace", "The ace-high board", "Missed what? You'd have to invent it."),
          wrong(
            "both",
            "Either: people bluff any board",
            "Some people do. They still need a hand to do it with, and one of these boards hands them plenty.",
          ),
        ],
        explain:
          "Dry or wet on the *flop* tells you about bluffs on the *river*. No draws at the start means nobody arrives with a good excuse to fire.",
      },
    ),
    drill(
      "explain-the-check",
      { spot: jackTen, at: FLOP },
      tags(2, "flop", "in", "rec", { depth: "deep" }),
      {
        id: "say-why-check",
        think: "choose",
        concepts: ["static", "bluff"],
        kind: "say",
        prompt: "A friend says: “Bet the jack-ten, the ace is your card.” Answer them.",
        model:
          "It might be my card, but the hands that fold are king-high and small pairs, and they'd fold later too. The hands that call have an ace and they're going nowhere. If I bet once I bet small, and if I'm called I'm finished. Mostly I'd rather see a free card.",
        points: [
          "You said who folds and who doesn't",
          "You didn't argue about whose board it is",
          "You had a plan for getting called",
        ],
        explain: "“It's my board” is a sentence about you. Nobody folds to those.",
      },
    ),
    {
      id: "defend-the-ace",
      tags: {
        level: 2,
        street: "flop",
        position: "out",
        players: ["rec"],
        pot: "single",
        depth: "deep",
        multiway: false,
      },
      questions: [],
      whatIf: {
        id: "ace-ten-defence",
        title: "Ace-ten in the big blind",
        start: {
          table: { spot: threeBets, at: { street: "flop", acts: 2 } },
          question: {
            id: "flop",
            think: "choose",
            concepts: ["static"],
            kind: "act",
            prompt: "Ace-eight-three. The rec who raised bets $30 into $42.",
            options: [
              move(
                "fold",
                "fold",
                "wrong",
                "Top pair, first bet, from someone who bets most aces and some kings.",
              ),
              move(
                "call",
                "call",
                "best",
                "You're ahead of their worse aces and bluffs, and there's no card you need to protect against.",
              ),
              move(
                "raise",
                "raise",
                "wrong",
                "Worse aces fold or sigh, better ones don't. What did it get you?",
                1,
              ),
            ],
            explain:
              "On a still board a decent ace is a calling hand. It's what everyone does here, and this time everyone's right.",
          },
        },
        twists: [
          {
            id: "turn",
            changes: "action",
            from: "start",
            say: "You call. The turn's the [6h], you check, and they bet $75.",
            table: { spot: threeBets, at: { street: "turn", acts: 2 } },
            question: {
              id: "turn",
              think: "choose",
              concepts: ["static"],
              kind: "act",
              prompt: "$75 into $102.",
              options: [
                move(
                  "fold",
                  "fold",
                  "fine",
                  "Early, but not silly. A second big bet from a quiet player is mostly a good ace.",
                ),
                move(
                  "call",
                  "call",
                  "best",
                  "You still beat ace-nine, ace-seven and the odd piece of nonsense. One more, and decide now what you'll do on the river.",
                ),
                move("raise", "allin", "wrong", "Only hands that beat you will be interested."),
              ],
              explain:
                "It's close. The call is fine only if you've already decided you're not calling a third.",
            },
            shift:
              "The card did nothing. Their second bet did, and it cut out most of the bluffs and the small aces.",
          },
          {
            id: "river",
            changes: "action",
            from: "last",
            say: "You call. The river's the [Kd], and they bet $180.",
            table: { spot: threeBets },
            question: {
              id: "river",
              think: "choose",
              concepts: ["underbluff", "bluff-catcher"],
              kind: "act",
              prompt: "$180 into $252.",
              options: [
                move(
                  "fold",
                  "fold",
                  "best",
                  "Three bets, no draws, a quiet player. You knew this on the turn.",
                ),
                move("call", "call", "wrong", "What missed? Nothing was ever trying to get there."),
                move(
                  "raise",
                  "allin",
                  "wrong",
                  "You'd be folding out nothing and getting called by all of it.",
                ),
              ],
              explain: "Your hand is exactly as good as it was on the flop. Their range isn't.",
            },
            shift:
              "Nothing on the board changed anybody's mind for three streets. All the news came from the betting.",
          },
        ],
        lesson:
          "Call one, maybe two, and let the third go. A still board means the bets are the only information you get, so listen to them.",
      },
    },
  ],
};

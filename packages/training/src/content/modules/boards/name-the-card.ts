import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";
import {
  ask,
  atTheTable,
  best,
  CALLED,
  drill,
  fine,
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
import { aqDryAce } from "./spots";

/** Ace-jack, five ways, two calls. `at` stops it before the king shows. */
const fiveWays: Spot = {
  id: "boards.aj-five-ways",
  players: 8,
  blinds: [2, 5],
  stack: 1500,
  hero: "UTG",
  cards: "As Jh",
  villains: { SB: { type: "rec", stack: 625 }, BTN: { type: "rec" } },
  line: {
    pre: "UTG raise 15, CO call, BTN call, SB call, BB call",
    flop: {
      cards: "Ah Jd 4s",
      acts: "SB check, BB check, UTG bet 35, CO fold, BTN call, SB call, BB fold",
    },
    turn: { card: "Ks", acts: "SB check, UTG bet 60, BTN fold, SB raise 125" },
  },
};
/** Two calls and a fold: the flop betting's over and the turn isn't out. */
const CALLS = { street: "flop", acts: 7 } as const;
const withFours = vary(fiveWays, { id: "boards.fours-five-ways", cards: "4h 4d" });
const buttonOnly = vary(fiveWays, {
  id: "boards.aj-button-only",
  line: {
    pre: "UTG raise 15, CO call, BTN call, BB call",
    flop: { cards: "Ah Jd 4s", acts: "BB check, UTG bet 35, CO fold, BTN call, BB fold" },
    turn: { card: "Ks", acts: "" },
  },
});

const kingsOnTen: Spot = {
  id: "boards.kk-t94",
  stack: 300,
  hero: "CO",
  cards: "Kh Kc",
  villains: { BB: { type: "rec" } },
  line: {
    pre: "CO raise 12, BB call",
    flop: { cards: "Td 9d 4c", acts: "BB check, CO bet 18, BB call" },
    turn: { card: "2c", acts: "BB check" },
  },
};
const queensOnTen: Spot = {
  id: "boards.qq-t73",
  stack: 300,
  hero: "HJ",
  cards: "Qc Qd",
  villains: { BB: { type: "rec" } },
  line: {
    pre: "HJ raise 10, BB call",
    flop: { cards: "Th 7h 3c", acts: "BB check, HJ bet 14, BB call" },
    turn: { card: "9s", acts: "BB check" },
  },
};
const acesUp: Spot = {
  id: "boards.a8-a83",
  stack: 300,
  hero: "BTN",
  cards: "Ad 8d",
  villains: { BB: { type: "station" } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Ac 8s 3h", acts: "BB check, BTN bet 14, BB call" },
    turn: { card: "Kc", acts: "BB check" },
  },
};
const topPairTwoTone: Spot = {
  id: "boards.ak-k85",
  hero: "CO",
  cards: "Ac Kd",
  villains: { BB: { type: "rec", notes: "Led into someone once tonight. Turned over a flush." } },
  line: {
    pre: "CO raise 10, BB call",
    flop: { cards: "Ks 8s 5d", acts: "BB check, CO bet 15, BB call" },
    turn: { card: "4s", acts: "BB bet 35" },
  },
};
/** A turn that looks like a stranger and pairs the best draw. */
const aceJackQueen: Spot = {
  id: "boards.aj-jt6-queen",
  stack: 300,
  hero: "BTN",
  cards: "Ah Jc",
  villains: { BB: { type: "rec" } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Jd Tc 6d", acts: "BB check, BTN bet 15, BB call" },
    turn: { card: "Qs", acts: "BB check" },
  },
};

export const nameTheCard: Lesson = {
  id: "boards.name-the-card",
  title: "Name it before it comes",
  asks: "Which turns do I not want to see?",
  summary: "Work the bad cards out from what called, and say them before the dealer moves.",
  teaches: ["runout"],
  steps: [
    {
      id: "before-the-turn",
      title: "The dealer's hand is moving",
      table: { spot: fiveWays, at: CALLS },
      blocks: [
        text(
          "Five of you saw this flop. You bet $35 with aces and jacks, two people called, and there's $180 in the middle. The dealer burns a card.\n\nYou've got about two seconds. Use them.",
        ),
        ask({
          id: "pick-the-bad-ones",
          think: "predict",
          concepts: ["runout", "dynamic"],
          kind: "pick",
          prompt: "Which of these turns would you rather not see?",
          options: [
            yes("king", "[Kc]"),
            no(
              "ace",
              "[Ac]",
              "The ace looks scary because aces do. This one gives you a full house.",
            ),
            yes("queen", "[Qd]"),
            no("nine", "[9h]", "Nobody called $35 on ace-jack-four hoping for a nine."),
            yes("ten", "[Tc]"),
          ],
          explain:
            "King, queen, ten. The card people brace for on this board is the ace, and it's the best one in the deck for you.",
        }),
      ],
    },
    {
      id: "start-from-them",
      title: "Start with who's still here",
      table: { spot: fiveWays, at: CALLS },
      blocks: [
        text(
          "Don't look at the deck and ask which card is ugly. Look at the two people who just put in $35, and ask what they did it with.\n\nFacing a bet on ace-jack-four, with others still in, you need something. An ace. A jack. Or two big cards that are one short of a straight.",
        ),
        ask({
          id: "their-card",
          think: "read",
          concepts: ["combo", "runout"],
          kind: "sort",
          prompt: "Give each group the turn card that puts it ahead of your two pair.",
          buckets: [
            { id: "king", label: "A king" },
            { id: "queen", label: "A queen" },
            { id: "ten", label: "A ten" },
            { id: "none", label: "None of those" },
          ],
          items: [
            { id: "qt", label: "Q-T", hands: "QT", in: "king" },
            { id: "kt", label: "K-T", hands: "KT", in: "queen" },
            { id: "kq", label: "K-Q", hands: "KQ", in: "ten" },
            {
              id: "aq",
              label: "A-Q",
              hands: "AQ",
              in: "queen",
              why: "Aces and queens beats aces and jacks. This one's easy to forget.",
            },
            { id: "jacks", label: "J-T and J-9", hands: "JT, J9", in: "none" },
            { id: "small-aces", label: "A-9 down to A-5", hands: "A9-A5", in: "none" },
          ],
          explain:
            "Queen-ten, king-ten and king-queen are 16 {combo|combos} each, and each is waiting for one rank. The queen does a second job, because it lifts ace-queen past you too. So if you had to pick the single worst card, it's a queen.\n\nThree ranks, four of each: 12 cards out of 47. About one time in four.",
        }),
      ],
    },
    {
      id: "three-piles",
      title: "Helps me, helps them, helps nobody",
      table: { spot: fiveWays, at: CALLS },
      blocks: [
        text(
          "Now sort the whole deck. Three piles is enough. You aren't predicting the card, you're deciding in advance what it'll mean.",
        ),
        ask({
          id: "sort-turns",
          think: "predict",
          concepts: ["runout", "brick"],
          kind: "sort",
          prompt: "Whose card is it?",
          buckets: [
            { id: "me", label: "Helps me" },
            { id: "them", label: "Helps them" },
            { id: "nobody", label: "Helps nobody much" },
          ],
          items: [
            { id: "jack", label: "[Jc]", in: "me" },
            { id: "ace", label: "[Ad]", in: "me" },
            { id: "queen", label: "[Qh]", in: "them" },
            { id: "king", label: "[Kd]", in: "them" },
            { id: "deuce", label: "[2c]", in: "nobody" },
            {
              id: "eight",
              label: "[8s]",
              in: "nobody",
              why: "It puts two spades out there. A flush needs another one.",
            },
            { id: "seven", label: "[7h]", in: "nobody" },
          ],
          explain:
            "Four cards help you, twelve help them, and everything else is the hand you've already got. That last pile is the big one, and when it arrives you know what to do: exactly what you were going to do.",
        }),
        key(
          "What this buys you",
          "It doesn't make the king less likely. It means that when it lands you already know what it did, while everybody else is working it out with the action on them.",
        ),
      ],
    },
    {
      id: "honest-list",
      title: "Sometimes the list is long",
      table: { spot: aqDryAce, at: CALLED },
      blocks: [
        text(
          "Different hand. [Ad 7s 2h], you bet, they call. Try to name the card.\n\nThere are no draws, so there's nothing they're waiting for. They have an ace, a seven, a pocket pair or a set. A nine is bad if they have nines. An eight is bad if they have ace-eight. A six, a four…",
        ),
        ask({
          id: "no-short-list",
          think: "read",
          concepts: ["static", "runout"],
          kind: "choice",
          prompt: "You have ace-queen. What's the honest answer to “which turn am I afraid of?”",
          options: [
            best(
              "none-in-particular",
              "None in particular. Each one helps a few hands",
              "A kicker here, a pair there. No single card does much, and you'd only be guessing.",
            ),
            wrong(
              "seven",
              "A seven: they had a seven",
              "Some did. A lot more had an ace, and you're beating most of those.",
            ),
            wrong(
              "king",
              "A king: it's higher than your queen",
              "It only matters to ace-king, and you were already losing to that.",
            ),
          ],
          explain:
            "A short list comes from a call that told you something. This call didn't, so you don't get one. Better to know that than to pick a scary card so you've got something to be scared of.",
        }),
        trap(
          "Bracing for the wrong card",
          "On ace-jack-four people tense up for the ace and relax when a king comes. It's one card higher than queen, it looks like nothing, and it's the reason queen-ten called.",
        ),
      ],
    },
    {
      id: "it-came",
      title: "The king",
      table: { spot: fiveWays },
      blocks: [
        text(
          "Here it is. You bet $60 into $180, the button folds, and the small blind, who's called twice without a word, makes it $125.",
        ),
        ask({
          id: "who-is-this",
          think: "read",
          concepts: ["range", "check-raise"],
          kind: "choice",
          prompt: "Which hand has been behaving like this the whole way?",
          options: [
            best(
              "qt",
              "Queen-ten",
              "Called before the flop, called with a {gutshot}, raised when it got there. Every step makes sense.",
            ),
            wrong(
              "a4",
              "Ace-four",
              "It would have liked the flop a lot. Most {rec|recs} raise two pair there, with five people in.",
            ),
            wrong(
              "k4",
              "A king that just paired",
              "King-queen and king-ten did pair up, and they'd be calling $60 with it.",
            ),
            fine(
              "44",
              "Pocket fours",
              "Possible, and there are three combos of it. There are sixteen of queen-ten.",
            ),
          ],
          explain:
            "You ordered this. Ten seconds ago you said “king”, and why, so the raise isn't a shock. It's the card you named and the hand you named, turning up together.\n\nWhether to pay $65 more is a sum for later, in “They waited, then raised”. The reading is done.",
        }),
        atTheTable(
          "At the table",
          "When the flop betting closes, before the burn: “They called with ___, so I don't want a ___.” If you can't fill in the first blank, don't make up the second.",
        ),
      ],
    },
    {
      id: "what-if",
      title: "Same flop, new list?",
      blocks: [
        {
          kind: "what-if",
          whatIf: {
            id: "aj4",
            title: "Ace-jack-four",
            start: {
              table: { spot: fiveWays, at: CALLS },
              question: {
                id: "start",
                think: "predict",
                concepts: ["runout"],
                kind: "choice",
                prompt: "Two callers. If a king comes, how do your aces and jacks feel?",
                options: [
                  best(
                    "trouble",
                    "In trouble against queen-ten, with four outs",
                    "Two aces and two jacks. About 1 in 11.",
                  ),
                  wrong(
                    "fine",
                    "Fine, I still have two pair",
                    "You do. So did the person who paid off queen-ten.",
                  ),
                  wrong(
                    "dead",
                    "Finished whatever they have",
                    "Plenty of aces and jacks called as well. You're beating those.",
                  ),
                ],
                explain:
                  "Behind one group, ahead of the rest, and with very little to catch up with if it's the bad one.",
              },
            },
            twists: [
              {
                id: "fours",
                changes: "cards",
                from: "start",
                say: "Same flop, same callers. You have pocket fours: bottom set.",
                table: { spot: withFours, at: CALLS },
                question: {
                  id: "fours",
                  think: "predict",
                  concepts: ["set", "runout"],
                  kind: "choice",
                  prompt: "Now the king comes. How different is it?",
                  options: [
                    wrong(
                      "same",
                      "No different: queen-ten beats me either way",
                      "It does beat you either way. Look at what's left to come.",
                    ),
                    best(
                      "ten-outs",
                      "Still behind queen-ten, but ten cards fill me up",
                      "Three aces, three jacks, three kings and the last four. More than 1 in 5.",
                    ),
                    wrong(
                      "safe",
                      "It can't hurt me, I have a set",
                      "A straight beats a set. It just doesn't get to relax.",
                    ),
                  ],
                  explain:
                    "The same three ranks beat you. What changed is the way back: 10 cards rather than 4.",
                },
                shift:
                  "The list of bad cards is about *their* hands, so it stayed put. How much each one costs is about yours.",
              },
              {
                id: "one-caller",
                changes: "players",
                from: "start",
                say: "Aces and jacks again. The small blind never came along, so only the button called your $35.",
                table: { spot: buttonOnly, at: { street: "flop", acts: 5 } },
                question: {
                  id: "one-caller",
                  think: "predict",
                  concepts: ["multiway", "runout"],
                  kind: "choice",
                  prompt: "What happens to your list of bad cards?",
                  options: [
                    best(
                      "same-list",
                      "Same list, and it's half as likely somebody has the hand",
                      "King, queen, ten, for the same reasons. One {range} to worry about, where there were two.",
                    ),
                    wrong(
                      "shorter",
                      "It gets shorter",
                      "The button calls with king-queen, king-ten and queen-ten too. Which would you cross off?",
                    ),
                    wrong(
                      "none",
                      "It goes away: heads-up, two pair is enough",
                      "It's enough more often. Queen-ten still gets there on a king.",
                    ),
                  ],
                  explain:
                    "Fewer people doesn't change which cards are bad. It changes how often one of them is somebody's.",
                },
                shift:
                  "Same three ranks. With two callers you say “somebody's got it” sooner, and with one you can bet a king turn with a clearer head.",
              },
            ],
            lesson:
              "Which cards: look at what called. How bad: look at your own outs. How often: count the people.",
          },
        },
      ],
    },
  ],
  takeaways: [
    "Before the turn, finish the sentence: they called with this, so I don't want that.",
    "The scary-looking card is often yours. Work it out from their hands.",
    "If their call told you nothing, the honest list is long. Say so and move on.",
  ],
  drills: [
    drill(
      "kings-on-ten-nine",
      { spot: kingsOnTen, at: CALLED },
      tags(1, "flop", "in", "rec", { depth: "deep" }),
      {
        id: "bad-turns",
        think: "predict",
        concepts: ["runout", "dynamic"],
        kind: "pick",
        prompt: "They called $18. Which turns do you not want?",
        options: [
          yes("qd", "[Qd]", "Diamonds, and king-jack and jack-eight as well."),
          no("4s", "[4s]", "Who calls $18 with a four here?"),
          yes("8d", "[8d]"),
          no("3h", "[3h]", "Nothing got there."),
          yes("js", "[Js]", "Queen-eight, eight-seven, and jack-ten just made two pair."),
        ],
        explain:
          "They called with tens, nines, straight draws and diamonds. Queens, jacks, eights, sevens and sixes all finish somebody, and so does any diamond. The low black cards are yours.",
      },
    ),
    drill(
      "how-many-bad",
      { spot: queensOnTen, at: CALLED },
      tags(2, "flop", "in", "rec", { depth: "deep" }),
      {
        id: "hearts-and-overs",
        think: "predict",
        concepts: ["runout", "overcard"],
        kind: "number",
        prompt: "How many turns bring a third heart, or an ace or king?",
        hint: "The ace and king of hearts are already in the hearts. Don't count them twice.",
        answer: 17,
        within: 2,
        unit: "",
        explain:
          "Eleven hearts, including the ace and king of hearts. Then three more aces and three more kings: 17. The nines, eights and jacks that make straights come on top of that. More than half the deck does *something*, which is why queens would like to be paid on the flop.",
      },
      {
        id: "nine-came",
        think: "read",
        concepts: ["runout"],
        kind: "choice",
        prompt: "It's the [9s]. Who called the flop and loves that card?",
        options: [
          best(
            "j8",
            "Jack-eight and eight-six",
            "Both were one card short on ten-seven, and the nine is the card.",
          ),
          wrong("hearts", "Heart draws", "The nine's a spade. They're still waiting."),
          wrong("aces", "Ace-ten", "Same pair as before."),
        ],
        explain:
          "It doesn't look like much, and that's how it gets people. Ten, nine, seven: anyone with an eight had a gap to fill, and the nine filled it for jack-eight and eight-six.",
      },
    ),
    drill(
      "why-not-the-ace",
      { spot: aceJackQueen },
      tags(2, "turn", "in", "rec", { depth: "deep" }),
      {
        id: "queen-turn",
        at: CALLED,
        think: "predict",
        concepts: ["runout", "combo"],
        kind: "sort",
        prompt:
          "Ace-jack, and they called your $15. If a queen comes, which of these gets past you?",
        buckets: [
          { id: "past", label: "Gets past me" },
          { id: "behind", label: "Still behind" },
        ],
        items: [
          {
            id: "kq",
            label: "K-Q",
            hands: "KQ",
            in: "past",
            why: "It was hoping for an ace or a nine. A pair of queens will do.",
          },
          { id: "q9", label: "Q-9", hands: "Q9", in: "past" },
          { id: "straights", label: "K-9 and 9-8", hands: "K9, 98", in: "past" },
          { id: "jacks", label: "K-J, J-9, J-8", hands: "KJ, J9, J8", in: "behind" },
          { id: "tens", label: "A-T, K-T, T-9", hands: "AT, KT, T9", in: "behind" },
        ],
        explain:
          "The straights are easy to spot. King-queen and queen-nine are easy to miss: they called because they were one card from a straight, and the queen paired them instead. That's how an overcard hurts on a board like this. The hands waiting for a straight are made of overcards.",
      },
      {
        id: "queen-came",
        think: "choose",
        concepts: ["runout", "overcard"],
        kind: "act",
        prompt: "It's the [Qs]. They check, $51 in the middle.",
        options: [
          move(
            "check",
            "check",
            "best",
            "Half of what called has just passed you. Keep it small and see the river.",
          ),
          move(
            "small",
            "bet",
            "best",
            "Tens, weaker jacks and diamonds can still pay this. If you're raised, it's a hand off your list and you can go.",
            0.4,
          ),
          move(
            "big",
            "bet",
            "wrong",
            "Now the tens and jacks leave, and the list you just made stays.",
            1.2,
          ),
        ],
        explain:
          "Count the hands you just sorted, now that one queen is on the table. 56 have gone past you and 57 haven't. A minute ago you were beating nearly all of them.\n\nSo it's level. Checking gives up nothing much. $20 earns a little if the tens, the weak jacks and a few bare diamonds all pay, and if you fold to a raise. What you can't do is bet it like the deuce came.",
      },
    ),
    drill(
      "station-king",
      { spot: acesUp, at: TURN },
      tags(1, "turn", "in", "station", { depth: "deep" }),
      {
        id: "whose-king",
        think: "read",
        concepts: ["runout", "brick"],
        kind: "choice",
        prompt: "Aces and eights against a station. The turn's a king. Whose card is it?",
        options: [
          best(
            "few",
            "Hardly anyone's: ace-king just passed me, and not much else",
            "Six combos at most, if they didn't re-raise it. King-queen had no reason to call the flop.",
          ),
          wrong(
            "theirs",
            "Theirs: kings are always in a station's hand",
            "In their hand, sure. Did it call $14 on ace-eight-three? Even stations fold sometimes.",
          ),
          wrong("mine", "Mine: I raised, so I can have it", "You could. You have ace-eight."),
        ],
        explain:
          "A big card, and nearly a blank. Ask what called, and there aren't many kings left in it.",
      },
      {
        id: "keep-going",
        think: "choose",
        concepts: ["value-bet", "station"],
        kind: "act",
        prompt: "They check. $49 in the middle.",
        options: [
          move(
            "check",
            "check",
            "wrong",
            "You named the card, it did nothing, and you're stopping anyway?",
          ),
          move("half", "bet", "fine", "Called by every ace. They'd call more.", 0.5),
          move(
            "big",
            "bet",
            "best",
            "Aces, eights and curious kings all pay, and this is somebody who pays.",
            0.9,
          ),
        ],
        explain: "The plan was to bet, and nothing came to change it.",
      },
    ),
    drill(
      "spade-lands",
      { spot: topPairTwoTone },
      tags(3, "turn", "in", "rec", { depth: "normal" }),
      {
        id: "ordered",
        think: "read",
        concepts: ["donk-bet", "runout"],
        kind: "choice",
        prompt:
          "On the flop you told yourself “not a spade”. The [4s] lands, and a rec who's only checked and called so far bets $35 into $51. What is it?",
        options: [
          best(
            "flush",
            "Mostly the flush, or seven-six",
            "They called with spades, a spade came, and they stopped waiting for you.",
          ),
          wrong(
            "scared",
            "A king that's frightened of the spade",
            "Some people do bet to “find out”. More of them check and look unhappy.",
          ),
          wrong(
            "bluff",
            "They're representing it",
            "Recs with a draw hope. They don't often tell stories about somebody else's.",
          ),
        ],
        explain:
          "They checked the flop, they checked before you bet, and they woke up on the card their hand was waiting for. Seven-six got there too, quietly.",
      },
      {
        id: "answer",
        think: "choose",
        concepts: ["pot-odds"],
        kind: "act",
        prompt: "$35 to call, one card to come. You have no spade.",
        options: [
          move(
            "fold",
            "fold",
            "best",
            "Top pair was good against what called the flop. It isn't good against what's betting now.",
          ),
          move(
            "call",
            "call",
            "wrong",
            "You need 29%, and against a flush you're drawing dead. Then they bet the river.",
          ),
          move("raise", "allin", "wrong", "Flushes call. Nothing better folds."),
        ],
        explain:
          "Take the note away and it's closer: some recs lead a king here because the spade frightens them. The one lead you've seen from this person was the real thing.\n\nThe [As] in your hand would help less than it feels. Against a flush it gives you seven spades out of 44, which is 16%, and the call needs 29%. You'd have to win about $100 more on average when the fourth spade came, and a fourth spade is exactly when people stop paying. Call with it if you know they pay those off.",
      },
    ),
    drill(
      "short-or-long",
      undefined,
      { level: 2, street: "flop" },
      {
        id: "list-length",
        think: "read",
        concepts: ["static", "dynamic", "runout"],
        kind: "sort",
        prompt:
          "You have top pair, bet half the pot and get called. Can you name the bad cards, or not really?",
        buckets: [
          { id: "short", label: "Yes, a clear list" },
          { id: "long", label: "Not really" },
        ],
        items: [
          {
            id: "qj4",
            label: "[Qh Jh 4c]",
            in: "short",
            why: "Hearts, tens, and the kings and aces that help the draws.",
          },
          { id: "a72", label: "[Ac 7d 2s]", in: "long" },
          { id: "k82", label: "[Kd 8c 2h]", in: "long" },
          { id: "k76", label: "[Kc 7c 6d]", in: "short" },
          { id: "aj4", label: "[Ad Jc 4h]", in: "short" },
          { id: "q83", label: "[Qs 8d 3c]", in: "long" },
        ],
        explain:
          "Draws make the list. If people called because they were waiting for something, you can say what. If they called because they had a pair, every card helps a few of them a little.",
      },
    ),
    drill(
      "say-the-list",
      { spot: kingsOnTen, at: CALLED },
      tags(2, "flop", "in", "rec", { depth: "deep" }),
      {
        id: "out-loud",
        think: "predict",
        concepts: ["runout", "range"],
        kind: "say",
        prompt:
          "Kings on ten-nine-four, called once. Say who called, and then what you don't want and what you'll do if it's quiet.",
        model:
          "They've got tens, nines, queen-jack, jack-eight, eight-seven, and diamonds. I don't want a diamond, or anything from a six to a queen. If it's a low black card I bet again, about $40, because all of those are still paying.",
        points: [
          "You started with hands, before you mentioned a card",
          "You had the straight cards as well as the diamonds",
          "You said what happens on a quiet card",
        ],
        explain:
          "It takes about as long to say as the dealer takes to burn and turn. After a few weeks you'll stop hearing yourself do it.",
      },
    ),
    drill(
      "quiet-then-quiet",
      { spot: kingsOnTen, at: TURN },
      tags(1, "turn", "in", "rec", { depth: "deep" }),
      {
        id: "deuce",
        think: "choose",
        concepts: ["brick", "value-bet"],
        kind: "act",
        prompt: "The [2c]. They check. $61 in the middle.",
        options: [
          move("check", "check", "wrong", "What were you waiting for? This was the good news."),
          move("small", "bet", "fine", "They'll pay it, and the draws get a bargain.", 0.33),
          move(
            "big",
            "bet",
            "best",
            "Tens and draws both call, and about half the deck is still bad for the river.",
            0.7,
          ),
        ],
        explain:
          "You listed the cards that would slow you down and this isn't one. People get nervous on blanks because nothing happened. Nothing happening is what you wanted.",
      },
    ),
  ],
};

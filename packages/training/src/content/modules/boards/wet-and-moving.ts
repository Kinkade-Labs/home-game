import { vary } from "../../../spot";
import type { Lesson } from "../../types";
import {
  ask,
  atTheTable,
  best,
  CALLED,
  drill,
  FLOP,
  fine,
  key,
  move,
  no,
  TURN,
  tags,
  text,
  thinking,
  trap,
  wrong,
  yes,
} from "./kit";
import { aqQuiet, aqTwoHearts, aqWet, eightsLow, nutFlush, REC_CALLS } from "./spots";

/** The run: the same bet and call on boards one card apart. */
const aceSeven = vary(aqWet, {
  id: "boards.call-on-a72",
  villains: {
    BB: {
      notes:
        "Two sets shown tonight. Raised the flop with one on nine-high, just called with the other on ace-high.",
    },
  },
  line: { flop: { cards: "As 7h 2c", acts: "BB check, BTN bet 20, BB call" } },
});
const threeSeven = vary(aceSeven, {
  id: "boards.call-on-372",
  line: { flop: { cards: "3s 7h 2c", acts: "BB check, BTN bet 20, BB call" } },
});
const threeSevenTrapper = vary(threeSeven, {
  id: "boards.call-on-372-trapper",
  villains: {
    BB: {
      type: "rec",
      tendencies: ["slowplays"],
      notes:
        "Twice tonight just called a flop bet with a set on a low board, then raised the river.",
    },
  },
});
const aceSevenBig = vary(aceSeven, {
  id: "boards.call-on-a72-big",
  line: { flop: { cards: "As 7h 2c", acts: "BB check, BTN bet 60, BB call" } },
});

const setOfNines = vary(aqWet, {
  id: "boards.nines-wet",
  cards: "9c 9h",
  blinds: [1, 2],
  stack: 300,
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Js 9s 2c", acts: "BB check, BTN bet 12, BB call" },
    turn: { card: "4d", acts: "BB check, BTN bet 35, BB call" },
    river: { card: "Ts", acts: "BB bet 90" },
  },
});
const setOfNinesDry = vary(setOfNines, {
  id: "boards.nines-dry",
  line: { flop: { cards: "As 9s 2c", acts: "BB check" }, turn: null },
});
const kingsWet = vary(setOfNines, {
  id: "boards.kings-t94",
  cards: "Ks Kd",
  line: { flop: { cards: "Th 9h 4c", acts: "BB check" }, turn: null },
});
const jacksLow = vary(setOfNines, {
  id: "boards.jacks-952",
  cards: "Jh Jc",
  line: { flop: { cards: "9d 5s 2h", acts: "BB check" }, turn: null },
});
const raisedQuiet = vary(setOfNines, {
  id: "boards.kj-raised-dry",
  cards: "Ks Js",
  line: { flop: { cards: "Kc 7d 2s", acts: "BB check, BTN bet 12, BB raise 45" }, turn: null },
});
const threeHeartsKing = vary(setOfNines, {
  id: "boards.ak-three-hearts",
  cards: "As Kc",
  line: {
    flop: { cards: "Kh 8h 4h", acts: "BB check, BTN bet 12, BB call" },
    turn: { card: "2d", acts: "BB check" },
    river: null,
  },
});

const tellsYou = {
  gone: "Mostly gone. They'd have raised with those",
  still: "Still there. This call hides them well",
  none: "They can't have started with any",
};

export const wetAndMoving: Lesson = {
  id: "boards.wet-and-moving",
  title: "Is it wet, and is it moving?",
  asks: "What kind of board is this, and which part of that matters?",
  summary: "Two counts, not one: who has a reason to stay, and who has a reason to hurry.",
  teaches: ["wet", "dry", "static", "dynamic", "rainbow", "monotone", "board-texture"],
  steps: [
    {
      id: "look-twice",
      title: "Forty-seven cards",
      table: { spot: aqWet, at: FLOP },
      blocks: [
        text(
          "Top pair, best kicker, $42 in the middle, and the big blind has checked. A nice spot.\n\nNow look at the deck. You can see five cards, so 47 could come next. Some of them you'd barely notice. Some would make you sit up.",
        ),
        ask({
          id: "look-twice",
          think: "predict",
          concepts: ["dynamic", "board-texture"],
          kind: "number",
          prompt:
            "How many of the 47 bring a third diamond, pair the board, or put four to a straight out there?",
          hint: "Start with the 11 diamonds you can't see. Then the other tens, kings and eights. Then the pairs.",
          answer: 27,
          within: 4,
          unit: "",
          explain:
            "11 diamonds. Then the tens, kings and eights that aren't diamonds: 9 more, and each one means a single card in their hand makes a straight. Then three jacks, three nines and the queen of hearts, which pair the board. That's 27, more than half the deck, and you haven't bet yet.",
        }),
      ],
    },
    {
      id: "same-pair-quiet-board",
      title: "Same pair, different neighbours",
      table: { spot: aqQuiet, at: FLOP },
      blocks: [
        text(
          "Same hand, same queen, same person. Only the jack and nine have changed, into a seven and a deuce.",
        ),
        ask({
          id: "quiet-count",
          think: "predict",
          concepts: ["static"],
          kind: "number",
          prompt: "Same rule. How many of the 47 make you look twice now?",
          answer: 8,
          within: 1,
          unit: "",
          explain:
            "Two queens, three sevens, three deuces. Nothing else fits the rule: the suits are all different, so no flush can arrive on the turn, and seven-deuce doesn't help anybody make a straight. And two of those eight are queens, which you'd love.",
        }),
        text(
          "Kings aren't on that list, and a king isn't harmless. It's just quiet. We'll count those too in a second.",
        ),
      ],
    },
    {
      id: "two-words",
      title: "Two words, two counts",
      blocks: [
        text(
          "Everybody at the table has the first pair of words. A {wet} board has lots of draws on it right now. A {dry} one has hardly any. It's a count of what people are **hoping for**.\n\nFewer people have the second pair. A {dynamic|moving} board is one where the next card often changes who's winning. A {static|still} board is one where it mostly doesn't. It's a count of what the **deck can do**. You'll hear them called dynamic and static.",
        ),
        text(
          "Here's how to measure the second one. Take the hands a loose live player calls your raise with. Keep the ones your hand is beating on the flop. Deal the turn, all of them, one at a time, and see how many of those hands jump past you.",
        ),
        {
          kind: "compare",
          head: [
            "You have A-Q on",
            "Their hands with a draw",
            "Beaten hands that pass you on the turn",
          ],
          rows: [
            ["[Qs Jd 9d]", "48 in 100", "1 in 8"],
            ["[Qs 7h 2c]", "none", "1 in 31"],
          ],
          note: "Counted over all 47 turns against about 45% of hands, which is what a loose $1/$2 or $2/$5 caller turns up with.",
        },
        text(
          "Wet and moving, dry and still. Usually the two go together, which is why most people get by with one word. The money is in knowing why they're different, because each one tells you about a different thing people do.",
        ),
      ],
    },
    {
      id: "why-hurry",
      title: "One card apart",
      blocks: [
        text(
          "Forget your own hand. You're the big blind, a normal person, and you've flopped a set of sevens. The button bets.\n\nOne flop is [9s 7h 2c]. The other is [9s 7h 8s]. Only the deuce changed.",
        ),
        ask({
          id: "who-raises",
          think: "predict",
          concepts: ["dynamic", "static"],
          kind: "choice",
          prompt: "On which flop does the set of sevens raise straight away?",
          options: [
            best(
              "wet",
              "[9s 7h 8s], while it's still winning",
              "Thirteen turns let a pile of worse hands through: any six, any ten, any jack, the five of spades. They don't need to count. They can see it.",
            ),
            wrong(
              "dry",
              "[9s 7h 2c], where it's further ahead",
              "It is further ahead. That's the reason it can wait: hardly anything catches it.",
            ),
            wrong(
              "both",
              "Both the same: a set is a set",
              "Some people do play every set the same way, and it's a good read when you find one. Most speed up when the board gets ugly.",
            ),
          ],
          explain:
            "On the deuce, about 1 in 60 of the hands behind that set pass it on the turn. On the eight, 1 in 12. A hand that can be caught wants its money in now. A hand that can't be caught has all night.\n\nPeople aren't clockwork, and plenty of friends raise both. But count enough hands and it shows: in a big sample of online play, low, joined-up flops got check-raised two or three times as often as ace-high ones.",
        }),
        key(
          "What each word is for",
          "**Wet** tells you who has a reason to *stay*. **Moving** tells you who has a reason to *hurry*.",
        ),
      ],
    },
    {
      id: "dry-and-moving",
      title: "Dry, and all over the place",
      table: { spot: eightsLow, at: FLOP },
      blocks: [
        text(
          "Here's where one word isn't enough. Three suits, no flush draw, and [5s 4s] is about the only open-ended straight draw anybody has. Ask the table and they'll say “dry”. They're right.\n\nYou have [8s 8h], an {overpair}. You're beating nearly everything.",
        ),
        ask({
          id: "overcards",
          think: "predict",
          concepts: ["dynamic", "overcard"],
          kind: "number",
          prompt: "How many of the 47 cards are higher than your eights?",
          hint: "Nines up to aces is six ranks.",
          answer: 24,
          within: 2,
          unit: "",
          explain:
            "Six ranks, four of each: 24, just over half the deck. An ace turns three in ten of the hands you were beating into hands that beat you. A nine does it to one in six.",
        }),
        text(
          "Average it over every turn and 1 in 9 of the hands behind you gets past. That's nearly the same as ace-queen on the horrible queen-jack-nine board. No draws. Just high cards that everybody has two of.",
        ),
      ],
    },
    {
      id: "wet-and-still",
      title: "Looks wet, sits still",
      table: { spot: aqTwoHearts, at: FLOP },
      blocks: [
        text(
          "Now the other way round. Two hearts, two big cards, and somebody at the table is already saying “wet board”.\n\nCheck what can happen to you. Nothing lands on top of an ace. Straights need a very particular two cards. So it comes down to a heart, and only when they're already holding two of them.",
        ),
        {
          kind: "compare",
          head: ["A-Q on", "With a draw", "Pass you on the turn"],
          rows: [
            ["[As Kh 3h]", "17 in 100", "1 in 16"],
            ["[As Kh 3c]", "10 in 100", "1 in 22"],
          ],
          note: "One card apart. The heart adds a flush draw to 39 of their {combo|combos} and doesn't do much else.",
        },
        text(
          "The two-heart board really is wetter. People have a reason to stay. But most turns leave your ace-queen where it was, about half as jumpy as those eights on seven-high. A lot of colour, not a lot of movement.",
        ),
      ],
    },
    {
      id: "four-corners",
      title: "The four corners",
      blocks: [
        {
          kind: "compare",
          head: ["Flop", "A draw now", "Pass you on the turn", "So"],
          rows: [
            ["[As 7h 2c], A-Q", "2 in 100", "1 in 40", "Dry, still"],
            ["[3s 7h 2c], 8-8", "8 in 100", "1 in 9", "Dry, moving"],
            ["[As Kh 3h], A-Q", "17 in 100", "1 in 16", "Wettish, still"],
            ["[Qs Jd 9d], A-Q", "48 in 100", "1 in 8", "Wet, moving"],
          ],
        },
        text(
          "Look at the first two rows. The flops are one card apart: an ace or a three next to seven-deuce. Both are dry. One is asleep and the other never stops.\n\nThe quick way to tell at the table is to look at the **top card**. With an ace or a king up there, most of the deck lands underneath and changes nothing. With a seven on top, nearly everything lands above it.",
        ),
        {
          kind: "range",
          title: "Who we counted: a loose big-blind call",
          layers: [{ label: "Calls $20", range: REC_CALLS, tone: "medium" }],
          note: "Tighter callers have fewer rags, so all four numbers shift a bit. The order doesn't.",
        },
      ],
    },
    {
      id: "what-people-do",
      title: "What people do about it",
      blocks: [
        text(
          "So a board tells you two things about the person across from you.\n\n**How wet it is: how many of them stay.** On [Qs Jd 9d] half their hands have a straight or flush draw, so a bet gets company. It also means that by the river a lot of what called has missed. On [As 7h 2c] there's nobody to charge and nobody to miss. You're talking to pairs.\n\n**How much it moves: how fast their big hands play.** That changes what every call and raise means.",
        ),
        {
          kind: "compare",
          head: ["From most people", "Still board", "Moving board"],
          rows: [
            ["Sets and two pair", "Often just call. Some raise anyway", "Raise, often right now"],
            [
              "Their flop call",
              "Could be anything decent, big hands too",
              "Pairs and draws. The top is mostly gone",
            ],
            [
              "Their flop raise",
              "Unusual. Ask why they couldn't wait",
              "The normal way to play a good hand",
            ],
            [
              "Your own good pair",
              "No rush. A check costs you little",
              "Bet now. A {free-card} costs you a lot",
            ],
          ],
          note: "“Most people” is doing work here. The board is one reason to raise. Habit is a bigger one: some raise every set, some raise none. One hand you've watched beats this table.",
        },
        trap(
          "“Dry board, they can't have much”",
          "They called on [As 7h 2c] and you've crossed off the sets because “they'd have raised”. Raised why? A set of sevens there is hardly ever in trouble. The sleepy board is where the big hand calls you down.\n\nKeep it in proportion, though. Sets and two pair are 18 {combo|combos} there. Aces with a worse kicker than your queen are 64.",
        ),
      ],
    },
    {
      id: "whose-hand",
      title: "Still for who?",
      table: { spot: nutFlush, at: CALLED },
      blocks: [
        text(
          "Three hearts, a {monotone} flop. You can't draw a wetter picture, and for nearly everybody holding cards it's chaos. If you had [As Kc] here, a fourth heart would put a third of the hands you're beating in front.\n\nYou don't have that. You have [Ah 5h].",
        ),
        ask({
          id: "nut-flush-turns",
          think: "read",
          concepts: ["monotone", "static"],
          kind: "choice",
          prompt: "How many turn cards are a real problem for your ace-high flush?",
          options: [
            wrong(
              "hearts",
              "Any heart: eight of them",
              "Another heart leaves you with the best flush. You're holding the ace.",
            ),
            best(
              "nearly-none",
              "Hardly any. Only a card that pairs the board, and only a little",
              "A king, eight or four can give somebody a full house. Even the king lets just 3 in 100 of their hands past you.",
            ),
            wrong(
              "half",
              "About half, like any three-heart board",
              "That's true for a pair of kings. The question is always about one hand.",
            ),
          ],
          explain:
            "It's the wettest flop there is and it sits perfectly still for one hand. So the person holding the ace-high flush has no reason to hurry, and most don't: they call, and they look a bit bored.\n\nTurn that round for when it's them. “Nobody raised, so nobody has it” is a bad read on three hearts. The quiet call is where the best hand lives.",
        }),
      ],
    },
    {
      id: "so-now-what",
      title: "Back to your ace-queen",
      table: { spot: aqWet, at: FLOP },
      blocks: [
        thinking(
          [
            "read",
            "Queens, jacks, nines, and a draw nearly half the time. Some sets, two pair and straights that won't sit quietly.",
          ],
          ["goal", "Money from worse queens, pairs and draws while they still like their hand."],
          [
            "predict",
            "A ten, king or eight kills the action or beats you. That's 12 cards, and you can't stop them coming.",
          ],
        ),
        ask({
          id: "bet-now",
          think: "choose",
          concepts: ["wet", "dynamic", "value-bet"],
          kind: "act",
          prompt: "The {rec} checks. $42 in the middle.",
          options: [
            move(
              "check",
              "check",
              "wrong",
              "That's a {free-card} for a lot of hands that would have paid to see it, and plenty of them won't pay later.",
            ),
            move(
              "half",
              "bet",
              "best",
              "Pairs and draws call, and the big hands tell you by raising. When they just call, you've learned something.",
              0.5,
            ),
            move(
              "most",
              "bet",
              "fine",
              "Good too. The draws and queens still pay. You lose a few nines and jacks, and a raise costs you more.",
              0.8,
            ),
          ],
          explain:
            "Wet says you'll get called. Moving says do it now. On [Qs 7h 2c] you'd still bet, but the reason would be thinner, and checking once wouldn't cost you much. Here it does.\n\nHow big is its own subject, and it gets a whole module.",
        }),
      ],
    },
    {
      id: "what-if",
      title: "What did that call tell you?",
      blocks: [
        {
          kind: "what-if",
          whatIf: {
            id: "one-call",
            title: "One bet, one call, one card different",
            start: {
              table: { spot: aceSeven, at: CALLED },
              question: {
                id: "a72",
                think: "read",
                concepts: ["static", "slowplay"],
                kind: "choice",
                prompt: "The rec calls your $20. What about sevens, deuces and ace-seven?",
                options: [
                  wrong(
                    "gone",
                    tellsYou.gone,
                    "On a wet board, yes. Here nothing can catch them, so there was nothing to raise for.",
                  ),
                  best(
                    "still",
                    tellsYou.still,
                    "Set of sevens, set of deuces, ace-seven: all happy to call and let you bet again.",
                  ),
                  wrong(
                    "none",
                    tellsYou.none,
                    "They call before the flop with every small pair and most suited aces. They have them.",
                  ),
                ],
                explain:
                  "A still board. The big hands had no reason to say anything, so the call told you little about them. You've even seen this one sit on a set under an ace. Plenty of people would raise anyway, and until you've watched somebody do it one way or the other, you can't cross those hands off.",
              },
            },
            twists: [
              {
                id: "three-for-ace",
                changes: "board",
                from: "start",
                say: "The ace becomes a three: [3s 7h 2c]. Same bet, same call.",
                table: { spot: threeSeven, at: CALLED },
                question: {
                  id: "372",
                  think: "read",
                  concepts: ["dynamic"],
                  kind: "choice",
                  prompt: "And now? What about sevens, threes and deuces?",
                  options: [
                    best(
                      "gone",
                      tellsYou.gone,
                      "You've seen this one raise a set on a low board. Most turns bring a bigger card, and that shuts down the eights and sixes who'd have paid.",
                    ),
                    wrong(
                      "still",
                      tellsYou.still,
                      "Some of the time, sure. But this is a board that makes people nervous, and nervous people raise.",
                    ),
                    wrong(
                      "none",
                      tellsYou.none,
                      "Small pairs are exactly what a big blind calls with.",
                    ),
                  ],
                  explain:
                    "It's nearly as dry as the last one. But a big card on the turn quietens every pair that was going to pay, so people with a set here feel they should get on with it.\n\nThat's a feeling and not a law. An overcard hardly ever *beats* a set, and now and then it gives somebody a hand to pay you with. So lean this way with a stranger, and lean on it properly with someone you've seen do it.",
                },
                shift:
                  "Draws: hardly any on either board. What moved is the hurry, and it took the top off their {range}.",
              },
              {
                id: "trapper",
                changes: "player",
                from: "last",
                say: "Same board. But you've watched this one call a set twice on low boards tonight and spring it on the river.",
                table: { spot: threeSevenTrapper, at: CALLED },
                question: {
                  id: "372-trapper",
                  think: "read",
                  concepts: ["slowplay", "read"],
                  kind: "choice",
                  prompt: "They call your $20. Those sets?",
                  options: [
                    wrong(
                      "gone",
                      tellsYou.gone,
                      "Most people would have. This one showed you they don't, twice.",
                    ),
                    best(
                      "still",
                      tellsYou.still,
                      "The board says hurry and this person doesn't listen to boards.",
                    ),
                    wrong(
                      "none",
                      tellsYou.none,
                      "You've seen them turn sets over. They have them.",
                    ),
                  ],
                  explain:
                    "The board is a guess about ordinary people. What you've watched this person do beats it.",
                },
                shift:
                  "Not a card changed. The board's advice was fine, and it was about somebody else.",
              },
              {
                id: "bigger-bet",
                changes: "size",
                from: "start",
                say: "Back to the ace, and back to the first rec. This time you bet $60 and they call.",
                table: { spot: aceSevenBig, at: CALLED },
                question: {
                  id: "a72-big",
                  think: "read",
                  concepts: ["static"],
                  kind: "choice",
                  prompt:
                    "Does calling the big one change your mind about sevens, deuces and ace-seven?",
                  options: [
                    wrong(
                      "gone",
                      "Yes, those would have raised a bet that big",
                      "Why? You're betting their hand for them. A bigger bet makes waiting more fun.",
                    ),
                    best(
                      "still",
                      "No, they're all still in there",
                      "The bottom fell off their range: small pairs and curious sevens. The top didn't move.",
                    ),
                    wrong(
                      "weak",
                      "Yes, it means one pair at most",
                      "It means an ace, usually. The hands that beat an ace call too.",
                    ),
                  ],
                  explain:
                    "Your size cleans out the weak end. What the strong end does is decided by the board, and the board is still asleep.",
                },
                shift:
                  "The bottom of their range got tighter. The answer about their big hands stayed exactly where it was.",
              },
            ],
            lesson:
              "The same call meant three different things. Before you cross off the big hands, ask what they'd have been afraid of.",
          },
        },
        atTheTable(
          "At the table",
          "Flop comes down. Two quick ones, in this order: “Who's got a draw?” Then: “If I had a set, would I be sweating?”",
        ),
      ],
    },
  ],
  takeaways: [
    "Wet: who has a reason to stay. Moving: who has a reason to hurry.",
    "Look at the top card. The lower it is, the more the deck can change.",
    "On a still board a call hides big hands. On a moving one it mostly rules them out.",
    "Still or moving is about one hand at a time. The best flush isn't scared of anything.",
  ],
  drills: [
    {
      id: "four-piles",
      tags: { level: 2, street: "flop" },
      questions: [
        {
          id: "sort-flops",
          think: "read",
          concepts: ["wet", "dry", "static", "dynamic"],
          kind: "sort",
          prompt: "Two questions per flop: are there draws, and does the next card change much?",
          buckets: [
            { id: "dry-still", label: "Dry, still" },
            { id: "dry-moving", label: "Dry, moving" },
            { id: "wet-moving", label: "Wet, moving" },
            { id: "wet-still", label: "Looks wet, mostly still" },
          ],
          items: [
            { id: "k72", label: "[Kd 7s 2c]", in: "dry-still" },
            { id: "a83", label: "[Ac 8d 3s]", in: "dry-still" },
            {
              id: "842",
              label: "[8d 4s 2h]",
              in: "dry-moving",
              why: "Five ranks above the eight, and nobody has a flush draw.",
            },
            { id: "832", label: "[8c 3d 2s]", in: "dry-moving" },
            { id: "t98", label: "[Th 9h 8c]", in: "wet-moving" },
            { id: "jt7", label: "[Jd Ts 7d]", in: "wet-moving" },
            {
              id: "ak4",
              label: "[Ad Kd 4c]",
              in: "wet-still",
              why: "A flush draw, a few gutshots, and nothing that can come over the top.",
            },
            { id: "aq2", label: "[Ah Qh 2s]", in: "wet-still" },
          ],
          explain:
            "Take a button raiser's hand and a big blind's hand, any two, and deal the turn. On the still flops the lead changes hands about 1 time in 12 to 16. On the moving ones it's 1 in 7 to 9. The two-heart ace boards belong with the quiet ones, whatever they look like.",
        },
      ],
    },
    drill("count-the-loud-ones", { spot: kingsWet, at: FLOP }, tags(1, "flop", "in", "rec"), {
      id: "count",
      think: "predict",
      concepts: ["dynamic", "wet"],
      kind: "number",
      prompt: "How many turns bring a third heart or pair the board?",
      hint: "None of your cards is a heart.",
      answer: 19,
      within: 2,
      unit: "",
      explain:
        "Eleven hearts, three tens, three nines, and the two fours that aren't hearts: 19 of the 47. That's before you count jacks, queens, eights and sevens that finish somebody's straight. The kings are winning and they'd like to be paid soon.",
    }),
    drill("jacks-on-nine-high", { spot: jacksLow, at: FLOP }, tags(1, "flop", "in", "rec"), {
      id: "over-jacks",
      think: "predict",
      concepts: ["overcard", "dynamic"],
      kind: "number",
      prompt: "How many of the 47 cards you can't see are higher than your jacks?",
      answer: 12,
      within: 1,
      unit: "",
      explain:
        "Queens, kings and aces: 12, about a quarter of the deck. With eights on this board it would be 24. Same flop, same word for it, and it's twice as jumpy for the eights.",
    }),
    drill(
      "who-is-sweating",
      undefined,
      { level: 1, street: "flop" },
      {
        id: "sweat",
        think: "predict",
        concepts: ["dynamic"],
        kind: "choice",
        prompt:
          "Four people each flopped two pair with ten-nine. Whose hand is in the biggest hurry?",
        options: [
          best(
            "t98",
            "The one on [Th 9h 8c]",
            "Hearts, sevens, jacks, sixes and queens. Two pair is winning a race it may not finish.",
          ),
          wrong(
            "t92",
            "The one on [Ts 9d 2c]",
            "Some straight draws, no flush draw. There's hurry here, only less of it.",
          ),
          wrong(
            "at9",
            "The one on [As Td 9c]",
            "The high card is already out, so nothing lands on top. King-queen and queen-jack still need help.",
          ),
          wrong(
            "same",
            "All the same",
            "They're the same strength today. It's tomorrow that differs.",
          ),
        ],
        explain:
          "On ten-nine-eight with two hearts, more than half of a loose caller's hands have a draw to a straight or a flush, and a few are straights already. If two pair is ever going to raise, it's there.",
      },
    ),
    drill(
      "words-disagree",
      undefined,
      { level: 2, street: "flop" },
      {
        id: "disagree",
        think: "read",
        concepts: ["wet", "dry", "static", "dynamic"],
        kind: "pick",
        prompt:
          "On which of these flops would “wet or dry” give you the wrong idea about how much changes?",
        options: [
          yes("732", "[7c 3d 2h]", "Dry, and more than half the deck is higher than the seven."),
          yes("ak5", "[Ac Kd 5d]", "Two diamonds, and no card can top the ace."),
          no("k83", "[Ks 8d 3c]", "Dry and still. The word works."),
          no("876", "[8h 7h 6c]", "Wet and moving. The word works, loudly."),
          yes("843", "[8s 4h 3d]", "No flush draw, five ranks above the eight."),
        ],
        explain:
          "The words come apart in two places. Low cards and three suits: dry, but everything lands on top. Ace-king with two of a suit: wet to look at, but only the flush does any damage.",
      },
    ),
    drill(
      "raised-on-a-quiet-board",
      { spot: raisedQuiet },
      tags(3, "flop", "in", "rec"),
      {
        id: "why-now",
        think: "read",
        concepts: ["static", "check-raise"],
        kind: "choice",
        prompt: "Your $12 gets raised to $45. What's odd about it?",
        options: [
          best(
            "no-hurry",
            "A big hand had no need to hurry here",
            "Nothing can catch a set on this flop. So it's either someone who raises all their good hands, or a pair that's nervous.",
          ),
          wrong(
            "nothing",
            "Nothing: sets and two pair raise flops",
            "On boards that move, yes. Here, waiting costs them nothing, and plenty of people wait.",
          ),
          wrong(
            "draw",
            "It has to be a draw",
            "Which one? Three suits and king-seven-deuce. There isn't a draw on the board.",
          ),
        ],
        explain:
          "An odd raise isn't a weak raise. Recs do raise sets on dry boards sometimes, and kings they're proud of. What the board tells you is that this raise is a choice and not a panic, so look at the person: do they raise everything good, or only when they're worried?",
      },
      {
        id: "answer-it",
        think: "choose",
        concepts: ["static", "pot-odds"],
        kind: "act",
        prompt: "$78 in the middle, $33 to call, and you're last to act for the rest of the hand.",
        options: [
          move(
            "fold",
            "fold",
            "best",
            "Most recs raise a flop with two pair or better, and against that you're drawing very thin on a board that won't help you.",
          ),
          move(
            "call",
            "call",
            "fine",
            "You need 30%. It's right if you've seen this person raise a good king. Have you?",
          ),
          move(
            "raise",
            "raise",
            "wrong",
            "Worse kings fold, sets don't. You'd be turning a decent hand into a very expensive question.",
            1,
          ),
        ],
        explain:
          "A still board cuts both ways. Nothing catches them, and nothing saves you either: against sets and two pair, king-jack gets there about 1 time in 8. Fold, lose $12, and watch what they show down next time.",
      },
    ),
    drill("quiet-caller-on-hearts", { spot: threeHeartsKing }, tags(2, "turn", "in", "rec"), {
      id: "nobody-raised",
      think: "read",
      concepts: ["monotone", "static"],
      kind: "choice",
      prompt:
        "They called your flop bet and checked the [2d]. “They'd have raised a flush.” How good is that?",
      options: [
        fine(
          "small",
          "Hard to say: some people raise every flush they get",
          "True, and once you've watched them that beats any rule. For somebody you haven't watched, there's a better starting guess.",
        ),
        best(
          "ace-waits",
          "Small ones mostly raise. The ace-high flush is the one that calls",
          "[7h 6h] is scared of a fourth heart. Ace-high has nothing to be scared of, so it lets you bet.",
        ),
        wrong(
          "solid",
          "Solid: no raise, no flush",
          "It's right about most flushes and wrong about the one that costs you the most.",
        ),
        wrong(
          "useless",
          "Useless: they've got it, it's three hearts",
          "Two hearts is only 29 of the 457 combos they came in with. Most of the time they have a pair or one heart.",
        ),
      ],
      explain:
        "As a starting guess, hurry depends on the hand. A small flush is ahead and nervous, so it's likelier to raise. The best flush is ahead and comfortable, so it's likelier to wait. When a monotone board goes quiet, the range has lost its middle and kept its very top.",
    }),
    drill(
      "one-heart-more",
      undefined,
      { level: 2, street: "flop" },
      {
        id: "what-the-heart-adds",
        think: "predict",
        concepts: ["wet", "static"],
        kind: "choice",
        prompt:
          "[Ks 8d 3c] becomes [Ks 8d 3d]. You have king-queen, no diamond. What does the second diamond change most?",
        options: [
          best(
            "callers",
            "How many hands have a reason to call",
            "Every suited diamond hand they played now has a draw. That's customers.",
          ),
          wrong(
            "winning",
            "Who's winning most of the time on the turn",
            "The diamonds do something, and only when they hold two of them. The rest of the deck behaves as before.",
          ),
          wrong(
            "sets",
            "Whether sets exist",
            "A set of eights was there before the diamond showed up.",
          ),
          fine(
            "raises",
            "How quickly sets and two pair raise",
            "A bit, yes: people see two diamonds and speed up. It's a real effect, just smaller than the extra callers.",
          ),
        ],
        explain:
          "One suited card mostly makes a board wetter. One *lower top card* mostly makes it move. If you only remember one check for each: suits for who stays, top card for what changes.",
      },
    ),
    {
      id: "nines-to-the-river",
      tags: tags(2, "flop", "in", "rec"),
      questions: [],
      whatIf: {
        id: "nines",
        title: "A set, street by street",
        start: {
          table: { spot: setOfNines, at: FLOP },
          question: {
            id: "flop",
            think: "choose",
            concepts: ["dynamic", "slowplay"],
            kind: "act",
            prompt: "$1/$2, $21 in the middle. The rec checks.",
            options: [
              move(
                "check",
                "check",
                "wrong",
                "Who's going to bet for you? And spades, tens, queens, eights and sevens all make this harder.",
              ),
              move(
                "bet",
                "bet",
                "best",
                "Jacks, nines-with-a-kicker, straight draws and spades all call, and two pair raises.",
                0.58,
              ),
              move(
                "shove",
                "allin",
                "wrong",
                "$290 into $21. Everybody folds and you've won a small pot with a huge hand.",
              ),
            ],
            explain:
              "The best hand you'll hold tonight on a board that doesn't sit still. Get paid while everyone still likes what they've got.",
          },
        },
        twists: [
          {
            id: "quiet-turn",
            changes: "action",
            next: true,
            from: "start",
            say: "You bet $12, they call, and the turn is the [4d]. They check.",
            table: { spot: setOfNines, at: TURN },
            question: {
              id: "turn",
              think: "choose",
              concepts: ["dynamic", "wet"],
              kind: "act",
              prompt: "Nothing got there. $45 in the middle.",
              options: [
                move(
                  "check",
                  "check",
                  "wrong",
                  "The draws that called are still draws. Once they've missed, they stop paying.",
                ),
                move("small", "bet", "fine", "They call. They were calling more.", 0.33),
                move(
                  "big",
                  "bet",
                  "best",
                  "Pairs that didn't believe you, and draws with one card to come. Both pay.",
                  0.75,
                ),
              ],
              explain:
                "A card that changes nothing on a board that moves is your best moment. The river is another 46-card lottery, so charge for the ticket.",
            },
            shift:
              "The board didn't calm down, it just missed once. Your reason to bet is the same one, with less time left.",
          },
          {
            id: "bad-river",
            changes: "action",
            next: true,
            from: "last",
            say: "You bet $35, they call. The river is the [Ts], and they bet $90 into $115.",
            table: { spot: setOfNines },
            question: {
              id: "river",
              think: "choose",
              concepts: ["dynamic", "scare-card"],
              kind: "act",
              prompt:
                "Spades got there. So did king-queen, queen-eight and eight-seven. Your move.",
              options: [
                move(
                  "fold",
                  "fold",
                  "best",
                  "They called twice, then led out on the card that finishes everything. Your set is a memory.",
                ),
                move(
                  "call",
                  "call",
                  "wrong",
                  "You need 31%. Name the worse hands that lead $90 here from someone who's called twice. Jack-ten, maybe, on a brave night.",
                ),
                move("shove", "allin", "wrong", "The hands that call are flushes and straights."),
              ],
              explain:
                "You knew on the flop this card was in the deck. That's why the money went in earlier, and why it can stop now. It would take a player who fires at scary rivers for fun to make this a call.",
            },
            shift:
              "Your hand hasn't changed since the flop. The hands you were charging just arrived all together.",
          },
        ],
        lesson:
          "Bet while it's good, and let go when the deck does what this kind of deck does. The fold on the river is part of the same plan as the bet on the flop.",
      },
    },
    drill("nines-under-an-ace", { spot: setOfNinesDry }, tags(3, "flop", "in", "rec"), {
      id: "ace-high-set",
      think: "choose",
      concepts: ["static", "wet"],
      kind: "act",
      prompt: "Set of nines again. An ace on top this time, still two spades.",
      options: [
        move(
          "check",
          "check",
          "wrong",
          "It isn't dangerous, only pointless. Aces and spade draws are ready to call, and a rec won't usually bet for you.",
        ),
        move(
          "bet",
          "bet",
          "best",
          "Aces and spades call. Fewer cards can hurt you than on jack-high, so you're betting because they'll pay, not because you're worried.",
          0.6,
        ),
        move(
          "tiny",
          "bet",
          "fine",
          "It'll get called by the same aces that would have called $13.",
          0.25,
        ),
      ],
      explain:
        "Swapping the jack for an ace takes most of the straight draws away and stops anything landing on top. You could afford to wait. You bet anyway, because the people who'd pay are here now. A still board makes waiting safe. It doesn't make it profitable.",
    }),
  ],
};

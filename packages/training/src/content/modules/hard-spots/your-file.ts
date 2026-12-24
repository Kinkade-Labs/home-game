import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";
import {
  act,
  ask,
  best,
  choice,
  compare,
  drill,
  item,
  key,
  move,
  no,
  pick,
  say,
  sort,
  step,
  steps,
  sums,
  tags,
  text,
  trap,
  twist,
  whatIf,
  wrong,
  yes,
} from "./kit";

/** Queen-jack, top pair, the turn. Only what they've done against YOU changes. */
const queenJack: Spot = {
  id: "hard-spots.queen-jack-no-file",
  stack: 300,
  hero: "BTN",
  cards: "Qh Jh",
  villains: {
    BB: {
      type: "rec",
      notes: "You've played for years. Nothing odd has happened between you lately.",
    },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Qs 8d 3c", acts: "BB check, BTN bet 12, BB call" },
    turn: { card: "5h", acts: "BB check" },
  },
};
const withNote = (id: string, notes: string) =>
  vary(queenJack, { id: `hard-spots.${id}`, villains: { BB: { notes } } });
const starts = withNote(
  "queen-jack-they-start",
  "Three times tonight you checked a turn behind and they bet the river. You called twice: king-high, and a missed gutshot.",
);
const letsGo = withNote(
  "queen-jack-they-let-go",
  "Folded a better queen face up to your turn bet an hour ago. “You've always got it.”",
);
const phone = withNote(
  "queen-jack-on-the-phone",
  "You got caught bluffing twenty minutes ago. They were ordering food and looked up when it was over.",
);
const tenNine = vary(letsGo, { id: "hard-spots.ten-nine-they-let-go", cards: "Th 9h" });
const startsRiver = vary(starts, {
  id: "hard-spots.queen-jack-river-stab",
  line: {
    turn: { card: "5h", acts: "BB check, BTN check" },
    river: { card: "2d", acts: "BB bet 30" },
  },
});

const caught: Spot = {
  id: "hard-spots.ace-ten-after-caught",
  stack: 300,
  hero: "CO",
  cards: "As Td",
  villains: {
    BB: {
      type: "rec",
      notes:
        "Called your river shove with third pair at ten o'clock and was right. Has called you twice since, with less.",
    },
  },
  line: {
    pre: "CO raise 10, BB call",
    flop: { cards: "Th 6s 2c", acts: "BB check, CO bet 12, BB call" },
    turn: { card: "7d", acts: "BB check, CO bet 30, BB call" },
    river: { card: "Jc", acts: "BB check" },
  },
};
const caughtMiss = vary(caught, { id: "hard-spots.nine-eight-after-caught", cards: "Ks Qs" });
const quiet: Spot = {
  id: "hard-spots.six-five-after-folding",
  stack: 250,
  hero: "CO",
  cards: "6c 5c",
  villains: {
    BB: {
      type: "reg",
      notes:
        "Watches everything. Folded two hands to you tonight that they'd have called an hour earlier.",
    },
  },
  line: {
    pre: "CO raise 10, BB call",
    flop: { cards: "Ah 9s 4d", acts: "BB check, CO bet 10, BB call" },
    turn: { card: "Kd", acts: "BB check" },
  },
};
const keepsGoing: Spot = {
  id: "hard-spots.nines-they-carry-on",
  stack: 300,
  hero: "BTN",
  cards: "9c 9d",
  villains: {
    CO: {
      type: "reg",
      notes:
        "Thinks you fold too much. Bet the flop and turn at you three times tonight. You called one down, and they gave up on the river with ace-high.",
    },
  },
  line: {
    pre: "CO raise 10, BTN call",
    flop: { cards: "Js 6d 4h", acts: "CO bet 13, BTN call" },
    turn: { card: "3s", acts: "CO bet 35, BTN call" },
    river: { card: "Kd", acts: "CO bet 90" },
  },
};

export const yourFile: Lesson = {
  id: "hard-spots.your-file",
  title: "What do they think you do?",
  asks: "These people have known me for years. How much of tonight is about me?",
  summary: "Your image is three separate questions, and each one changes a different play.",
  teaches: ["table-image", "counter-adjust"],
  steps: [
    step(
      "nothing-odd",
      "A normal Friday",
      { spot: queenJack },
      text(
        "You've got [Qh Jh] on [Qs 8d 3c 5h] and an old friend who called the flop. $45 in the middle. They check. Ordinary night, ordinary hand.",
      ),
      ask(
        act(
          "normal-turn",
          { think: "choose", on: ["value-bet"] },
          "$45, and it's checked to you.",
          [
            move(
              "check",
              "check",
              "fine",
              "Queens with an average kicker often want two bets, and you can take the second on the river.",
            ),
            move("bet", "bet", "best", "Eights, pocket pairs and worse queens pay.", 0.66),
            move(
              "big",
              "bet",
              "wrong",
              "Only queens stay for this, and king-queen's one of them.",
              1.5,
            ),
          ],
          "No history, no fuss. Bet the good hand. We're going to deal you this same turn several more times, and the only thing we'll change is what's happened between the two of you.",
        ),
      ),
    ),
    step(
      "three-questions",
      "Three questions, not one word",
      undefined,
      text(
        "People talk about {table-image} as one thing. “I've got a tight image.” Fine. So what does that **do**?\n\nIt could do three different things to the person across from you, and any one of them can happen without the others.\n\n1. **Do they start bluffing when I look weak?**\n2. **Do they carry on once I've called?**\n3. **Do they let go of a real hand when I bet?**",
      ),
      compare(
        ["If it's yes", "Do more of", "Do less of"],
        [
          [
            "They start",
            "Checking a decent pair, then calling",
            "Betting it yourself out of habit",
          ],
          ["They carry on", "Calling twice, deciding early", "Raising, which stops them"],
          ["They let go", "Big bluffs", "Thin value bets"],
        ],
      ),
      ask(
        sort(
          "sort-evidence",
          { think: "read", on: ["table-image"] },
          "Which question does each of these answer?",
          { starts: "Do they start?", carries: "Do they carry on?", lets: "Do they let go?" },
          [
            item(
              "river-stabs",
              "You check a turn, and they bet the river with king-high",
              "starts",
            ),
            item("fold-face-up", "They fold top pair face up to your bet", "lets"),
            item(
              "three-streets",
              "You call twice, and they fire a third time with nothing",
              "carries",
            ),
            item(
              "quit",
              "You call once, and they never bet again",
              "carries",
              undefined,
              "That's a “no”, and a “no” is just as useful.",
            ),
            item(
              "call-light",
              "They call your river bet with bottom pair",
              "lets",
              undefined,
              "Also a “no”.",
            ),
          ],
          "Notice that none of these is “they think I'm tight”. You don't know what they think. You know what they did, and to whom.",
        ),
      ),
    ),
    step(
      "they-start",
      "They start",
      { spot: starts },
      text(
        "Same queen-jack. Three times tonight you've checked a turn and this person has bet the river. You called two of them and saw king-high and a missed {gutshot}.\n\nNow go through who's in there on [Qs 8d 3c 5h].",
      ),
      sums(
        "Per street, at $30 a time",
        ["Big cards with no pair, who fold to a bet", "12 + 16 + 12 + 16 + 10", 66],
        ["If two in three of those bet the river, they pay you", "66 * 2 / 3 * 30", 1320, "$"],
        ["Pairs you beat that would call a turn bet", "12 + 17 + 27", 56],
        ["If three in four of them do", "56 * 0.75 * 30", 1260, "$"],
      ),
      text(
        "That's the total over the whole range, so it's the comparison that counts. They're level, and after a check some of the pairs still pay you on the river as well. So the check, which usually costs you a street, costs nothing tonight.",
      ),
      ask(
        act(
          "starts-turn",
          { think: "choose", on: ["inducing", "table-image"] },
          "$45, checked to you, and you know what they do next.",
          [
            move("check", "check", "best", "Let the king-highs have their go. Then call."),
            move(
              "bet",
              "bet",
              "fine",
              "Still makes money. It folds the hands that have been paying you all night.",
              0.66,
            ),
          ],
          "It's a small edge and it needs the follow-up. If you check here and then fold to the river bet, you've done the hard part and thrown away the money.",
        ),
      ),
    ),
    step(
      "they-let-go",
      "They let go",
      { spot: letsGo },
      text(
        "Different file, same cards. An hour ago this person folded a **better queen** to your turn bet, face up, and said you've always got it.\n\nMost of us would grin and keep betting. But look at what your bet does now with queen-jack. If good queens leave, what's staying?",
      ),
      ask(
        act(
          "lets-go-value",
          { think: "choose", on: ["thin-value", "table-image"] },
          "$45, queen-jack, and they respect you a lot.",
          [
            move(
              "check",
              "check",
              "best",
              "Get to the river. Worse hands won't pay your bet, and better ones never needed to.",
            ),
            move("small", "bet", "fine", "A price an eight might still pay, even to you.", 0.33),
            move(
              "bet",
              "bet",
              "wrong",
              "If king-queen's folding, eights went long ago. You're betting to win $45 you were winning.",
              0.75,
            ),
          ],
          "Being respected is expensive when you've got a medium hand. Nobody worse is calling.",
        ),
      ),
      text(
        "Now swap your cards for [Th 9h]. Same person, same bet, and everything that leaves was beating you. The respect that ruins your value bet pays for your bluff, so spend it on the hands that need it.",
      ),
    ),
    step(
      "one-level",
      "Stop at one level",
      undefined,
      text(
        "Then somebody says “but they **know** I've noticed, so now they'll…” and an hour later two friends have lost $200 each to a third one who was eating pretzels.\n\nGo one step: what have they done, against me, and what does that change? Stop there. Take a second step only when you've seen them change back.\n\nAnd most people aren't thinking about you at all. If they didn't see the hand, it didn't happen. If they saw it and played the next three exactly as before, it didn't matter.",
      ),
      trap(
        "Deciding what they think",
        "“I look like someone who never bluffs” is a guess about somebody else's head. It's often wrong in a flattering way. Write down what they did when you bet and when you checked, and leave their head alone.",
      ),
      text(
        "Strong players honestly disagree about how much this is worth. Some say image is nearly nothing in a loose game, because nobody's looking. Others make a good part of their living from it. Here's what would settle it for your table: pick one person, and for two weeks write down what they do each time you check a turn. If it's no different from what they do to everybody else, you haven't got an image. You've just got a rec.",
      ),
      key(
        "Against me, or against everyone?",
        "If they bluff every weak-looking person, it's a tendency and you know what to do. It's only your image if they do it to **you** more.",
      ),
    ),
    steps(
      whatIf(
        "file-run",
        "Queen-jack, and whatever's between you",
        {
          table: { spot: queenJack },
          question: act(
            "start",
            { think: "choose", on: ["value-bet"] },
            "Nothing odd has happened lately. $45, checked to you.",
            [
              move("check", "check", "fine", "It keeps the pot small and gives up some money."),
              move("bet", "bet", "best", "The ordinary answer.", 0.66),
            ],
            "Worse pairs pay.",
          ),
        },
        [
          twist(
            "phone",
            "player",
            "You got caught in a big bluff twenty minutes ago. They were ordering food at the time.",
            { spot: phone },
            act(
              "run-phone",
              { think: "choose", on: ["table-image"] },
              "$45, checked to you.",
              [
                move("check", "check", "fine", "Same as before."),
                move("bet", "bet", "best", "Same as before.", 0.66),
                move("big", "bet", "wrong", "You're cashing in on a bluff they never saw.", 1.5),
              ],
              "You remember it vividly. They remember the dumplings.",
            ),
            "Everything felt different to you and nothing is different about them. So nothing moves.",
          ),
          twist(
            "starts",
            "player",
            "Three times tonight you've checked a turn and they've bet the river, with king-high and a missed gutshot when you looked.",
            { spot: starts },
            act(
              "run-starts",
              { think: "choose", on: ["inducing"] },
              "$45, checked to you.",
              [
                move("check", "check", "best", "They'll do the next bit."),
                move("bet", "bet", "fine", "Fine, and it stops them doing it.", 0.66),
              ],
              "Question one is a yes.",
            ),
            "Your hand's the same and so is theirs. The money's in a different list now: the hands that bet, not the ones that call.",
          ),
          twist(
            "lets-go",
            "player",
            "Different file. An hour ago they folded a better queen to your turn bet, face up.",
            { spot: letsGo },
            act(
              "run-lets-go",
              { think: "choose", on: ["thin-value", "table-image"] },
              "$45, checked to you, still queen-jack.",
              [
                move("check", "check", "best", "The hands you'd be charging don't pay you."),
                move("small", "bet", "fine", "Something an eight can still say yes to.", 0.33),
                move(
                  "bet",
                  "bet",
                  "wrong",
                  "It folds everything you beat and one or two hands you don't.",
                  0.75,
                ),
              ],
              "Question three is a yes, and that's bad news for a medium hand.",
            ),
            "Two files, one after the other, and both said check. The first was to let them bluff. This one's because nobody worse will call.",
          ),
          twist(
            "ten-nine",
            "cards",
            "Same person, who folds queens to you. Now you've got [Th 9h].",
            { spot: tenNine },
            act(
              "run-ten-nine",
              { think: "choose", on: ["bluff", "table-image"] },
              "$45, checked to you.",
              [
                move(
                  "check",
                  "check",
                  "fine",
                  "You've got a gutshot and a free card. It wastes the best thing you own, which is their opinion of you.",
                ),
                move("small", "bet", "wrong", "An eight will look at this one.", 0.25),
                move("bet", "bet", "best", "They fold real hands to you. Let them fold one.", 0.75),
              ],
              "Bet the size they folded to last time.",
            ),
            "With queen-jack this file told you to slow down. With ten-nine it tells you to speed up. Respect is worth nothing to a medium hand and a lot to an empty one.",
            { from: "last" },
          ),
        ],
        "Three questions: do they start, do they carry on, do they let go? Answer the one you've got evidence for, and leave the other two alone.",
      ),
    ),
  ],
  takeaways: [
    "Image is three questions: do they start, carry on, let go? Each needs its own evidence.",
    "If they fold too much to you, bluff more and bet medium hands less.",
    "If they attack your checks, check decent hands and call. Both halves.",
    "One level, then stop. Most people weren't watching.",
  ],
  drills: [
    drill(
      "after-caught-value",
      { spot: caught },
      tags(2, "river", "in", "rec"),
      act(
        "ace-ten-river",
        { think: "choose", on: ["thin-value", "table-image"] },
        "They picked off your shove with third pair tonight and have called you light twice since. $105 in the middle, and the [Jc] puts one card over your tens.",
        [
          move("check", "check", "wrong", "On a normal night, maybe. Tonight sixes are calling."),
          move(
            "bet",
            "bet",
            "best",
            "Worse tens, sevens and sixes all want another look at your cards.",
            0.5,
          ),
          move(
            "huge",
            "bet",
            "fine",
            "They might. Third pair for $160 is asking a lot, even of a grudge.",
            1.5,
          ),
        ],
        "Question three is a loud “no, they don't let go”. So thin bets turn into good bets.",
      ),
    ),
    drill(
      "after-caught-bluff",
      { spot: caughtMiss },
      tags(1, "river", "in", "rec"),
      act(
        "king-queen-miss",
        { think: "choose", on: ["bluff", "table-image"] },
        "Same person, same board, but you've got [Ks Qs] and missed. $105.",
        [
          move(
            "check",
            "check",
            "best",
            "They've called you three times running. That's the answer.",
          ),
          move(
            "bet",
            "bet",
            "wrong",
            "“They won't believe I'd do it again.” They'll believe it completely, and call.",
            0.66,
          ),
        ],
        "The bluff at ten o'clock cost you a pot. It'll go on paying you back, as long as you stop.",
      ),
    ),
    drill(
      "respected-barrel",
      { spot: quiet },
      tags(2, "turn", "in", "reg"),
      act(
        "six-five-turn",
        { think: "choose", on: ["barrel", "table-image"] },
        "You haven't shown a bluff all night and this reg has started folding to you. The [Kd] turns. $41, they check, and you've got six-high.",
        [
          move(
            "check",
            "check",
            "fine",
            "Nothing lost. You'll be waiting a while for a better chance, though.",
          ),
          move("small", "bet", "wrong", "Nines will pay this.", 0.33),
          move(
            "bet",
            "bet",
            "best",
            "Two overcards to a nine, and somebody who's paying attention to how tight you've been.",
            0.8,
          ),
        ],
        "It works because they watch. The same bet at someone who isn't looking is just six-high and $35.",
      ),
    ),
    drill(
      "carry-on",
      { spot: keepsGoing },
      tags(3, "river", "in", "reg"),
      act(
        "nines-turn",
        { think: "choose", on: ["bluff-catcher", "table-image"], at: { street: "turn", acts: 1 } },
        "Nines on [Js 6d 4h 3s]. They bet $35 into $49, and they've been doing this to you all night.",
        [
          move("fold", "fold", "wrong", "This is the fold they're betting on."),
          move("call", "call", "best", "They bet twice at you with ace-high. You've seen it."),
          move("raise", "raise", "wrong", "It lets ace-high off, and jacks aren't leaving.", 0.8),
        ],
        "Question one is a yes, three times over.",
      ),
      act(
        "nines-river",
        { think: "choose", on: ["bluff-catcher", "table-image"] },
        "You called. The [Kd] comes and they bet $90 into $119.",
        [
          move(
            "fold",
            "fold",
            "best",
            "The one time you called twice, they quit. This time they didn't.",
          ),
          move(
            "call",
            "call",
            "wrong",
            "“They bluff me” was true on two streets. This is the one you've seen them stop on.",
          ),
        ],
        "Two questions, two answers. They start, and they don't carry on. If you'd written “bluffs me a lot” you'd be calling this.",
      ),
    ),
    drill(
      "river-stab",
      { spot: startsRiver },
      tags(1, "river", "in", "rec"),
      act(
        "stab-river",
        { think: "choose", on: ["bluff-catcher", "table-image"] },
        "You checked the turn on purpose. The [2d] comes and they bet $30, as they have three times tonight. $75 in the middle.",
        [
          move("fold", "fold", "wrong", "This is what you checked for."),
          move("call", "call", "best", "Call, and leave it there."),
          move("raise", "raise", "wrong", "King-high folds and king-queen doesn't.", 0.7),
        ],
        "The check and the call are one play. Don't do half of it.",
      ),
    ),
    drill(
      "whose-tendency",
      undefined,
      { level: 2 },
      pick(
        "about-you",
        { think: "read", on: ["table-image", "read"] },
        "Which of these is about **you**, and not just how they play?",
        [
          yes("folds-only-you", "They call everybody's river bet except yours"),
          yes("stabs-you", "They bet when you check, and check when others do"),
          no(
            "calls-all",
            "They call every river, whoever bets it",
            "That's a station. You could be a lamp.",
          ),
          no(
            "loud",
            "They told you you're the best player here",
            "That's a compliment. What did they do in the next pot?",
          ),
          yes("raises-you", "They re-raise your opens and nobody else's"),
        ],
        "It needs a comparison. If they do it to everyone it goes in their file, not in yours.",
      ),
    ),
    drill(
      "own-file",
      undefined,
      { level: 2 },
      say(
        "write-it",
        { think: "read", on: ["table-image"] },
        "Pick one person from your real game. What have you **shown** in front of them lately, and what have they done differently since? If the answer's “nothing”, say so.",
        [
          "You named hands you showed, not how you feel you play.",
          "You named something they did, with a street.",
          "You said which question it answers: start, carry on, or let go.",
          "You'd be willing to say “no idea”.",
        ],
        "Sam saw me turn over a missed draw two Fridays ago. Since then he's called two of my rivers with one pair. So he doesn't let go. I've got nothing on whether he'd bluff me.",
        "Two of the three are usually blank. That's fine. A blank means you play the ordinary way there.",
      ),
    ),
    drill(
      "level-two",
      undefined,
      { level: 1 },
      choice(
        "how-many-levels",
        { think: "choose", on: ["counter-adjust"] },
        "You bluffed a friend off a hand and showed it. Next big pot, you've got a set and bet big on the river. They stare and say “not again.” What are you hoping they've concluded?",
        [
          best(
            "bluffing",
            "That you're bluffing again",
            "One step. They saw a bluff, so they call. You've got a set, so that's lovely.",
          ),
          wrong(
            "reverse",
            "That you'd never do it twice, so you have it",
            "Then you'd have to bet less, and now you're arguing with yourself.",
          ),
          wrong(
            "reverse-again",
            "That you know they'd think that, so it's a bluff",
            "You're three steps up a ladder nobody else is on.",
          ),
        ],
        "Bet the set. The simple version is right nearly all the time, and it's the only one you can check.",
      ),
    ),
    drill(
      "respect-tax",
      { spot: letsGo },
      tags(2, "turn", "in", "rec"),
      choice(
        "what-changes",
        { think: "goal", on: ["thin-value", "table-image"] },
        "This person folds good queens to your bets. For which hand does that make betting **better** here?",
        [
          best("ten-nine", "[Th 9h]", "Every pair they fold was beating you."),
          wrong(
            "queen-ten",
            "[Qd Td]",
            "Eights won't pay you, and that's who this hand was charging.",
          ),
          wrong(
            "set",
            "[8h 8c]",
            "A set wants the queens to stay. Bet smaller, or let them catch up.",
          ),
        ],
        "When somebody folds too much to you, your best hands and your middling hands both earn less. It's the empty ones that go up.",
      ),
    ),
  ],
};

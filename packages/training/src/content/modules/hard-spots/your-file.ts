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
  number,
  pick,
  say,
  sort,
  step,
  steps,
  tags,
  text,
  trap,
  twist,
  whatIf,
  whatIfDrill,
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
  "When you've checked a turn behind, they've bet the river four times out of six, $40, with king-high and a missed gutshot when you looked. When other people check behind, it's about one time in five.",
);
const letsGo = withNote(
  "queen-jack-they-let-go",
  "Folds one pair to your $35 turn bets, whichever pair it is. Twice it was king-queen, face up. “You've always got it.”",
);
const letsWeakGo = withNote(
  "queen-jack-they-let-weak-go",
  "Folds small pairs and weak queens to your $35 turn bets. Has had king-queen three times against you and called all three.",
);
const phone = withNote(
  "queen-jack-on-the-phone",
  "You got caught bluffing twenty minutes ago. They were ordering food and looked up when it was over.",
);
const tenNine = vary(letsWeakGo, { id: "hard-spots.ten-nine-they-let-go", cards: "Th 9h" });
const startsRiver = vary(starts, {
  id: "hard-spots.queen-jack-river-stab",
  line: {
    turn: { card: "5h", acts: "BB check, BTN check" },
    river: { card: "2d", acts: "BB bet 40" },
  },
});
const startsAce = vary(startsRiver, {
  id: "hard-spots.queen-jack-river-stab-ace",
  line: { river: { card: "As", acts: "BB bet 40" } },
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
  id: "hard-spots.eights-they-carry-on",
  stack: 300,
  hero: "BTN",
  cards: "8c 8d",
  villains: {
    CO: {
      type: "reg",
      notes:
        "Bets flops and turns at you with ace-high: seen three times tonight, and not once against anybody else. You called two of those turns, and both times they gave up on the river.",
    },
  },
  line: {
    pre: "CO raise 10, BTN call",
    flop: { cards: "Ts 5d 3h", acts: "CO bet 13, BTN call" },
    turn: { card: "2s", acts: "CO bet 35, BTN call" },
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
          [
            "They let go",
            "Bluffs with empty hands",
            "Betting medium hands, unless better ones fold",
          ],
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
        "Same queen-jack. When you check a turn behind, this person bets $40 on the river two times in three. When other people do it, it's one in five. That comparison is what makes it about **you**.\n\nWhat would they bluff with? Of the hands that called $12 on [Qs 8d 3c], 33 have no pair: ace-king, and the {gutshot|gutshots} like jack-ten, ten-nine and king-ten. The rest are 52 pairs you beat and 17 hands that beat you.",
      ),
      compare(
        ["Your plan", "Worth, from here"],
        [
          ["Bet $30 now, check the river", "$42"],
          ["Bet $30 now and $40 on the river", "$46"],
          ["Check, and they bluff like they do at others", "$41"],
          ["Check, and they bluff like they do at you", "$46"],
        ],
        "Every river run out. Three middling pairs in four pay the first bet, half of those pay a second, and you call the river if they stab.",
      ),
      text(
        "So what's your image worth here? Five dollars. It lifts the check from the worst plan to level with the best one. That's real, and it's a lot smaller than it feels at the table.",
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
              "As good, if you'll bet the river too. It's close enough that I wouldn't argue.",
              0.66,
            ),
          ],
          "The check needs the follow-up. If you check here and then fold a blank river to $40, you've done the hard part and thrown away the money.",
        ),
      ),
    ),
    step(
      "they-let-go",
      "They let go",
      { spot: letsGo },
      text(
        "Different file, same cards. This person folds any one pair to your turn bets, and twice it was **king-queen**, face up.\n\nMost people say: then queen-jack should check, since nobody worse will pay. Go through who folds, and compare each one with just checking it down.",
      ),
      ask(
        sort(
          "who-folds-what",
          { think: "predict", on: ["table-image", "combo"] },
          "You bet $35 into $45. What does each fold, or call, do for you?",
          { big: "Wins you a lot", little: "Wins you a little", costs: "Costs you" },
          [
            item(
              "kq",
              "King-queen folds",
              "big",
              "KQ",
              "You were winning that pot 7% of the time. Now you win all $45.",
            ),
            item(
              "weak",
              "Queen-ten and queen-nine fold",
              "little",
              "QT, Q9s",
              "You were winning already. They lose their few outs.",
            ),
            item(
              "pairs",
              "Eights and pocket pairs fold",
              "little",
              "A8s, K8s, 98s, 87s, T8s, JJ, TT, 99, 77, 66",
            ),
            item("sets", "Sets call", "costs", "88, 33, 55"),
          ],
          "Each king-queen that folds is worth $42 to you. There are eight of them. Nine sets at about $33 each is what you pay for it.",
        ),
      ),
      compare(
        ["Queen-jack, against…", "Check it down", "Bet $35"],
        [
          ["Folds every pair, king-queen too", "$32", "$35"],
          ["Folds everything except king-queen", "$32", "$26"],
        ],
        "69 hands with a pair or better.",
      ),
      text(
        "Look at the two rows. Both people “respect you a lot”. Against the first, your top pair is a small **bluff**, and it works because better hands leave. Against the second, better hands stay and you've bet yourself into a mess.",
      ),
      ask(
        act(
          "lets-go-value",
          { think: "choose", on: ["thin-value", "table-image"] },
          "$45, queen-jack, and this one has folded king-queen to you twice.",
          [
            move("check", "check", "fine", "Three dollars less. Nothing wrong with it."),
            move("bet", "bet", "best", "Queens you were losing to are leaving.", 0.75),
            move(
              "jam",
              "allin",
              "wrong",
              "The folds were already coming for $35. Now sets win $278.",
            ),
          ],
          "It's thin. What matters is the question: **do the hands that fold beat me?** With most medium hands the answer's no. Here, for eight combos, it's yes.",
        ),
      ),
      text(
        "Now swap your cards for [Th 9h]. Against either person every pair that leaves was beating you. The bet's worth $36 against the first and $24 against the second, and checking's worth $6. Respect is worth a few dollars to a medium hand and a lot more to an empty one.",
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
            "When you check a turn behind, they bet the river two times in three. Against other people it's one in five.",
            { spot: starts },
            act(
              "run-starts",
              { think: "choose", on: ["inducing"] },
              "$45, checked to you.",
              [
                move("check", "check", "best", "They'll do the next bit."),
                move("bet", "bet", "fine", "Level, if you plan to bet twice.", 0.66),
              ],
              "Question one is a yes, and there's a comparison to back it up.",
            ),
            "Your hand's the same and so is theirs. The money's in a different list now: the hands that bet, not the ones that call.",
          ),
          twist(
            "lets-go",
            "player",
            "Different file. They fold small pairs and weak queens to your turn bets. With king-queen they've called you three times out of three.",
            { spot: letsWeakGo },
            act(
              "run-lets-go",
              { think: "choose", on: ["thin-value", "table-image"] },
              "$45, checked to you, still queen-jack.",
              [
                move(
                  "check",
                  "check",
                  "best",
                  "Everything that would pay you folds, and what beats you doesn't.",
                ),
                move(
                  "bet",
                  "bet",
                  "wrong",
                  "Only king-queen and sets call. You're $6 worse off than checking.",
                  0.75,
                ),
              ],
              "They respect you. It's no use to you with this hand.",
            ),
            "Two files, one after the other, and both said check. The first was to let them bluff. This one's because nobody worse will call.",
          ),
          twist(
            "ten-nine",
            "cards",
            "Same person. Now you've got [Th 9h].",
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
                  "Worth $6: a gutshot and a free card. It's a waste of a good reputation.",
                ),
                move("bet", "bet", "best", "$24. Every pair they fold was beating you.", 0.75),
              ],
              "$35 is the size they've been folding to, so use that one. You don't know about $20.",
            ),
            "With queen-jack this file told you to stop. With ten-nine it tells you to go. The pairs that leave are the same pairs. Now they were ahead of you.",
            { from: "last" },
          ),
        ],
        "Three questions: do they start, do they carry on, do they let go? Answer the one you've got evidence for, and leave the other two alone.",
      ),
    ),
  ],
  takeaways: [
    "Image is three questions: do they start, carry on, let go? Each needs its own evidence.",
    "“They respect me” isn't enough. Which hands do they fold, and do those beat yours?",
    "If they attack your checks more than other people's, check decent hands and call the blanks.",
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
      sort(
        "eights-notes",
        { think: "read", on: ["table-image"], at: { street: "turn", acts: 1 } },
        "Eights on [Ts 5d 3h 2s]. They bet $35 into $49. Three questions about their bluffing. What does the note say to each?",
        { yes: "Yes, against you", no: "No" },
        [
          item("start", "Do they start a bluff on the flop?", "yes"),
          item("second", "Do they carry on to the turn after you call?", "yes"),
          item(
            "third",
            "Do they carry on to the river after you call twice?",
            "no",
            undefined,
            "Two chances, two checks.",
          ),
        ],
        "“Carry on” has two halves. They fire the second bet, and they've stopped before the third.",
      ),
      act(
        "eights-turn",
        { think: "choose", on: ["bluff-catcher", "table-image"], at: { street: "turn", acts: 1 } },
        "$35 to call, $84 in the middle.",
        [
          move("fold", "fold", "wrong", "This is the fold they're betting on."),
          move("call", "call", "best", "You need 29%, and the river's been free so far."),
          move("raise", "raise", "wrong", "It lets ace-high off, and tens aren't leaving.", 0.8),
        ],
        "They do this to you and nobody else. That's your image, and it's paying for the call.",
      ),
      act(
        "eights-river",
        { think: "choose", on: ["bluff-catcher", "table-image"] },
        "You called. The [Kd] comes and they bet $90 into $119.",
        [
          move(
            "fold",
            "fold",
            "best",
            "This is the bet they haven't made with nothing. And ace-king just got there.",
          ),
          move(
            "call",
            "call",
            "wrong",
            "“They bluff me” was true on two streets. This is the one you've seen them stop on.",
          ),
        ],
        "If you'd written “bluffs me a lot” you'd be calling this.",
      ),
    ),
    whatIfDrill(
      "river-stab",
      { level: 3, players: ["rec"], street: "river", position: "in", pot: "single" },
      whatIf(
        "stab-rivers",
        "You checked on purpose. They bet",
        {
          table: { spot: startsRiver },
          question: act(
            "stab-blank",
            { think: "choose", on: ["bluff-catcher", "table-image"] },
            "The [2d], and $40 into $45. 33 missed hands bet it two times in three. King-queen and sets, 17 combos, always do.",
            [
              move("fold", "fold", "wrong", "This is what you checked for."),
              move(
                "call",
                "call",
                "best",
                "22 misses against 17. You need 32% and you've got 56%.",
              ),
              move("raise", "raise", "wrong", "King-high folds and king-queen doesn't.", 0.7),
            ],
            "Call, and leave it there.",
          ),
        },
        [
          twist(
            "stab-ace",
            "board",
            "The river's the [As] instead. Same $40.",
            { spot: startsAce },
            act(
              "stab-ace-move",
              { think: "choose", on: ["bluff-catcher", "scare-card"] },
              "$40 to call, $85 in the middle.",
              [
                move(
                  "fold",
                  "fold",
                  "best",
                  "Ace-king was half their misses. Now it's 12 more hands that beat you.",
                ),
                move("call", "call", "wrong", "11 misses against 29 is 28%. You need 32%."),
              ],
              "17 gutshots are left, and two thirds of them bet: about 11. The plan was to call blanks, and this isn't one.",
            ),
            "They stab at you just as often. The free card you gave them turned one of the hands you wanted bluffing into a pair of aces.",
          ),
        ],
        "Checking to let them bluff includes a card. Look at it before you call.",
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
      number(
        "better-fold-worth",
        { think: "predict", on: ["ev", "table-image"] },
        "$45 in the middle. Against king-queen your queen-jack wins 7% of the time if you both check it down. You bet and they fold it. How much was that fold worth to you?",
        [42, 2, "$"],
        "Checked down, 7% of $45 is about $3. Now you've got all of it. Do the same sum for a pair of eights: you were winning 89%, about $40, so that fold's worth $5.",
      ),
    ),
  ],
};

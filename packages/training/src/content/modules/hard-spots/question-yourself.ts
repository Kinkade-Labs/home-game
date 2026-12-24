import type { Spot } from "../../../spot";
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
  wrong,
  yes,
} from "./kit";

/** The hand somebody tells you about in the kitchen. */
const story: Spot = {
  id: "hard-spots.ace-jack-kitchen-story",
  stack: 300,
  hero: "CO",
  cards: "Ah Jd",
  villains: {
    BTN: {
      type: "rec",
      notes: "Hasn't raised after the flop tonight. Showed one river bet: a straight.",
    },
    BB: { type: "station", notes: "In for the company." },
  },
  line: {
    pre: "CO raise 10, BTN call, SB fold, BB call",
    flop: { cards: "Js 7s 4d", acts: "BB check, CO bet 15, BTN call, BB call" },
    turn: { card: "9c", acts: "BB check, CO bet 45, BTN call, BB fold" },
    river: { card: "8h", acts: "CO check, BTN bet 90" },
  },
};
const AFTER_FLOP = { street: "flop", acts: 3 } as const;
const TURN = { street: "turn", acts: 1 } as const;

const wonIt: Spot = {
  id: "hard-spots.king-ten-won-it",
  stack: 250,
  hero: "BB",
  cards: "Kd Tc",
  villains: { HJ: { type: "nit", notes: "Third hand they've played in two hours." } },
  line: {
    pre: "HJ raise 12, BB call",
    flop: { cards: "Kh 9s 5c", acts: "BB check, HJ bet 15, BB call" },
    turn: { card: "3d", acts: "BB check, HJ bet 40, BB call" },
    river: { card: "Ts", acts: "BB check, HJ bet 90" },
  },
};

const HAND_PROMPT =
  "Use the hand you picked. Say it out loud or type it, then mark yourself. Don't fix anything yet.";

export const questionYourself: Lesson = {
  id: "hard-spots.question-yourself",
  title: "Question yourself properly",
  asks: "I want to go over a hand on my own. What do I ask, and in what order?",
  summary:
    "Six questions in a fixed order, tried on somebody else's hand and then on one of yours.",
  teaches: ["leak"],
  steps: [
    step(
      "the-story",
      "“So I've got ace-jack…”",
      { spot: story },
      text(
        "Kitchen, one in the morning. A friend tells you a hand.\n\n“I've got ace-jack, I flop top pair, I bet, I bet, and this guy hits his river card and gets me for ninety. I called. Unlucky, right?”\n\nThat's how we all tell it: my cards, my bad luck, the last bet. You've already learned to put the other person's cards back in the deck and look for the first weak step. This is **how** you look. There's an order, and the order matters, because every question sets up the next.",
      ),
      ask(
        choice(
          "first-question",
          { think: "read", on: ["leak"] },
          "He's stopped talking and he's looking at you. What do you ask first?",
          [
            best(
              "rebuild",
              "Who else was in, and how deep?",
              "He's left out a whole person. You can't judge any of it until the table's rebuilt.",
            ),
            wrong(
              "had",
              "What did the other guy have?",
              "Once you know, neither of you will be able to un-know it.",
            ),
            wrong(
              "why-call",
              "Why did you call the ninety?",
              "It's the bet he remembers. It may not be where it went wrong.",
            ),
          ],
          "He never mentioned the station in the big blind. And she matters a lot, because she was still to act when the button called the flop.",
        ),
      ),
    ),
    step(
      "six-questions",
      "The order",
      undefined,
      text(
        "1. **Rebuild it.** Seats, stacks, every caller, the pot on each street. Out loud, in order.\n2. **What did I know, and how?** Saw it, worked it out, or guessed it.\n3. **Where's the first choice somebody could argue with?** Stop there. Don't go to the river yet.\n4. **What did I expect to happen?** Name one hand and what it does at two prices.\n5. **What was the other road worth?** Price the play I didn't make, as fairly as mine.\n6. **Did my next move fit my last one?** If I checked so that they'd bet, what did I do when they bet?",
      ),
      text(
        "Then, and only then, what they had. Write one line about **them**, and leave your own mark alone.",
      ),
      key(
        "Cheapest street first",
        "The river costs the most and usually isn't the mistake. Start at the front, and stop at the first thing you couldn't defend to somebody who likes you.",
      ),
    ),
    step(
      "rebuild",
      "One and two: rebuild, and what did you know?",
      { spot: story, at: AFTER_FLOP },
      text(
        "Six-handed, $300 each. He opened [Ah Jd] to $10, the button and the big blind called. $31. On [Js 7s 4d] he bet $15 and the button called **with the station still behind him**. Then she called too.\n\n“What did you know about the button?” “He's a bit loose.” “Did you see that, or guess it?” Silence. “He hasn't raised after the flop all night. And he showed a straight earlier, when he bet a river.” That was in there all along. It just wasn't in the story.",
      ),
      ask(
        pick(
          "missing-facts",
          { think: "read", on: ["read"] },
          "Which of these will change how you judge this hand?",
          [
            yes(
              "called-first",
              "The button called with someone still behind him",
              "That call's a bit stronger than one that ends the action.",
            ),
            yes("river-straight", "The one river bet he's shown was a straight"),
            yes("behind", "He had $230 left on the river"),
            no(
              "earlier",
              "Our friend had lost with aces an hour before",
              "It might explain the call. It doesn't make it better or worse.",
            ),
            no(
              "face",
              "He looked really happy when he called the turn",
              "That's a memory with the ending painted over it.",
            ),
          ],
          "Three facts, and two of them weren't in the story. Most bad reviews are perfectly good thinking about a hand that didn't quite happen.",
        ),
      ),
    ),
    step(
      "first-argument",
      "Three and four: the first real choice",
      { spot: story, at: TURN },
      text(
        "The raise is fine. The flop bet's fine. So go to the turn: [9c], $76 in the middle, and he bet $45 into two people.\n\nNow ask him for a **prediction**. Not “I wanted value”. A hand, and what it does. “King-jack calls $45 and calls $70. Ten-nine calls $45 and probably calls $70. Ace-seven calls $25 and folds $45.” Good. That can be wrong, so it's worth something.",
      ),
      ask(
        sort(
          "real-predictions",
          { think: "predict", on: ["value-target"] },
          "Which of these could turn out to be wrong? Those are the useful ones.",
          { testable: "Could be wrong", mush: "Can't be wrong" },
          [
            item("kj", "“King-jack calls $45 and $70”", "testable"),
            item("a7", "“Ace-seven folds to $45”", "testable"),
            item(
              "info",
              "“I bet to see where I was”",
              "mush",
              undefined,
              "Whatever they do, you'll say it worked.",
            ),
            item(
              "value",
              "“I had top pair so I bet for value”",
              "mush",
              undefined,
              "Whose value? Name them.",
            ),
            item(
              "t8",
              "“Ten-eight just got there and doesn't raise”",
              "testable",
              undefined,
              "And look at that. The nine made a straight.",
            ),
          ],
          "A prediction you can lose is the only kind that teaches you anything. The turn bet passes, by the way: jacks, sevens and draws all call it. You had to check. That's what a review is.",
        ),
      ),
    ),
    step(
      "river-questions",
      "Five and six: the other road, and does it fit?",
      { spot: story },
      text(
        "River [8h]. Any ten is a straight now. He checked, the button bet $90, he called.\n\n“Why did you check?” “Because I hated the card.” “And then you called $90?” That's question six, and it's the one that hurts. The check said **I don't like this**. The call said **I don't believe you**. He could have a reason for each. He can't have the same reason for both.",
      ),
      compare(
        ["What bets $90 here", "Combos"],
        [
          ["Tens: a straight", "32"],
          ["Sets, two pair", "21"],
          ["Missed spades, if he bets them all", "10"],
        ],
        "With our friend's cards and the board out of the deck.",
      ),
      ask(
        act(
          "river-verdict",
          { think: "choose", on: ["bluff-catcher"] },
          "$90 to call, $256 in the middle. You're him.",
          [
            move(
              "fold",
              "fold",
              "best",
              "You need 26%. Even if he bets every missed spade, you've got 16%.",
            ),
            move(
              "call",
              "call",
              "wrong",
              "It needs a bluff, from a man who's shown one river bet and had a straight.",
            ),
            move("jam", "allin", "wrong", "A ten isn't folding."),
          ],
          "So the finding is: good flop, good turn, good check, and then a call that didn't go with the check. One thing to fix. It wasn't bad luck and it wasn't a bad night either.",
        ),
      ),
      trap(
        "Finding five things wrong",
        "If the review ends with “I played it terribly”, you've stopped reviewing. Find the first thing you can't defend, fix that, and leave the rest alone until next time.",
      ),
    ),
    step(
      "your-turn-1",
      "Your hand",
      undefined,
      text(
        "Now pick one of yours. A real one, from the last few weeks, that still bothers you. If you can't think of one, take a pot you won.\n\nFirst three questions. Go slowly on the first.",
      ),
      ask(
        say(
          "own-rebuild",
          { think: "read", on: ["leak"] },
          `**Rebuild it.** Seats, stacks, who called and who was still behind them, the pot on every street. ${HAND_PROMPT}`,
          [
            "You said the stacks, theirs as well as yours.",
            "You included the people who folded later.",
            "You know the pot on each street, roughly.",
            "You didn't say what they turned out to have.",
          ],
          "Six of us, $250 each. I opened the cutoff to $10, Dana called on the button, Lou in the big blind. $31. Flop queen-nine-four, two hearts. Lou checked, I bet $20, Dana called with Lou still to go, Lou folded. $71.",
          "If you couldn't fill in a stack or a pot, that's already a finding. You can't have been using a number you don't remember.",
        ),
      ),
      ask(
        say(
          "own-knowledge",
          { think: "read", on: ["read"] },
          "**What did you know about them, and how?** One line, and say which it was: saw it, worked it out, or guessed.",
          [
            "You named something they did, not a type.",
            "You said how you know it.",
            "You left out anything you learned at the showdown.",
          ],
          "Dana called a river with second pair in September. Saw it. I also thought she was fed up that night, which was a guess.",
          "Guesses are allowed. They just can't be holding up a $90 call on their own.",
        ),
      ),
    ),
    step(
      "your-turn-2",
      "The first arguable choice",
      undefined,
      ask(
        say(
          "own-first-choice",
          { think: "goal", on: ["leak"] },
          "**Walk forward from the deal and stop at the first decision a good player might argue with.** What was it, and what did you expect to happen? Name one of their hands and what it does at two prices.",
          [
            "It's earlier than the street that upset you, or you checked that it isn't.",
            "You named an actual hand of theirs.",
            "You said what it does at two different prices, or facing a check.",
            "It's a prediction that could have been wrong.",
          ],
          "The turn. I bet $30 into $71 with ace-queen. I thought king-queen calls $30 or $60, and nine-eight calls $30 and folds $60. So why did I bet $30, if I was after the queens?",
          "You'll often see the answer while you're saying it. That's normal, and it's why you say it out loud.",
        ),
      ),
      ask(
        say(
          "own-other-road",
          { think: "predict", on: ["ev"] },
          "**Price the road you didn't take, then check your next move fits.** What would the other play have won or lost, and against which hands? And did what you did afterwards match your reason?",
          [
            "You gave the other play its best case, not its worst.",
            "You used a number, even a rough one.",
            "You checked the street after: same reason, or a new fact.",
            "You ended with one thing to fix, or with nothing.",
          ],
          "$60 on the turn loses the nines, and gets $30 more from about 20 queens. Better by a bit. On the river I checked, because I was scared of a card that didn't change anything. That's the thing to fix: name the card that scares me **before** it comes.",
          "One line, for the phone, and you're finished. The hand's allowed to stop bothering you now.",
        ),
      ),
    ),
    steps(
      whatIf(
        "story-run",
        "The same hand, asked differently",
        {
          table: { spot: story },
          question: choice(
            "start",
            { think: "goal", on: ["leak"] },
            "He checked the river, called $90 and lost to ten-nine. What's the one line he should write down?",
            [
              best(
                "fit",
                "“If I check from fear, I don't then call big”",
                "It's about a decision, and he can use it on Friday.",
              ),
              wrong(
                "ten-nine",
                "“Watch out for ten-nine”",
                "He'll be watching out for it for years.",
              ),
              wrong(
                "bet-more",
                "“Bet more on the turn to protect”",
                "Tens weren't folding a {gutshot} and a pair for $20 more.",
              ),
            ],
            "One line, one decision, and it's his own.",
          ),
        },
        [
          twist(
            "he-bluffs",
            "player",
            "Same hand. But the button's a maniac who's shot at three rivers tonight and shown two missed draws.",
            {
              spot: {
                ...story,
                id: "hard-spots.ace-jack-kitchen-maniac",
                villains: {
                  ...story.villains,
                  BTN: {
                    type: "maniac",
                    notes:
                      "Bet three rivers tonight after somebody checked. Showed two missed draws and a pair of threes.",
                  },
                },
              },
            },
            choice(
              "maniac-review",
              { think: "goal", on: ["inducing"] },
              "He checked, called $90 and lost to ten-nine. Now what's the line?",
              [
                best(
                  "nothing",
                  "“Nothing. I checked so he'd bet, and he bet”",
                  "Question six passes. The check and the call have one reason between them.",
                ),
                wrong(
                  "same",
                  "“If I check because I hate the card, I don't call”",
                  "That isn't why he checked this time.",
                ),
                wrong(
                  "fold-more",
                  "“Fold when a straight gets there”",
                  "Against this person, that's how they win every pot.",
                ),
              ],
              "It's close on the numbers, and he has a reason you could say out loud. It lost. That happens to good calls.",
            ),
            "Same cards, same bets, same result. The review flipped, because what he knew was different. The hand on its own never tells you.",
          ),
          twist(
            "he-wins",
            "action",
            "Back to the quiet one. Suppose the button had bet $30, not $90, and our friend had folded.",
            {
              spot: {
                ...story,
                id: "hard-spots.ace-jack-kitchen-small",
                line: { ...story.line, river: { card: "8h", acts: "CO check" } },
              },
            },
            choice(
              "small-review",
              { think: "goal", on: ["pot-odds"] },
              "He says “I hated the card, so I folded. Fits perfectly.” Is the review over?",
              [
                best(
                  "price",
                  "No. $30 into $166 only needs 13%",
                  "Fitting together is one question. The price is another.",
                ),
                wrong(
                  "yes",
                  "Yes. The check and the fold match",
                  "They match. They can match and both be wrong.",
                ),
                wrong(
                  "unlucky",
                  "Yes, since he'd have lost anyway",
                  "You don't know that, and it wouldn't matter.",
                ),
              ],
              "King-jack bets $30 there. So do a few missed spades. Question five, the other road, is the one that catches this.",
            ),
            "The reason was the same good reason. A different price made it the wrong one. Ask all six, even when the first answer sounds neat.",
          ),
        ],
        "The questions don't change. The answers do, and it's usually question two that changes them.",
      ),
    ),
  ],
  takeaways: [
    "Rebuild, what I knew, first arguable choice, prediction, other road, does it fit. Then their cards.",
    "Make a prediction that could be wrong: this hand, this price, this answer.",
    "“I checked because…” Then look at what you did next.",
    "End with one line about you and one about them.",
  ],
  drills: [
    drill(
      "put-in-order",
      undefined,
      { level: 1 },
      sort(
        "early-late",
        { think: "read", on: ["leak"] },
        "Going over a hand. Which questions come before you look at the river, and which come after?",
        { before: "Before", after: "After" },
        [
          item("stacks", "How much did everyone start with?", "before"),
          item("behind", "Who was still to act when they called?", "before"),
          item("expect", "Which hand did I think would call my flop bet?", "before"),
          item("fits", "Did my river call match my river check?", "after"),
          item("had", "What did they have?", "after", undefined, "Right at the end."),
        ],
        "By the time you reach the big bet you should already know whether the hand went wrong somewhere cheaper.",
      ),
    ),
    drill(
      "missing-person",
      { spot: story, at: AFTER_FLOP },
      { level: 2, street: "flop", players: ["station"] },
      choice(
        "why-she-matters",
        { think: "read", on: ["multiway", "leak"] },
        "Our friend forgot to mention the station. Why does that change the review?",
        [
          best(
            "stronger",
            "She was still to act, so the button's call was stronger",
            "It also means the flop bet had to get through two people.",
          ),
          wrong("doesnt", "It doesn't. She folded the turn", "She'd done her work by then."),
          wrong(
            "bluff",
            "He should've bluffed more, with three in",
            "The other way round, if anything.",
          ),
        ],
        "People who fold later still shape what everyone else did. Leave them in the story.",
      ),
    ),
    drill(
      "river-price",
      { spot: story },
      tags(2, "river", "out", "rec"),
      number(
        "what-he-needed",
        { think: "predict", on: ["pot-odds"] },
        "$166 in the middle, and the button bet $90. What did the call have to win?",
        [26, 2, "%"],
        "90 ÷ (166 + 90 + 90). About one time in four.",
      ),
      choice(
        "how-many-bluffs",
        { think: "read", on: ["bluff-catcher"] },
        "53 combos beat him. There are 10 missed spade draws. What would the button have to do for the call to be right?",
        [
          best(
            "more",
            "Bet more than missed draws: a pair of sevens, say",
            "Every missed spade isn't enough: that's 16%.",
          ),
          wrong(
            "all",
            "Bet every one of his missed draws",
            "Then you're at 16%, and you need 26%.",
          ),
          wrong("half", "Bet about half his missed draws", "Then you're at 9%."),
        ],
        "It takes about 19 bluffs. So the review doesn't rest on a feeling about him. It rests on nine hands that aren't there.",
      ),
    ),
    drill(
      "review-a-win",
      { spot: wonIt },
      tags(2, "river", "out", "nit"),
      choice(
        "first-weak-step",
        { think: "goal", on: ["leak"] },
        "You win this one: you call the river and the nit shows ace-king. Two pair, $157 from them. Rebuild it from the deal. Where's the first thing you couldn't defend?",
        [
          best(
            "preflop",
            "Calling before the flop, against this nit",
            "Third hand in two hours. Most kings they've got are better than yours.",
          ),
          wrong(
            "river",
            "Calling $90 with two pair",
            "That one's easy to defend. You beat ace-king and aces.",
          ),
          wrong(
            "nothing",
            "Nothing, I got $157",
            "That's a result. You didn't have the ten until the river.",
          ),
        ],
        "The next question is the turn. $40 more with king-ten against somebody who bets twice with better: another one that needed a ten. You were rescued, and nothing will ever remind you of it unless you do.",
      ),
      act(
        "nit-river",
        { think: "choose", on: ["bluff-catcher"] },
        "And the river itself, for fairness: $90 to call, $225 in the middle.",
        [
          move("fold", "fold", "wrong", "You finally beat ace-king."),
          move("call", "call", "best", "Ace-king and aces lose to you now. Sets don't."),
          move("jam", "allin", "fine", "Ace-king might pay. So will the sets.", undefined),
        ],
        "A good decision at the end of two poor ones. Give each its own mark.",
      ),
    ),
    drill(
      "vague-or-not",
      undefined,
      { level: 1 },
      pick(
        "good-predictions",
        { think: "predict", on: ["value-target"] },
        "Which of these would you accept from a friend as an answer to “what did you expect?”",
        [
          yes("a", "“Nine-eight calls $20 and folds $60”"),
          yes("b", "“If I check, he bets his missed hearts about half the time”"),
          no("c", "“I was representing strength”", "To whom, and which hand folds because of it?"),
          no(
            "d",
            "“I wanted to define his range”",
            "He'll fold, call or raise. Which hands do which?",
          ),
          yes("e", "“She'll raise with a set, so if she calls I'm good”"),
        ],
        "The good ones name a hand and an action. You could look at the next ten hands and find out.",
      ),
    ),
    drill(
      "new-fact-or-excuse",
      undefined,
      { level: 3 },
      sort(
        "changed-mind",
        { think: "goal", on: ["leak"] },
        "Your plan changed between streets. A new fact, or an excuse?",
        { fact: "New fact", excuse: "Excuse" },
        [
          item("raise", "They raised, and I've never seen them raise", "fact"),
          item("card", "The river finished the draw I'd put them on", "fact"),
          item(
            "scared",
            "I suddenly didn't like it",
            "excuse",
            undefined,
            "Maybe there's a fact under that. Go and find it.",
          ),
          item(
            "pot",
            "The pot had got so big",
            "excuse",
            undefined,
            "You knew that when you sized the bets.",
          ),
          item("fold", "The player I was worried about folded", "fact"),
          item("late", "It was late and I wanted to see it", "excuse"),
        ],
        "Changing your mind is fine. Question six only asks what changed it.",
      ),
    ),
    drill(
      "one-line-each",
      undefined,
      { level: 2 },
      choice(
        "useful-note",
        { think: "read", on: ["leak"] },
        "Which of these would still be useful in a month?",
        [
          best(
            "action",
            "“Called twice, bet $90 on the river: straight”",
            "An action, a size, a hand, and how many times.",
          ),
          wrong(
            "feeling",
            "“Played badly, tired, need to focus”",
            "True, perhaps. What would you do differently on the turn?",
          ),
          wrong("label", "“He's a total rec”", "You knew that. What does he do?"),
        ],
        "One line about them, one about you, and both should have a verb in them.",
      ),
    ),
    drill(
      "own-win",
      undefined,
      { level: 2 },
      say(
        "review-your-win",
        { think: "goal", on: ["leak"] },
        "Take the biggest pot you've **won** recently. Rebuild it, and find the first decision a good player might argue with.",
        [
          "You started before the flop.",
          "You found something, or you checked every step and honestly found nothing.",
          "You didn't mention that it worked.",
          "You've got one line to keep.",
        ],
        "I won $400 with a flush. I'd called a big turn bet drawing to nine cards with not much behind, so the price was never there. The river saved me. Line: count what's behind before I call a turn with a draw.",
        "Winning pots are where the mistakes hide, because nobody goes back to look.",
      ),
    ),
  ],
};

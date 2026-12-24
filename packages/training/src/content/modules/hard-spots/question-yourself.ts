import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";
import {
  act,
  ask,
  best,
  choice,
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
  sums,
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
      notes:
        "Hasn't raised after the flop tonight. Bet one river big and had a straight. Bets one pair small on rivers, if at all.",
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
const storyManiac = vary(story, {
  id: "hard-spots.ace-jack-kitchen-maniac",
  villains: {
    BTN: {
      type: "maniac",
      notes:
        "Bet three rivers tonight after somebody checked, about $90 each. Showed queen-jack, king-jack and a missed flush draw.",
    },
  },
});
const storySmall = vary(story, {
  id: "hard-spots.ace-jack-kitchen-small",
  line: { river: { card: "8h", acts: "CO check, BTN bet 30" } },
});
const AFTER_FLOP = { street: "flop", acts: 3 } as const;
const TURN = { street: "turn", acts: 1 } as const;

const nitHand: Spot = {
  id: "hard-spots.king-ten-against-the-nit",
  stack: 250,
  hero: "BB",
  cards: "Kd Tc",
  villains: {
    HJ: {
      type: "nit",
      notes: "Third hand they've played in two hours. Usually checks one pair on the river.",
    },
  },
  line: {
    pre: "HJ raise 12, BB call",
    flop: { cards: "Kh 9s 5c", acts: "BB check, HJ bet 15, BB call" },
    turn: { card: "3d", acts: "BB check, HJ bet 40, BB call" },
    river: { card: "Ts", acts: "BB check, HJ bet 90" },
  },
};
/** A whole hand to review: the bet that was made, and the one that wasn't. */
const aceQueen: Spot = {
  id: "hard-spots.ace-queen-two-prices",
  stack: 250,
  hero: "CO",
  cards: "Ac Qd",
  villains: {
    BTN: {
      type: "rec",
      notes: "Calls $30 with a pair of nines and folds it to $60. Pays either with a queen.",
    },
  },
  line: {
    pre: "CO raise 10, BTN call, SB fold, BB call",
    flop: { cards: "Qh 9d 4h", acts: "BB check, CO bet 20, BTN call, BB fold" },
    turn: { card: "2s", acts: "CO bet 30, BTN call" },
    river: { card: "6c", acts: "" },
  },
};

const HAND_PROMPT =
  "Use the hand you picked. Say it out loud or type it, then mark yourself. Don't fix anything yet.";

export const questionYourself: Lesson = {
  id: "hard-spots.question-yourself",
  title: "Question yourself properly",
  asks: "I want to go over a hand on my own. What do I ask, and in what order?",
  summary:
    "Six questions in order, with a count in the middle. Try them on a friend's hand, then on yours.",
  teaches: ["leak"],
  steps: [
    step(
      "the-story",
      "“So I've got ace-jack…”",
      { spot: story },
      text(
        "Kitchen, one in the morning. A friend tells you a hand.\n\n“I've got ace-jack, I flop top pair, I bet, I bet, and this guy hits his river card and gets me for ninety. I called. Unlucky, right?”\n\n**What did I get wrong?** taught you to look for the first weak step. This is what you do when every step sounds reasonable: you make each one give you a number, and see if the numbers agree with each other.",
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
          "He never mentioned the station in the big blind. She was still to act when the button called the flop, so that call was a bit stronger than it sounds.",
        ),
      ),
    ),
    step(
      "six-questions",
      "The order",
      undefined,
      text(
        "1. **Rebuild it.** Seats, stacks, who called and who was behind them, the pot on each street.\n2. **What did I know, and how?** Saw it, worked it out, or guessed.\n3. **Where's the first choice somebody could argue with?**",
      ),
      text(
        "4. **What did I expect?** Name a hand and what it does at two prices.\n5. **What was the other road worth?** Count the play I didn't make, as fairly as mine.\n6. **What did the size or the card change about my plan?** If the answer's “nothing”, my next move should be the one I'd planned.",
      ),
      text(
        "Then, and only then, what they had. Write one line about **them**, and leave your own mark alone.",
      ),
      key(
        "Lock your answer first",
        "Decide what each street was worth before you say what they turned over. After that you're not reviewing the hand, you're reviewing the ending.",
      ),
    ),
    step(
      "rebuild",
      "One and two: rebuild, and what did you know?",
      { spot: story, at: AFTER_FLOP },
      text(
        "Six-handed, $300 each. He opened [Ah Jd] to $10, the button and the big blind called. $31. On [Js 7s 4d] he bet $15 and the button called **with the station still behind him**. Then she called too.\n\n“What did you know about the button?” “He's a bit loose.” “Did you see that, or guess it?” Silence. “He hasn't raised after the flop all night. He bet one river big and it was a straight. When he's got one pair he bets small or checks.” That was in there all along. It just wasn't in the story.",
      ),
      ask(
        pick(
          "missing-facts",
          { think: "read", on: ["read"] },
          "Which of these will change how you judge this hand?",
          [
            yes("called-first", "The button called with someone still behind him"),
            yes("river-straight", "His one big river bet was a straight"),
            yes("small-pairs", "With one pair he bets rivers small"),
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
          "Three facts, and none of them were in the story. Most bad reviews are perfectly good thinking about a hand that didn't quite happen.",
        ),
      ),
    ),
    step(
      "first-argument",
      "Three and four: a prediction",
      { spot: story, at: TURN },
      text(
        "The raise is fine. The flop bet's fine. So go to the turn: [9c], $76 in the middle, and he bet $45 into two people.\n\nAsk him for a **prediction**. Not “I wanted value”. A hand, and what it does. “King-jack calls $45 and calls $70. Ten-nine calls either. Ace-seven calls $25 and folds $45.” Good. That can be wrong, so it's worth something.",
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
          "The turn bet passes, by the way: jacks, sevens and draws all call it. You had to check. That's what a review is.",
        ),
      ),
    ),
    step(
      "river-count",
      "Five: count the other road",
      { spot: story },
      text(
        "River [8h]. He checked, the button bet $90, he called. The other road is a fold, and folding's worth zero. So what's the call worth? Name every hand that could be there.",
      ),
      ask(
        sort(
          "river-range",
          { think: "read", on: ["combo", "bluff-catcher"] },
          "These called the flop and the turn. Who beats ace-jack on [Js 7s 4d 9c 8h]?",
          { beats: "Beats him", loses: "He beats it" },
          [
            item(
              "straights",
              "Straights: jack-ten, ten-nine, ten-eight, six-five, and spades with a ten",
              "beats",
              "JT, T9s, T8s, 65s, QsTs, KsTs, AsTs",
              "Any ten does it. So does six-five.",
            ),
            item("sets", "Sevens, fours, nines", "beats", "77, 44, 99"),
            item(
              "two-pair",
              "Two pair",
              "beats",
              "J9s, J8s, J7s, 98s, 97s, 87s",
              "Several of these only got there on the end.",
            ),
            item("jacks", "King-jack, queen-jack", "loses", "KJ, QJ"),
            item(
              "spades",
              "Spades that missed",
              "loses",
              "AsKs, AsQs, KsQs, As6s, As5s, As3s, As2s, Ks6s, Ks5s, Qs6s",
            ),
          ],
          "40 beat him and 26 don't. That's everything he could **have**. What matters is which of them bet $90.",
        ),
      ),
      sums(
        "$90 to call into $256",
        ["What he needs", "90 / (256 + 90)", 26, "%"],
        ["If every missed spade bets and no jack does", "10 / (40 + 10)", 20, "%"],
      ),
      ask(
        act(
          "river-verdict",
          { think: "choose", on: ["bluff-catcher"] },
          "You're him. $90 to call. With one pair this man bets small.",
          [
            move(
              "fold",
              "fold",
              "best",
              "Even if he fires every spade that missed, you're six points short.",
            ),
            move(
              "call",
              "call",
              "wrong",
              "It needs 15 hands you beat. There are ten, and you've never seen him bluff one.",
            ),
            move("jam", "allin", "wrong", "A ten isn't folding."),
          ],
          "So the finding is: good flop, good turn, good check, and a call that's five combos short. That's a much more useful thing to know than “unlucky”.",
        ),
      ),
    ),
    step(
      "what-changed",
      "Six: what changed?",
      { spot: story },
      text(
        "“Why did you check the river?” “Because I hated the card.” That's allowed. A check gives up a value bet. It doesn't promise to fold, and it doesn't promise to call.\n\nSo don't ask whether he was scared. Ask **what the bet told him that the check hadn't**. A bet of $90 took the plain jacks out, because this man bets those small. If he'd bet $30, they'd be back in.",
      ),
      trap(
        "“I checked, so I had to fold.” “I checked, so I had to call”",
        "Both of those let an old decision make the new one. You've got a new size and sometimes a new card. Count again.",
      ),
      ask(
        choice(
          "right-finding",
          { think: "goal", on: ["leak"] },
          "What's the one line he should write down?",
          [
            best(
              "count",
              "“$90 took his jacks out. I needed 15 and there were ten”",
              "A size, a hand, and a number. He can use it on Friday.",
            ),
            wrong(
              "scared",
              "“If I check because I'm scared, I don't then call”",
              "Sounds wise. Against somebody who bets jacks for $90 it'd be a mistake.",
            ),
            wrong(
              "ten-nine",
              "“Watch out for ten-nine”",
              "He'll be watching out for it for years.",
            ),
          ],
          "A rule about your feelings only works until the feelings are wrong. Write down the count.",
        ),
      ),
    ),
    step(
      "your-turn",
      "Your hand",
      undefined,
      text(
        "Now pick one of yours. A real one, from the last few weeks, that still bothers you. If you can't think of one, take a pot you won.",
      ),
      ask(
        say(
          "own-rebuild",
          { think: "read", on: ["leak"] },
          `**One and two.** Seats, stacks, who called and who was behind them, the pot on each street. Then one line on what you knew about them, and whether you saw it or guessed it. ${HAND_PROMPT}`,
          [
            "You said the stacks, theirs as well as yours.",
            "You included the people who folded later.",
            "You know the pot on each street, roughly.",
            "You named something they did, and how you know.",
            "You didn't say what they turned out to have.",
          ],
          "Six of us, $250 each. I opened ace-queen in the cutoff to $10, Dana called on the button, Lou in the big blind. $31. Flop queen-nine-four, two hearts. Lou checked, I bet $20, Dana called with Lou still to go, Lou folded. $71. I've seen Dana call $30 with second pair and fold it to $60.",
          "If you couldn't fill in a stack or a pot, that's already a finding. You can't have been using a number you don't remember.",
        ),
      ),
      ask(
        say(
          "own-other-road",
          { think: "predict", on: ["ev"] },
          "**Three, four and five.** Walk forward to the first decision a good player might argue with. Which of their hands did you expect to do what, at your price and at one other? Then count both roads.",
          [
            "It's a decision, with a street. It might not be the one that upset you.",
            "You named actual hands of theirs, and what each does at two prices.",
            "You gave the other play its best case.",
            "There's a number at the end, even a rough one.",
            "You were willing to find nothing wrong.",
          ],
          "The turn. I bet $30 into $71 and I've been telling myself it should've been $60. Queens, about 20 combos, pay either: $30 more from each. Nines, about 20, pay $30 and fold to $60: $30 less from each. Those cancel. Then eight hands that beat me cost $30 more. So $60 was worse, and I can stop being cross about it.",
          "Sometimes the other road's no better. That's a finding too, and it's the one people skip.",
        ),
      ),
    ),
    steps(
      whatIf(
        "story-run",
        "The same hand, asked again",
        {
          table: { spot: story },
          question: act(
            "start",
            { think: "choose", on: ["bluff-catcher"] },
            "The quiet one. 40 hands beat ace-jack, ten missed spades don't, and he bets plain jacks small. $90 to call.",
            [
              move("fold", "fold", "best", "Ten, and you need 15."),
              move(
                "call",
                "call",
                "wrong",
                "20% for a 26% price, and that's if he bluffs every one.",
              ),
            ],
            "Fold, whatever he turns over.",
          ),
        },
        [
          twist(
            "he-bluffs",
            "player",
            "The button's a maniac. Bet three rivers tonight after a check, about $90 each: queen-jack, king-jack and a missed flush draw.",
            { spot: storyManiac },
            act(
              "maniac-call",
              { think: "choose", on: ["bluff-catcher", "read"] },
              "$90 to call into $256. Same 40 hands beat you.",
              [
                move(
                  "fold",
                  "fold",
                  "wrong",
                  "Now there are 26 hands you beat, and you needed 15.",
                ),
                move("call", "call", "best", "Ten misses plus 16 jacks. 39% against 26%."),
                move("jam", "allin", "wrong", "It folds the 26 and gets called by the 40."),
              ],
              "“He's a maniac” wouldn't have been enough. Even all ten missed draws leave you short. It's the 16 jacks he bets that pay for this call.",
            ),
            "Same cards, same card on the river, same price. Sixteen named hands moved from “bets small” to “bets $90”.",
          ),
          twist(
            "small-bet",
            "size",
            "Back to the quiet one. He bets $30 instead of $90.",
            { spot: storySmall },
            act(
              "small-call",
              { think: "choose", on: ["pot-odds", "bet-sizing-tell"] },
              "$30 to call into $196.",
              [
                move(
                  "fold",
                  "fold",
                  "wrong",
                  "You need 13%, and this is the bet he makes with a jack.",
                ),
                move(
                  "call",
                  "call",
                  "best",
                  "King-jack and queen-jack bet this. So do a few misses.",
                ),
                move(
                  "raise",
                  "raise",
                  "wrong",
                  "A straight that bet small is still a straight.",
                  0.7,
                ),
              ],
              "Folding “because I hated the card” would have fitted the check perfectly and cost him money.",
            ),
            "He checked for the same reason both times. The size changed the price and it changed the hands, and that's what question six is for.",
          ),
        ],
        "What did I know, what could they have, what did this size take out? The feeling when you checked isn't on the list.",
      ),
    ),
  ],
  takeaways: [
    "Rebuild, what I knew, first arguable choice, prediction, other road, what changed. Then their cards.",
    "Make a prediction that could be wrong: this hand, this price, this answer.",
    "“I needed 15 and there were ten” is a finding. “Unlucky” isn't.",
    "Count the road you didn't take, and be ready to find it was worse.",
  ],
  drills: [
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
        "how-many-bluffs",
        { think: "read", on: ["bluff-catcher", "combo"] },
        "40 hands beat ace-jack and bet $90. The call needs 26%. How many hands he beats have to be betting too?",
        [15, 1, "combos"],
        "14 out of 54 is 25.9%, and the price is 26.0%. So it takes 15. A handy way to do it: the price is about one to three, so you want a bit more than one for every three that beat you.",
      ),
    ),
    drill(
      "price-the-other-road",
      { spot: aceQueen, at: { street: "turn", acts: 0 } },
      tags(3, "turn", "out", "rec"),
      number(
        "sixty-or-thirty",
        { think: "predict", on: ["ev", "elastic"] },
        "You've got ace-queen and $71 in the middle. 20 worse queens call $30 or $60. 20 nines call $30 and fold to $60. Eight better hands call either. Leaving out the draw-outs, how much **better** is $30 than $60, over all 48 hands?",
        [240, 20, "$"],
        "The queens pay $30 less: minus $600. The nines pay $30 instead of nothing: plus $600. The better hands cost you $30 less, eight times: plus $240. It's five dollars a hand, and it comes entirely from being beaten less.",
      ),
      act(
        "ace-queen-turn",
        { think: "choose", on: ["value-bet", "elastic"] },
        "The [2s]. You're first, $71 in the middle.",
        [
          move("check", "check", "wrong", "40 worse hands were ready to pay $30."),
          move("thirty", "bet", "best", "Queens and nines both say yes.", 0.42),
          move("sixty", "bet", "fine", "About $5 a hand worse on that count.", 0.85),
        ],
        "The nines don't always lose, so letting them in costs a little too. It still doesn't get $60 in front. You need about eight more queens, or eight fewer nines.",
      ),
      say(
        "ace-queen-river",
        { think: "goal", on: ["leak"] },
        "You bet $30, they called, and the river's the [6c]. Before you find out what they had: write the one line you'd keep about your own turn bet, and one prediction for the river.",
        [
          "Your line has a size and a hand in it.",
          "Your prediction names what a nine does now, at a price.",
          "Neither one mentions how it turned out.",
        ],
        "“$30 keeps the nines, $60 loses them, and it's nearly a wash.” River: a nine pays $40 and folds to $90. If they fold a nine to $40, I'm wrong about them.",
        "That took a minute, and it's worth more than an hour of thinking about how it ended.",
      ),
    ),
    drill(
      "review-the-nit",
      { spot: nitHand },
      tags(3, "river", "out", "nit"),
      choice(
        "first-weak-step",
        { think: "goal", on: ["leak"], at: { street: "turn", acts: 2 } },
        "You've got king-ten. The nit's bet $40 on the turn and you're about to call. Walk back from the deal. Where's the first thing you couldn't defend?",
        [
          best(
            "preflop",
            "Calling $12 before the flop",
            "Third hand in two hours. Most kings they've got are better than yours.",
          ),
          wrong(
            "flop",
            "Calling $15 on the flop",
            "Top pair, one bet. If you're going to be here at all, that's what you came for.",
          ),
          wrong(
            "turn",
            "Calling this $40",
            "It's the next one along. You were already behind when you got here.",
          ),
        ],
        "Lock that in. Nothing on the river can change it.",
      ),
      number(
        "nit-count",
        { think: "read", on: ["bluff-catcher", "combo"] },
        "The [Ts] gives you two pair and they bet $90 into $135. You need 28.6%. Eleven sets beat you. How many of their 14 aces and ace-kings have to be betting this?",
        [5, 1, "combos"],
        "Four in 15 is 27%, just short. Five in 16 is 31%.",
      ),
      act(
        "nit-river",
        { think: "choose", on: ["bluff-catcher", "pot-odds"] },
        "$90 to call. They usually check one pair here.",
        [
          move("fold", "fold", "best", "“Usually” leaves three or four of the 14. You need five."),
          move(
            "call",
            "call",
            "fine",
            "It's a combo or two either way. If you've seen this nit bet aces three times, call.",
          ),
          move("jam", "allin", "wrong", "Ace-king might fold now, and the sets won't."),
        ],
        "A very close one, and you've decided it. Don't scroll on until you have.",
      ),
      choice(
        "nit-reveal",
        { think: "goal", on: ["leak"] },
        "They show ace-king. Your two pair was good. What changes in the review?",
        [
          best(
            "note",
            "A line about them: “bet $90 on a river with ace-king”",
            "That's one more of the 14. Next time the count comes out differently.",
          ),
          wrong(
            "river",
            "The river: folding was a mistake",
            "It was right on what you knew. Now you know a bit more.",
          ),
          wrong(
            "preflop",
            "Preflop: king-ten was fine after all",
            "You needed a ten on the river to beat the hand you were always up against.",
          ),
        ],
        "The mark for each decision was locked before the cards came over. The notebook's the only thing that moves.",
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
      { level: 2 },
      sort(
        "changed-mind",
        { think: "goal", on: ["leak"] },
        "Your plan changed between streets. A new fact, or an excuse?",
        { fact: "New fact", excuse: "Excuse" },
        [
          item("raise", "They raised, and I haven't seen them raise all night", "fact"),
          item("card", "The river finished the draw I'd put them on", "fact"),
          item(
            "size",
            "They bet $90, and with one pair they bet small",
            "fact",
            undefined,
            "A size takes hands out just like a card puts them in.",
          ),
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
          item("late", "It was late and I wanted to see it", "excuse"),
        ],
        "Changing your mind is fine. Question six only asks what changed it.",
      ),
    ),
    drill(
      "own-win",
      undefined,
      { level: 2 },
      say(
        "review-your-win",
        { think: "goal", on: ["leak"] },
        "Take the biggest pot you've **won** recently. Find the first decision a good player might argue with, and count the road you didn't take.",
        [
          "You started before the flop.",
          "You counted something: hands, or dollars.",
          "You didn't mention that it worked.",
          "You've got one line to keep.",
        ],
        "I won $400 with a flush. On the turn they bet $80 into $120 and I called with nine cards to come. That's $80 for $280, so 29%, and I had 20%. I'd have needed about $125 more on the river, and there was only $90 behind. Line: with a draw, look at what's behind before the price.",
        "Winning pots are where the mistakes hide, because nobody goes back to look.",
      ),
    ),
  ],
};

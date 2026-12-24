import type { Spot } from "../../../spot";
import type { Lesson } from "../../types";
import { stop, tensRec, twoPair } from "./spots";

const kingJackCall: Spot = {
  id: "whole-hand.kj-river-call",
  hero: "BTN",
  cards: "Kd Jh",
  villains: {
    BB: { type: "rec", notes: "You've played with them for forty minutes. No showdowns yet." },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Ks 8h 5h", acts: "BB check, BTN bet 14, BB call" },
    turn: { card: "3c", acts: "BB check, BTN bet 30, BB call" },
    river: { card: "9h", acts: "BB bet 75" },
  },
};

const jacksUnderpair: Spot = {
  id: "whole-hand.jj-review",
  stack: 300,
  hero: "CO",
  cards: "Jh Jc",
  villains: {
    BTN: {
      type: "nit",
      notes: "Down to their last smile. Hasn't bluffed anybody since we've known them.",
    },
  },
  line: {
    pre: "CO raise 10, BTN call",
    flop: { cards: "Ts 6d 2h", acts: "CO bet 14, BTN raise 45, CO call" },
    turn: { card: "4c", acts: "CO check, BTN bet 90" },
  },
};

export const lookingBack: Lesson = {
  id: "whole-hand.looking-back",
  title: "What did I get wrong?",
  asks: "How do I review a hand without kidding myself?",
  summary:
    "Put their cards back in the deck, find the first weak step, and be willing to find nothing.",
  teaches: ["variance", "showdown"],
  steps: [
    {
      id: "the-raise",
      title: "One to review",
      table: stop(twoPair, "turn", 4),
      blocks: [
        {
          kind: "text",
          text: "You've met this one before, a $2/$5 night with eight of you and everybody deep. Now it's yours to be honest about. You raised under the gun with [As Jh], got four callers, and flopped two pair. Two of them paid $35. On the [Ks] you bet $60, and the small blind, who hasn't raised after the flop all evening, makes it $125.",
        },
        {
          kind: "question",
          question: {
            id: "turn-raise",
            think: "choose",
            concepts: ["pot-odds", "range"],
            kind: "act",
            prompt: "$65 more, $365 in the middle.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "fine",
                why: "If this is only ever a straight, ace-king or a set, you've got 8% and it's right. It turns on whether this person raises a worse two pair.",
              },
              {
                id: "call",
                act: "call",
                verdict: "best",
                why: "You need 15%. King-jack just made two pair and ace-four's had it since the flop. If they raise some of those, you're there. You don't have to like it.",
              },
              {
                id: "shove",
                act: "allin",
                verdict: "wrong",
                why: "The hands you beat fold, or nearly. Queen-ten doesn't.",
              },
            ],
            explain:
              "First raise in two hours, on the card that makes queen-ten a straight. That's a big hand a lot of the time.\n\nThe price on its own doesn't settle it. Against queen-ten, ace-king and fours you win one time in twelve. Put in half the king-jacks and ace-fours and it's more like one in four, against a price of about one in seven. So it's a call that rests on them having those, and it's worth remembering you made it.",
          },
        },
      ],
    },
    {
      id: "the-shove",
      title: "The river",
      table: { spot: twoPair },
      blocks: [
        {
          kind: "text",
          text: "The river's the [8s] and they check. $430 in the middle, $450 left between you.\n\nAt the table, you said to yourself: “They'd have bet a straight. So it's a worse two pair or an ace, and those will pay me.” You moved in. They thought about it for two minutes and called with queen-ten.",
        },
        {
          kind: "question",
          question: {
            id: "first-move",
            think: "choose",
            concepts: ["showdown", "variance"],
            kind: "choice",
            prompt: "You're in the car. Where do you start?",
            options: [
              {
                id: "lost",
                label: "With the shove. It lost a stack, so it was a mistake",
                verdict: "wrong",
                why: "It might have been. Losing doesn't show it. If they'd turned over ace-four, would you be reviewing this?",
              },
              {
                id: "deck",
                label: "Forget the queen-ten, and go back over what I thought at the time",
                verdict: "best",
                why: "You didn't have their cards when you decided. Take them out of it, and what's left is something you can check.",
              },
              {
                id: "unlucky",
                label: "Nowhere. Two pair against a straight is just a cooler",
                verdict: "wrong",
                why: "That's the comfortable one, so look at it last. Plenty of leaks have been filed under coolers.",
              },
            ],
            explain:
              "Put the queen-ten back in the deck. You didn't know, and you won't know next time either. Then say your reasoning out loud from the start and stop at the **first** step that doesn't hold.",
          },
        },
      ],
    },
    {
      id: "weak-link",
      title: "Find the first weak step",
      table: { spot: twoPair },
      blocks: [
        {
          kind: "question",
          question: {
            id: "links",
            think: "read",
            concepts: ["range", "line"],
            kind: "sort",
            prompt: "What you were thinking, in order. Which steps hold up?",
            buckets: [
              { id: "holds", label: "Holds up" },
              { id: "weak", label: "Doesn't" },
            ],
            items: [
              {
                id: "wide",
                label: "“They called from the small blind, so they've got all sorts.”",
                in: "holds",
              },
              {
                id: "strong",
                label: "“First raise all night. This is mostly a big hand.”",
                in: "holds",
              },
              {
                id: "price",
                label: "“$65 to win $365. I need 15%, and king-jack and ace-four could do this.”",
                in: "holds",
                why: "Those two hands are the reason. “It's cheap” on its own wouldn't have held.",
              },
              {
                id: "check",
                label: "“They checked the river, so they can't have a straight.”",
                in: "weak",
                why: "The river was a third spade. That's the card that makes a straight check.",
              },
              {
                id: "pays",
                label: "“So if I shove, mostly worse hands call.”",
                in: "weak",
                why: "It would have been fair if the step before it had been.",
              },
            ],
            explain:
              "It breaks at the fourth one, and the fifth falls over because it was leaning on it. That's why you look for the **first**. Fix that and you've fixed the hand. Stare at the shove and you'll come away with “don't shove two pair”, which isn't true.",
          },
        },
        {
          kind: "math",
          title: "Who calls the $450?",
          lines: [
            {
              say: "Better: 16 of queen-ten, 6 of ace-king, 3 of fours",
              sum: "16 + 6 + 3",
              is: 25,
              unit: "",
            },
            {
              say: "Worse: 6 each of king-jack and ace-four",
              sum: "6 + 6",
              is: 12,
              unit: "",
            },
            { say: "If they all call, you're good", sum: "12 / (12 + 25)", is: 32, unit: "%" },
          ],
        },
        {
          kind: "text",
          text: "What about ace-eight, which made two pair on the river? It would have had to raise the *turn* with one pair, for the first time all night. Leave it out.\n\nA bet you want called has to be ahead more than half the time it's called. This one isn't, and that's before you let some of the worse hands fold. You could have worked that out at the table without ever seeing the queen-ten. Check, and see it for free.",
        },
      ],
    },
    {
      id: "three-findings",
      title: "Three things you can find",
      blocks: [
        {
          kind: "text",
          text: "**A step was wrong.** You took a hand out for no good reason, or counted a draw that wasn't there. Good news, in a way: you can fix it with a pencil.\n\n**A guess about them was off.** Your steps follow, but you had them bluffing half the time and they don't. Thinking harder won't fix that. Watching will. Write down what you saw.\n\n**Nothing.** You had it right and it lost. A call that's good one time in three loses the other two.",
        },
        {
          kind: "question",
          question: {
            id: "which-finding",
            think: "read",
            concepts: ["variance", "read"],
            kind: "sort",
            prompt: "Four hands from last Friday. What's the finding?",
            buckets: [
              { id: "step", label: "A step" },
              { id: "guess", label: "A guess about them" },
              { id: "nothing", label: "Nothing" },
            ],
            items: [
              {
                id: "flush",
                label: "“I folded the river to a flush. There were two hearts out there.”",
                in: "step",
                why: "Two on the board and two in their hand is four. Nobody had a flush.",
              },
              {
                id: "bluffer",
                label:
                  "“They'd been loose all night so I called the river. They showed the nuts, and later we saw they never bet a miss.”",
                in: "guess",
              },
              {
                id: "aces",
                label: "“Aces against kings, all in before the flop. King on the river.”",
                in: "nothing",
              },
              {
                id: "count",
                label:
                  "“I bluffed because half their hands fold. I'd counted king-queen as folding on a king-high board.”",
                in: "step",
              },
            ],
            explain:
              "The repairs are different. If you fix a guess by redoing the logic, you'll start doubting a way of thinking that was fine. If you fix a step by “needing better reads”, you'll make the same step next week.",
          },
        },
        {
          kind: "callout",
          tone: "trap",
          title: "Finding nothing too quickly",
          text: "“Unlucky” is a real answer. It's also everybody's favorite, so make it the last one you try. Go through every step first. If it's still standing at the end, then it was unlucky.",
        },
      ],
    },
    {
      id: "you-won-it",
      title: "Now you win it",
      table: { spot: twoPair },
      blocks: [
        {
          kind: "text",
          text: "Same hand, same thoughts, same shove. This time they sigh and turn over [Ad 4d], and you drag in about $1,300. People say nice hand.",
        },
        {
          kind: "question",
          question: {
            id: "review-the-win",
            think: "choose",
            concepts: ["variance", "showdown"],
            kind: "choice",
            prompt: "What does the review say?",
            options: [
              {
                id: "fine",
                label: "The shove was right. They had a worse two pair",
                verdict: "wrong",
                why: "One of the twelve turned up. There were twenty-five of the others.",
              },
              {
                id: "skip",
                label: "Nothing. You don't review a hand you won",
                verdict: "wrong",
                why: "You do, for exactly this reason. A bad habit that gets paid is the hardest kind to drop.",
              },
              {
                id: "same",
                label: "The same thing it said when you lost",
                verdict: "best",
                why: "The fourth step was as weak as before. You got paid for it once.",
              },
            ],
            explain:
              "If the review comes out differently when the cards do, you're not reviewing the hand. You're reviewing the result.\n\nThe showdown does tell you something, just not that. It tells you about **them**: they raised the turn with ace-four. Or, the other time, that they check a straight when a flush card lands. Write that down either way.",
          },
        },
      ],
    },
    {
      id: "one-line",
      title: "Two hands, one line each",
      table: { spot: twoPair },
      blocks: [
        {
          kind: "text",
          text: "Nobody wants homework at 1 a.m. So: two hands a night, and make one of them a hand you won. For each, one line with three bits in it. What I thought they had. What I was trying to do. And a **prediction** about them.\n\nThe prediction only works if it could turn out wrong. “They're tricky” can't, so it'll never teach you anything. “When a flush card lands, they check their big hands” can. Next time it happens, you'll find out whether you know this person or you've just been telling yourself a story.",
        },
        {
          kind: "question",
          question: {
            id: "write-the-line",
            think: "choose",
            concepts: ["read", "line"],
            kind: "say",
            prompt: "Do it for this hand, as if you'd just got in the car.",
            model:
              "Thought: worse two pair and aces, because they checked. Trying to: get $450 more from those. Weak step: “they'd have bet it”. Prediction: when a flush card lands, they check a big hand and wait. If I see them bet a straight into three spades, I'm wrong.",
            points: [
              "What you thought they had, before the cards were shown",
              "What the shove was for",
              "The first weak step",
              "A prediction about them, and what you'd see if it's wrong",
            ],
            explain:
              "It's one hand, so the prediction's a guess for now. That's fine. In a month you'll have seen it hold up twice or fall over once, and either one's worth more than the memory of how it felt.",
          },
        },
      ],
    },
  ],
  takeaways: [
    "Put their cards back in the deck. You didn't have them when you decided.",
    "Look for the first weak step, not the one that cost the most.",
    "A step, a guess about them, or nothing. Try “nothing” last.",
    "Two hands a night, and one of them should be a win. End each with a prediction that could turn out wrong.",
  ],
  drills: [
    {
      id: "sort-the-stories",
      tags: { level: 1 },
      questions: [
        {
          id: "stories",
          think: "read",
          concepts: ["variance", "read"],
          kind: "sort",
          prompt: "What would the review find?",
          buckets: [
            { id: "step", label: "A step" },
            { id: "guess", label: "A guess about them" },
            { id: "nothing", label: "Nothing" },
          ],
          items: [
            {
              id: "set-over",
              label: "“I got a set in against a bigger set, 100 blinds deep.”",
              in: "nothing",
            },
            {
              id: "outs",
              label: "“I called because I had fifteen outs. Three were in my hand.”",
              in: "step",
            },
            {
              id: "third",
              label:
                "“They'd folded to two river bets, so I bluffed a third. They called with fives.”",
              in: "guess",
              why: "Two folds is a fair start for a guess. Now it's got a third piece of evidence, pointing the other way.",
            },
            {
              id: "price",
              label: "“I said I needed half. It was $50 into $150, so it was a fifth.”",
              in: "step",
            },
            {
              id: "right",
              label:
                "“I called with a hand that was good a third of the time, at a quarter-pot price, and lost.”",
              in: "nothing",
              why: "A quarter-pot bet needs one in six. You'd make that call all night.",
            },
          ],
          explain:
            "Steps can be checked with a pencil. Guesses can only be checked with the person. And some hands just lose.",
        },
      ],
    },
    {
      id: "the-set-you-ruled-out",
      table: { spot: jacksUnderpair },
      tags: {
        level: 2,
        players: ["nit"],
        street: "turn",
        depth: "deep",
        position: "out",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "jj-link",
          think: "read",
          concepts: ["range", "nit"],
          kind: "choice",
          prompt:
            "You called here and lost to sixes. Your thinking: (1) they called before the flop, so pairs and big cards; (2) they raised the flop, so a good ten or an overpair; (3) queens would've re-raised before the flop; (4) so I'm ahead. Where's the first weak step?",
          options: [
            {
              id: "two",
              label: "Step 2. Sixes and tens are in that raise, and you left them out",
              verdict: "best",
              why: "It's the first thing a nit's flop raise means. The list went wrong there, and everything after it looked fine.",
            },
            {
              id: "one",
              label: "Step 1. A nit wouldn't call with sixes",
              verdict: "wrong",
              why: "They would, happily. Small pairs hoping for exactly this flop.",
            },
            {
              id: "four",
              label: "Step 4. Jacks aren't that good a hand",
              verdict: "wrong",
              why: "It's the wrong conclusion, from a list that was already wrong. Look further up.",
            },
          ],
          explain:
            "Step 3 is even a nice bit of thinking. That's how these get past you: one missing group early, then good logic on top of it.",
        },
        {
          id: "jj-act",
          think: "choose",
          concepts: ["nit", "line"],
          kind: "act",
          prompt: "Do it over, then. The nit bets $90 into $113.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "Put the sets back in and there's hardly anything else. They don't bet twice after raising with ace-ten.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "You need 31%, with another bet coming.",
            },
            {
              id: "shove",
              act: "allin",
              verdict: "wrong",
              why: "You'd be raising a set, for the second street in a row.",
            },
          ],
          explain:
            "Notice this is a fold whether or not they turn over sixes. You'd be folding against the list.",
        },
      ],
    },
    {
      id: "the-heart-call",
      table: { spot: kingJackCall },
      tags: {
        level: 2,
        players: ["rec"],
        street: "river",
        depth: "normal",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "kj-link",
          think: "read",
          concepts: ["read", "range"],
          kind: "choice",
          prompt:
            "You called $75 with king-jack and saw a flush. Your thinking: (1) they called twice, so kings, eights and draws; (2) the third heart is scary, and people like to bet scary cards; (3) I need 29%; (4) they're bluffing about half the time here. What went wrong?",
          options: [
            {
              id: "guess",
              label: "The “half the time”. Nothing you'd seen said so",
              verdict: "best",
              why: "The steps join up. It's the number you put on a stranger that was made up, and it was the number the call was standing on.",
            },
            {
              id: "math",
              label: "The price. They needed to be bluffing more than that",
              verdict: "wrong",
              why: "$75 to play for $259 is 29%. The arithmetic was fine.",
            },
            {
              id: "unlucky",
              label: "Nothing. They happened to have it",
              verdict: "wrong",
              why: "They'll happen to have it most of the time. A rec betting big when the flush arrives is telling you about the flush.",
            },
          ],
          explain:
            "This one's fixed by a better starting guess. With no showdowns to go on, use what most recs do here: bet the flush, check the rest. Then tonight's flush is one more small piece saying they're like most people.",
        },
      ],
    },
    {
      id: "what-did-we-learn",
      table: { spot: tensRec },
      tags: {
        level: 2,
        players: ["rec"],
        street: "river",
        depth: "normal",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "learned",
          think: "read",
          concepts: ["showdown", "read"],
          kind: "choice",
          prompt:
            "You fold tens here. As they pull in the pot they flip over [8c 7c], a missed straight, grinning. What did you learn?",
          options: [
            {
              id: "bad-fold",
              label: "That it was a bad fold",
              verdict: "wrong",
              why: "You needed them to have this nearly half the time. You saw it once. And they **chose** to show you.",
            },
            {
              id: "nothing",
              label: "Nothing. Results don't matter",
              verdict: "wrong",
              why: "The result doesn't grade your fold. Their cards still tell you something about them.",
            },
            {
              id: "some",
              label: "They can do this with a miss. How often, you still don't know",
              verdict: "best",
              why: "It's a real fact about what's possible. One hand can't tell you how many of the others were flushes.",
            },
          ],
          explain:
            "Ask why you're seeing it. Nobody paid. When somebody shows a bluff for free it's because they'd like you to call next time, and they might be planning on having it. A bluff you **paid** to see is worth much more.",
        },
      ],
    },
    {
      id: "the-win-to-review",
      tags: { level: 1 },
      questions: [
        {
          id: "which-win",
          think: "choose",
          concepts: ["variance"],
          kind: "choice",
          prompt: "You won all three of these. Which one goes in the notebook?",
          options: [
            {
              id: "kings",
              label: "Kings all in before the flop against queens, and they held",
              verdict: "wrong",
              why: "Nice. Nothing to see.",
            },
            {
              id: "gutshot",
              label: "Called a pot-sized turn bet with a gutshot and hit it for $300",
              verdict: "best",
              why: "Four outs, about 9%, at a price of 33%. The deck let you off, and you'll remember it as a good feeling.",
            },
            {
              id: "value",
              label: "Three bets with top pair, paid off by second pair",
              verdict: "wrong",
              why: "You could ask if the last bet should have been bigger. The gutshot's more urgent.",
            },
          ],
          explain:
            "The hands worth most to look at are the ones where you'd be happy to do it again and shouldn't be.",
        },
      ],
    },
    {
      id: "could-be-wrong",
      tags: { level: 2 },
      questions: [
        {
          id: "which-prediction",
          think: "predict",
          concepts: ["read"],
          kind: "choice",
          prompt:
            "A friend bet the flop and turn, checked the river, and showed a missed flush draw. Which of these goes in the notebook?",
          options: [
            {
              id: "weak",
              label: "“Plays draws badly”",
              verdict: "wrong",
              why: "What would you see next Friday that proved it wrong? If you can't say, it isn't a read, it's an opinion.",
            },
            {
              id: "test",
              label: "“Gives up on the river when draws miss. So a big river bet is a hand”",
              verdict: "best",
              why: "One hand's worth of evidence, and it tells you what to look for. The first missed draw they fire on the river, you cross it out.",
            },
            {
              id: "never",
              label: "“Never bluffs. Fold to everything”",
              verdict: "wrong",
              why: "They'd just bluffed two streets. You saw a check on the river and wrote down a personality.",
            },
            {
              id: "both",
              label: "“Sometimes bets draws, sometimes doesn't”",
              verdict: "wrong",
              why: "Can't be wrong, so it can't help.",
            },
          ],
          explain:
            "A good note says what they'll do in a spot you'll see again. Then the next one tells you whether to believe it.",
        },
      ],
    },
    {
      id: "ten-minutes",
      tags: { level: 2 },
      questions: [
        {
          id: "ten",
          think: "choose",
          concepts: ["variance", "leak"],
          kind: "choice",
          prompt: "You've got ten minutes and one hand to look at. Which?",
          options: [
            {
              id: "biggest",
              label: "The biggest pot of the night, set against flush",
              verdict: "wrong",
              why: "Biggest and most useful aren't the same. You might not see this one again until spring.",
            },
            {
              id: "often",
              label: "The $8 you call in the big blind and give up on the flop, most orbits",
              verdict: "best",
              why: "It comes up maybe ten times a night. That's $80, in a hand you don't remember playing.",
            },
            {
              id: "worst",
              label: "The river card that cost you the most sleep",
              verdict: "wrong",
              why: "What would you write down? “Shorter rivers”?",
            },
          ],
          explain:
            "Pick by how often it'll come up again, then by whether you were unsure. How much it hurt comes third.",
        },
      ],
    },
    {
      id: "good-calls-that-lose",
      tags: { level: 1 },
      questions: [
        {
          id: "loses",
          think: "predict",
          concepts: ["variance", "pot-odds"],
          kind: "number",
          prompt:
            "Somebody bets $40 into $80 on the river. You call with a hand that's good exactly often enough to break even. Out of 100 of those calls, how many do you lose?",
          hint: "Work out how often it has to be good, then turn it round.",
          answer: 75,
          within: 2,
          unit: "",
          explain:
            "40 out of 160 is 25%. So you lose 75 of them, and it's still a fair call. One loss tells you just about nothing.",
        },
        {
          id: "loses-next",
          think: "choose",
          concepts: ["variance"],
          kind: "choice",
          prompt:
            "You've made that sort of call five times this month and lost all five. What now?",
          options: [
            {
              id: "check",
              label: "Go over the thinking in each one. Five losses proves nothing yet",
              verdict: "best",
              why: "At 25% you'd lose five in a row about one time in four. It's worth a look, and it isn't a verdict.",
            },
            {
              id: "stop",
              label: "Stop making them. The results are clear",
              verdict: "wrong",
              why: "They aren't. This happens to people making perfect calls about one month in four.",
            },
            {
              id: "ignore",
              label: "Keep going and don't look. It's variance",
              verdict: "wrong",
              why: "It may be. You find out by looking.",
            },
          ],
          explain:
            "Results are a good reason to **look**. They're a poor reason to change something before you've looked.",
        },
      ],
    },
    {
      id: "your-own-hand",
      tags: { level: 2 },
      questions: [
        {
          id: "own-line",
          think: "choose",
          concepts: ["line", "read"],
          kind: "say",
          prompt:
            "Take the last hand that annoyed you, in our game or anywhere. Don't start with the river. Give it one line.",
          model:
            "Thought they had a worse king, since they called twice. Was trying to get one more bet out of it. Want to know if they ever bet a missed draw. Weak step: I skipped what they'd raise with on the flop.",
          points: [
            "You started with what they could have, before the showdown",
            "You said what your bet or call was for",
            "You named a step, a guess, or nothing",
            "You left out how it felt",
          ],
          explain:
            "If the best you can do is “they always have it”, that's a sign you didn't have a list at the time. It's also the most useful thing you could find.",
        },
      ],
    },
  ],
};

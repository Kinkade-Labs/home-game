import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";
import { tags, threeSpades } from "./spots";

const noSpade = vary(threeSpades, { id: "ranging.three-spades-no-ace", cards: "Ah Jc" });
const threeOnFlop = vary(threeSpades, {
  id: "ranging.three-spades-on-the-flop",
  line: {
    flop: { cards: "Js 8s 3s", acts: "BB check, BTN bet 12, BB call" },
    river: { card: "2d", acts: "BB bet 60" },
  },
});
const nitBets = vary(threeSpades, {
  id: "ranging.three-spades-nit",
  villains: { BB: { type: "nit", notes: "Four hours, no bluffs seen." } },
});

const missedHearts: Spot = {
  id: "ranging.missed-hearts",
  stack: 300,
  hero: "BTN",
  cards: "As Qd",
  villains: {
    BB: { type: "reg", notes: "Bets big on rivers when his draw misses. You've seen two." },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Qh 9h 4c", acts: "BB check, BTN bet 12, BB call" },
    turn: { card: "2s", acts: "BB check, BTN check" },
    river: { card: "7d", acts: "BB bet 50" },
  },
};
const missedHeartsAce = vary(missedHearts, { id: "ranging.missed-hearts-ace", cards: "Ah Qd" });

const spadesMissed: Spot = {
  id: "ranging.spades-missed",
  stack: 250,
  hero: "BTN",
  cards: "7h 6h",
  villains: {
    BB: { type: "rec", notes: "Folds when his draws miss. Calls with any pair he's fond of." },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Kc 8s 4s", acts: "BB check, BTN bet 12, BB call" },
    turn: { card: "2d", acts: "BB check, BTN check" },
    river: { card: "Jh", acts: "BB check" },
  },
};
const spadesMissedSpades = vary(spadesMissed, {
  id: "ranging.spades-missed-spades",
  cards: "7s 6s",
});

const bareAce: Spot = {
  id: "ranging.bare-ace-bluff",
  stack: 250,
  hero: "BTN",
  cards: "As Kd",
  villains: { BB: { type: "rec" } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Qs 9s 4d", acts: "BB check, BTN bet 10, BB call" },
    turn: { card: "6c", acts: "BB check, BTN check" },
    river: { card: "3s", acts: "BB check" },
  },
};

const nitShoves: Spot = {
  id: "ranging.nit-shoves-diamonds",
  hero: "CO",
  cards: "Ad Ah",
  villains: { BB: { type: "nit" } },
  line: {
    pre: "CO raise 10, BB call",
    flop: { cards: "Qd 7d 4c", acts: "BB check, CO bet 15, BB call" },
    turn: { card: "9d", acts: "BB check, CO bet 35, BB allin" },
  },
};
const wideFlop: Spot = {
  id: "ranging.ace-of-clubs-flop",
  hero: "BTN",
  cards: "Ac Kd",
  villains: { BB: { type: "station" } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Tc 6c 3h", acts: "BB check" },
  },
};
const fourBet: Spot = {
  id: "ranging.ace-five-against-the-raise",
  stack: 300,
  hero: "BTN",
  cards: "Ac 5c",
  villains: { CO: { type: "reg" } },
  line: { pre: "CO raise 10" },
};
const kingsBlock: Spot = {
  id: "ranging.two-kings-gone",
  hero: "CO",
  cards: "Kh Qh",
  villains: { BB: { type: "rec" } },
  line: {
    pre: "CO raise 10, BB call",
    flop: { cards: "Kd 7c 2s", acts: "BB check, CO bet 14, BB call" },
    turn: { card: "5d", acts: "BB check" },
  },
};
const wholeHand: Spot = {
  id: "ranging.one-diamond",
  blinds: [2, 5],
  stack: 800,
  hero: "BTN",
  cards: "Kd Kc",
  villains: { HJ: { type: "reg" } },
  line: {
    pre: "HJ raise 20, BTN raise 65, SB fold, BB fold, HJ call",
    flop: { cards: "Jd 8c 4d", acts: "HJ check, BTN bet 60, HJ call" },
    turn: { card: "2s", acts: "HJ check, BTN bet 140, HJ call" },
    river: { card: "6d", acts: "HJ allin" },
  },
};

export const YOUR_TWO_CARDS: Lesson = {
  id: "ranging.your-two-cards",
  title: "What your own cards take away",
  asks: "I've got the ace of spades. So?",
  summary: "You're holding two cards they can't have. Now and then that settles a close one.",
  teaches: ["blocker", "unblock"],
  needs: ["ranging.count-it"],
  steps: [
    {
      id: "ace-of-spades",
      title: "I've got the ace of spades",
      table: { spot: threeSpades },
      blocks: [
        {
          kind: "text",
          text: "You bet the flop, he called, and the turn was checked through. The [2s] makes it three spades and the {reg} fires $60 into $45.\n\nYou've got top pair with the [As] in your hand. You beat his bluffs and lose to his flushes, so the size has already told you what your jack is: a {bluff-catcher}. You need to be good 36% of the time.",
        },
        {
          kind: "question",
          question: {
            id: "what-does-it-do",
            think: "read",
            concepts: ["blocker"],
            kind: "choice",
            prompt: "What does holding the [As] actually tell you?",
            options: [
              {
                id: "none",
                label: "He can't have a flush worth betting",
                verdict: "wrong",
                why: "King-ten of spades is a very nice flush. He'd bet it like this.",
              },
              {
                id: "fewer",
                label: "He has fewer flushes than he would have",
                verdict: "best",
                why: "All the ones with an ace in them. That's something, and you can count it.",
              },
              {
                id: "bluffing",
                label: "He's probably bluffing",
                verdict: "wrong",
                why: "You've learned what's missing from one pile. You haven't looked at the other one yet.",
              },
            ],
            explain:
              "A {blocker} is a card in your hand that makes some of theirs impossible. That's all it is. Whether it *helps* depends on which hands it made impossible, and how many there were to start with.",
          },
        },
      ],
    },
    {
      id: "count-the-difference",
      title: "How many, and out of which pile",
      table: { spot: threeSpades },
      blocks: [
        {
          kind: "text",
          text: "So count it, the same way as last time. Which of his hands are in this bet?",
        },
        {
          kind: "question",
          question: {
            id: "sort-his-bet",
            think: "read",
            concepts: ["polar", "combo"],
            kind: "sort",
            prompt:
              "He bets $60. Put his hands where they go. The counts already know you have the [As].",
            buckets: [
              { id: "value", label: "Bets it for value" },
              { id: "bluff", label: "Bluffs, some of the time" },
              { id: "checks", label: "Checks" },
            ],
            items: [
              { id: "eights", label: "Eights", hands: "A8s, K8s, Q8s, 98s, 87s", in: "checks" },
              {
                id: "jacks",
                label: "K-J, Q-J, J-T",
                hands: "KJ, QJ, JT",
                in: "checks",
                why: "Good enough to show down, not good enough to bet $60 into three spades.",
              },
              {
                id: "big",
                label: "K-Q, K-T, K-9 of spades",
                hands: "KsQs, KsTs, Ks9s",
                in: "value",
              },
              {
                id: "missed",
                label: "T-9 and 9-7, no flush",
                hands: "T9o, Th9h, Td9d, Tc9c, 9h7h, 9d7d, 9c7c",
                in: "bluff",
                why: "They had a straight draw on the flop. All they've got now is a big bet.",
              },
              {
                id: "small",
                label: "Smaller spades, like [9s 7s]",
                hands: "QsTs, Qs9s, Ts9s, Ts7s, 9s7s, 9s6s, 7s6s, 7s5s, 6s5s, 6s4s, 5s4s",
                in: "value",
              },
            ],
            explain:
              "14 flushes for value, 18 missed draws that might fire, and a middle that taps the table. Now give him credit for bluffing half of the 18.",
          },
        },
        {
          kind: "compare",
          head: ["His bet has", "You hold [Ah Jc]", "You hold [As Jh]"],
          rows: [
            ["Flushes", "21", "14"],
            ["Missed draws he bluffs", "9", "9"],
            ["You win", "30%", "39%"],
          ],
          note: "Suited spades he'd call a raise with from the big blind; 18 combos of T-9 and 9-7 with no flush, half of them bluffing. You need 36%.",
        },
        {
          kind: "text",
          text: "The ace took out a third of his flushes and none of his bluffs, since T-9 and 9-7 don't have an ace in them. It moved you from 30% to 39%, with the price in between. Here it really does turn a small fold into a small call.\n\nLook at how much had to be true, though. It was already close. The range was tiny. And the ace sat in one pile and not the other.",
        },
        {
          kind: "question",
          question: {
            id: "share",
            think: "read",
            concepts: ["blocker", "combo"],
            kind: "number",
            prompt: "He'd have had 21 flushes and your ace took away 7. What share is that?",
            hint: "Seven out of twenty-one.",
            answer: 33,
            within: 2,
            unit: "%",
            explain:
              "A third. That's a blocker doing real work. Think in shares, always: “I block some flushes” means nothing until you know some out of how many.",
          },
        },
      ],
    },
    {
      id: "help-or-hurt",
      title: "Help or hurt?",
      blocks: [
        {
          kind: "text",
          text: "There are four things your cards can remove, and two of them you wanted.\n\nWhen you're **calling**, you want his good hands gone and his bluffs left alone. When you're **bluffing**, you want the hands that would *call* you gone, and the ones that would *fold* still in there. Leaving those alone has a name too: you {unblock} them.",
        },
        {
          kind: "question",
          question: {
            id: "signs",
            think: "read",
            concepts: ["blocker", "unblock"],
            kind: "sort",
            prompt: "Does your card help or hurt you?",
            buckets: [
              { id: "help", label: "Helps" },
              { id: "hurt", label: "Hurts" },
              { id: "neither", label: "Neither" },
            ],
            items: [
              {
                id: "bluff-calls",
                label: "You're bluffing. Your card's in the top pairs that would call",
                in: "help",
              },
              {
                id: "call-bluffs",
                label: "You're calling. Your card's in his missed draws",
                in: "hurt",
                why: "Those are the hands you were hoping to see.",
              },
              {
                id: "bluff-folds",
                label: "You're bluffing. Your card's in the draws that missed and would fold",
                in: "hurt",
                why: "You've been dealt the hand you wanted to push around.",
              },
              { id: "call-value", label: "You're calling. Your card's in his sets", in: "help" },
              {
                id: "both",
                label: "You're calling. Your card takes a third of each pile",
                in: "neither",
                why: "Same proportions as before. It cancels.",
              },
            ],
            explain:
              "“It cancels” is a perfectly good answer, and it comes up more than you'd think. A card that removes some of everything has told you nothing.",
          },
        },
      ],
    },
    {
      id: "bluffing-side",
      title: "Now you're the one bluffing",
      table: { spot: bareAce },
      blocks: [
        {
          kind: "text",
          text: "Turn it round. The river's the [3s], the board is [Qs 9s 4d 6c 3s], she checks, and you've got nothing but the [As] and a king. No pair, no flush.\n\nSay you bet big. What calls you is a flush. What you're hoping to fold is a queen.",
        },
        {
          kind: "compare",
          head: ["She can have", "You hold [Ah Kd]", "You hold [As Kd]"],
          rows: [
            ["Flushes, which call", "22", "14"],
            ["Queens, which might fold", "42", "42"],
          ],
          note: "The rec's usual big-blind range, with nothing cut for what she did. Real numbers would be smaller on both rows.",
        },
        {
          kind: "text",
          text: "A third of the callers gone, and not one of the folders. That's a perfect blocker, and it's why people reach for the bare ace when they bluff a flush card.\n\nIt still doesn't make her fold a queen. If she's someone who never does, you've picked a beautiful card for a bad idea.",
        },
        {
          kind: "question",
          question: {
            id: "then-turn-it-round",
            think: "read",
            concepts: ["blocker", "bluff-catcher"],
            kind: "choice",
            prompt:
              "Good players know all that. So when a good player bets big on a river like this, and *you've* got the [As], what have you just learned?",
            options: [
              {
                id: "both",
                label: "Fewer flushes, and his favorite bluff is gone too",
                verdict: "best",
                why: "It cuts his value and his bluffs at once. You have to look at how much of each.",
              },
              {
                id: "call",
                label: "That he can't have it, so call",
                verdict: "wrong",
                why: "He can't have *that* one. He's got other flushes, and you've got the card he'd be bluffing with.",
              },
              {
                id: "bluff",
                label: "That he's bluffing",
                verdict: "wrong",
                why: "If anything you've removed the most natural bluff there is.",
              },
            ],
            explain:
              "The best card to bluff with is often a poor one to call with, for exactly the same reason. You'll see both in a minute.",
          },
        },
      ],
    },
    {
      id: "too-wide-to-matter",
      title: "Mostly it's too early",
      table: { spot: threeSpades, at: { street: "flop", acts: 1 } },
      blocks: [
        {
          kind: "text",
          text: "Back up to the flop in the same hand, [Js 8s 3d]. He's got about 258 combos here. How many have the ace of spades in them? **Sixteen.** Your famous ace has removed 6% of nothing in particular.\n\nThat's why nobody should be saying “blocker” on a flop in a pot with one raise. The lists are so long that two cards vanish into them.",
        },
        {
          kind: "question",
          question: {
            id: "where-it-matters",
            think: "read",
            concepts: ["blocker"],
            kind: "choice",
            prompt: "Where does one card in your hand change the most?",
            options: [
              {
                id: "wide-flop",
                label: "A small flop bet against a loose caller",
                verdict: "wrong",
                why: "He's got a few hundred combos. You've made a dent in the paint.",
              },
              {
                id: "short-list",
                label: "A big river bet in a re-raised pot",
                verdict: "best",
                why: "By then he has a couple of dozen hands. Taking out five or six is a big piece.",
              },
              {
                id: "any",
                label: "The same everywhere. A card's a card",
                verdict: "wrong",
                why: "It's the same card. It's a different share.",
              },
            ],
            explain:
              "Before the flop, one ace in your hand cuts his A-A from 6 combos to 3. If he only four-bets aces and kings, that's a quarter of his whole range. Against a man who limps a third of the deck you'd never notice.",
          },
        },
        {
          kind: "callout",
          tone: "key",
          title: "Last in the queue",
          text: "Who is he, what's he done, what's left, is it close? *Then* your two cards. They're there to break a tie. They've no business starting the conversation.",
        },
      ],
    },
    {
      id: "clever-argument",
      title: "The argument that sounds clever",
      blocks: [
        {
          kind: "text",
          text: "You'll hear this one: “I had the nut blocker, so I called.” Try taking the first half away. Would he have called without it? If the answer's “no, it was a clear fold”, then the blocker didn't make it a call. A third off a pile that beats you *every time* leaves two thirds of a pile that beats you every time.\n\nSolvers care about blockers a lot, because they've already got everything else exactly right and there's only the tie left to break. That's their job here as well. It just doesn't come up as often when the person across the table never bluffs.",
        },
        {
          kind: "callout",
          tone: "trap",
          title: "Holding the bluff yourself",
          text: "Everyone checks if they're blocking the good hands. Hardly anyone checks if they're blocking the **bluffs**. Name the hand he'd be bluffing with. Then look down and see if you're holding it.",
        },
      ],
    },
    {
      id: "what-if",
      title: "One card, moved around",
      blocks: [
        {
          kind: "what-if",
          whatIf: {
            id: "the-ace",
            title: "$60 into $45",
            start: {
              table: { spot: threeSpades },
              question: {
                id: "start",
                think: "choose",
                concepts: ["blocker", "bluff-catcher"],
                kind: "act",
                prompt:
                  "The reg bets $60. You have [As Jh]. You think he bets his flushes, and about half of his missed straight draws.",
                options: [
                  {
                    id: "fold",
                    act: "fold",
                    verdict: "fine",
                    why: "It's close, and if he bluffs a little less than you think, this is right.",
                  },
                  {
                    id: "call",
                    act: "call",
                    verdict: "best",
                    why: "14 flushes against 9 bluffs. You win 39% and need 36%.",
                  },
                  {
                    id: "raise",
                    act: "raise",
                    size: 0.8,
                    verdict: "wrong",
                    why: "Turning a hand that wins sometimes into one that has to fold out a flush.",
                  },
                ],
                explain:
                  "By a whisker, and only because of the ace. When it's this close, remember which of your guesses it's resting on.",
              },
            },
            twists: [
              {
                id: "no-spade",
                changes: "cards",
                from: "start",
                say: "Same spot, same guesses. You have [Ah Jc].",
                table: { spot: noSpade },
                question: {
                  id: "no-spade",
                  think: "read",
                  concepts: ["blocker"],
                  kind: "choice",
                  prompt: "Which pile changed?",
                  options: [
                    {
                      id: "bluffs",
                      label: "Only the bluffs: he can have the bare ace now",
                      verdict: "wrong",
                      why: "The bluffs on this board are missed straight draws. The ace was never in them.",
                    },
                    {
                      id: "both",
                      label: "Both, about equally",
                      verdict: "wrong",
                      why: "Then nothing would have changed. It did: 39% became 30%.",
                    },
                    {
                      id: "flushes",
                      label: "Only the flushes: 14 went up to 21",
                      verdict: "best",
                      why: "The ace-high ones are back.",
                    },
                  ],
                  explain:
                    "30% against a price of 36%. The same pair of jacks is now a fold, by about as much as it was a call.",
                },
                shift:
                  "Your hand is just as strong. He's just as likely to bluff. Seven hands that were impossible aren't any more, and that was enough because it was sitting on the line already.",
              },
              {
                id: "monotone",
                changes: "board",
                from: "start",
                say: "You've got the [As] back. But this time all three spades came on the **flop**, [Js 8s 3s], and the river's a harmless [2d].",
                table: { spot: threeOnFlop },
                question: {
                  id: "monotone",
                  think: "read",
                  concepts: ["blocker", "monotone"],
                  kind: "choice",
                  prompt: "What does a reg usually *bluff* with when the flop came all one suit?",
                  options: [
                    {
                      id: "bare-ace",
                      label: "The lone ace of that suit. And you've got it",
                      verdict: "best",
                      why: "It's why he'd have called the flop with A-T or A-9, and why he'd bet now as if he had the flush. With the ace in your hand, he has neither of those.",
                    },
                    {
                      id: "missed",
                      label: "Missed straight draws, as before",
                      verdict: "wrong",
                      why: "Most of those folded when three spades came at once. They'd be drawing to a hand that already loses.",
                    },
                    {
                      id: "anything",
                      label: "Anything. He's a reg",
                      verdict: "wrong",
                      why: "He had to call the flop with it first.",
                    },
                  ],
                  explain:
                    "Without your ace he'd have 21 flushes and 6 of those bluffs, the A-T and A-9 with the [As]. With it, 14 flushes and **none**. Fewer flushes, and you're worse off.",
                },
                shift:
                  "The same card in your hand, and it switched sides. On the first board it was in his flushes only. Here it was in all of his bluffs. Always ask which pile.",
              },
              {
                id: "nit",
                changes: "player",
                from: "start",
                say: "Back to the first board. You have [As Jh]. A nit bets $60. Four hours, no bluffs.",
                table: { spot: nitBets },
                question: {
                  id: "nit",
                  think: "choose",
                  concepts: ["nit", "blocker"],
                  kind: "act",
                  prompt: "$60, and you've got the ace of spades.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "best",
                      why: "Flushes on one side and nothing on the other. Take a few flushes away and it's still that.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "wrong",
                      why: "There's no second pile. You could hold half the spades in the deck and it'd still be a flush.",
                    },
                    {
                      id: "raise",
                      act: "allin",
                      verdict: "wrong",
                      why: "He's not folding a flush because you might have a better one.",
                    },
                  ],
                  explain:
                    "The ace took out some of his flushes, just as it did against the reg. There's nothing left over for you to beat.",
                },
                shift:
                  "Your blocker did precisely the same job as at the start. What changed is that there wasn't a close decision for it to break.",
              },
            ],
            lesson:
              "One ace: a call, a fold without it, a trap, and a waste of time. The card didn't decide any of those. The two piles did.",
          },
        },
      ],
    },
  ],
  takeaways: [
    "Don't say “I block it”. Say what share of which pile.",
    "Calling, you want his bluffs left alone. Check that you aren't holding one.",
    "Blockers break ties. If it isn't close, put them away.",
  ],
  drills: [
    {
      id: "share-of-kings",
      table: { spot: kingsBlock },
      tags: tags(1, "turn", "in", ["rec"], { depth: "normal" }),
      questions: [
        {
          id: "king-jacks",
          think: "read",
          concepts: ["blocker", "combo"],
          kind: "number",
          prompt:
            "There's a king on the board and you hold another. How many combos of K-J are left for her? With only the board's king gone it would be 12.",
          hint: "Two kings, four jacks.",
          answer: 8,
          within: 0,
          unit: "combos",
          explain: "2 × 4 = 8. Your king took a third of her K-Js.",
        },
        {
          id: "good-or-bad",
          think: "read",
          concepts: ["blocker", "value-target"],
          kind: "choice",
          prompt: "You have K-Q and you'd like to be paid. Is it good news that you hold a king?",
          options: [
            {
              id: "good",
              label: "Good. She's less likely to have me beaten",
              verdict: "fine",
              why: "True. The hands it removes most are worse kings, though, and those were your customers.",
            },
            {
              id: "bad",
              label: "Bad. You'd rather have aces",
              verdict: "wrong",
              why: "You'd rather have aces for other reasons.",
            },
            {
              id: "both-ways",
              label: "Good for being ahead, bad for being paid",
              verdict: "best",
              why: "The worse kings you want calls from are the same ones you've used up.",
            },
          ],
          explain:
            "It's normal. A big hand always eats some of its own customers. It isn't a reason to stop betting. There are 24 worse kings and a pile of sevens left.",
        },
      ],
    },
    {
      id: "two-queens",
      whatIf: {
        id: "which-queen",
        title: "Top pair, two ways",
        start: {
          table: { spot: missedHearts },
          question: {
            id: "spade-ace",
            think: "read",
            concepts: ["bluff-catcher", "unblock"],
            kind: "choice",
            prompt:
              "The reg bets $50 into $45, and you've seen him do this twice with a busted draw. You hold [As Qd]. What do your cards do to his bluffs?",
            options: [
              {
                id: "leave",
                label: "Leave them alone. They're all still possible",
                verdict: "best",
                why: "No heart in your hand, so all 21 of them can be there.",
              },
              {
                id: "remove",
                label: "Take some out, because you hold an ace",
                verdict: "wrong",
                why: "Not the ace that matters. His missed draws are two hearts.",
              },
              {
                id: "nothing",
                label: "It doesn't matter what I hold with top pair",
                verdict: "wrong",
                why: "It's a big river bet with a short list behind it. That's where it matters most.",
              },
            ],
            explain:
              "About 21 combos of missed hearts and 14 of two pair and sets. If he fires them all, you're ahead. If he fires half, it's still a fine call.",
          },
        },
        twists: [
          {
            id: "heart-ace",
            changes: "cards",
            from: "start",
            say: "Same bet. Swap the ace: now it's [Ah Qd].",
            table: { spot: missedHeartsAce },
            question: {
              id: "heart-ace",
              think: "read",
              concepts: ["blocker", "bluff-catcher"],
              kind: "choice",
              prompt: "How does that change things if you're thinking of calling?",
              options: [
                {
                  id: "worse",
                  label: "Worse. I'm holding part of what I wanted to see",
                  verdict: "best",
                  why: "21 missed hearts became 12. His sets and two pair are still 14.",
                },
                {
                  id: "better",
                  label: "Better. I'm holding the nut flush card",
                  verdict: "wrong",
                  why: "There's no flush. The hearts all missed, and those were the hands you could beat.",
                },
                {
                  id: "same",
                  label: "The same. Ace-queen's ace-queen",
                  verdict: "wrong",
                  why: "It is, if he shows you two pair. It isn't when you count what he's bluffing with.",
                },
              ],
              explain:
                "If it's a call with the [As] by a little, it can be a fold with the [Ah]. The pretty ace is the ugly one here.",
            },
            shift:
              "You have the same pair, the same kicker and the same price. The ace of hearts used up the ace-high draws, and those were nearly half his bluffs.",
          },
        ],
        lesson:
          "On a river where a draw missed, the best cards to call with are the ones that have nothing to do with it.",
      },
      questions: [],
      tags: tags(2, "river", "in", ["reg"]),
    },
    {
      id: "which-bluff",
      whatIf: {
        id: "seven-six",
        title: "Seven-high on the river",
        start: {
          table: { spot: spadesMissed },
          question: {
            id: "hearts",
            think: "read",
            concepts: ["unblock", "bluff"],
            kind: "choice",
            prompt:
              "The spades missed and he checks. He folds missed draws and calls with pairs he likes. If you're going to bluff, what do you want him to hold?",
            options: [
              {
                id: "eight",
                label: "An eight",
                verdict: "wrong",
                why: "He's fond of eights. That's a call.",
              },
              {
                id: "spades",
                label: "Two spades",
                verdict: "best",
                why: "They fold, and nearly all of them beat your seven-high.",
              },
              {
                id: "nothing",
                label: "It makes no difference to a bluff",
                verdict: "wrong",
                why: "A bluff only works on hands that fold. You want those to be there.",
              },
            ],
            explain:
              "With [7h 6h] you hold no spades, so he can have about 19 combos of missed ones.",
          },
        },
        twists: [
          {
            id: "spades",
            changes: "cards",
            from: "start",
            say: "Now you have [7s 6s]. You've missed the same draw he did.",
            table: { spot: spadesMissedSpades },
            question: {
              id: "spades",
              think: "read",
              concepts: ["blocker", "unblock"],
              kind: "choice",
              prompt: "How does it compare as a hand to bluff with?",
              options: [
                {
                  id: "better",
                  label: "Better. My draw missed, so I have to bluff",
                  verdict: "wrong",
                  why: "It's how it feels. He doesn't know what you missed, and it doesn't make him fold.",
                },
                {
                  id: "same",
                  label: "Same. Seven-high is seven-high",
                  verdict: "wrong",
                  why: "At showdown, yes. You're not trying to get to showdown.",
                },
                {
                  id: "worse",
                  label: "Worse. I'm holding part of what folds",
                  verdict: "best",
                  why: "19 missed spade hands became 13. His kings and eights didn't change at all.",
                },
              ],
              explain:
                "The busted flush draw feels like the natural bluff, and against someone who folds his own busted draws it's the wrong one.",
            },
            shift:
              "Your hand is worth nothing either way. What changed is how many times he's got the hand you're hoping for.",
          },
        ],
        lesson:
          "Bluff with cards that leave the folders in his hand. There's a whole lesson on which misses to use later on.",
      },
      questions: [],
      tags: tags(2, "river", "in", ["rec"], { depth: "normal" }),
    },
    {
      id: "does-it-matter-yet",
      table: { spot: wideFlop },
      tags: tags(1, "flop", "in", ["station"], { depth: "normal" }),
      questions: [
        {
          id: "flop-blocker",
          think: "read",
          concepts: ["blocker"],
          kind: "choice",
          prompt:
            "You have [Ac Kd] on [Tc 6c 3h] and your neighbor mutters that you “block the nut flush draw”. The station calls with about half the deck. How much does it matter?",
          options: [
            {
              id: "bluff",
              label: "Enough to bet: he has fewer draws to call with",
              verdict: "wrong",
              why: "He also calls with tens, sixes, threes and two overcards. You've removed almost none of that.",
            },
            {
              id: "none",
              label: "Not at all, for now",
              verdict: "best",
              why: "A few combos out of several hundred.",
            },
            {
              id: "lots",
              label: "A lot. It's the most important card in the deck here",
              verdict: "wrong",
              why: "It's the most important card for making *your* flush. That's a different thing.",
            },
          ],
          explain:
            "Wide list, early street, person who calls anyway. Three reasons to never have brought it up.",
        },
      ],
    },
    {
      id: "aces-with-the-ace",
      table: { spot: nitShoves },
      tags: tags(2, "turn", "in", ["nit"], { depth: "normal" }),
      questions: [
        {
          id: "whats-the-case",
          think: "read",
          concepts: ["blocker", "nit"],
          kind: "choice",
          prompt:
            "The nit check-raises all in on [Qd 7d 4c 9d]. You have aces with the [Ad]. Which of these is worth something?",
          options: [
            {
              id: "cant-have",
              label: "He can't have the nut flush, so he may be bluffing",
              verdict: "wrong",
              why: "He can have any other flush, and sets. He hasn't got a bluffing pile.",
            },
            {
              id: "strong",
              label: "Aces are too good to fold here",
              verdict: "wrong",
              why: "They're one pair, facing the first raise he's made in an hour.",
            },
            {
              id: "outs",
              label: "I've got a flush draw to beat him with",
              verdict: "best",
              why: "Nine diamonds, or seven if he has two of them. That's a real thing and you can price it.",
            },
          ],
          explain:
            "The ace is helping you as an *out*. As a blocker it takes a few flushes off a list with no bluffs on it, which is worth nothing.",
        },
        {
          id: "act",
          think: "choose",
          concepts: ["pot-odds", "nit"],
          kind: "act",
          prompt: "$140 more to call. The pot's $261 with his shove in it.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "You need 35% and a diamond comes about one time in five, less if he's holding two.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "You'd need him to do this with a queen fairly often. He's a nit.",
            },
          ],
          explain:
            "Against someone who shoves draws and top pairs you'd call and be glad of the redraw. He isn't that person, whatever you're holding.",
        },
      ],
    },
    {
      id: "ace-five",
      table: { spot: fourBet },
      tags: tags(2, "pre", "in", ["reg"], { pot: undefined }),
      questions: [
        {
          id: "why-ace-five",
          think: "read",
          concepts: ["blocker", "3-bet"],
          kind: "choice",
          prompt:
            "People re-raise [Ac 5c] as a bluff more than [6c 5c]. What's the ace doing for them?",
          options: [
            {
              id: "cuts-top",
              label: "Making A-A and A-K less likely to be waiting",
              verdict: "best",
              why: "A-A drops from 6 combos to 3, and A-K from 16 to 12. Those are the hands that raise you back.",
            },
            {
              id: "pair",
              label: "Making a big pair when called",
              verdict: "wrong",
              why: "It'll pair, and then you're out-kicked by nearly every ace that called. The ace earns its keep before the flop.",
            },
            {
              id: "looks",
              label: "Nothing. It just looks better",
              verdict: "wrong",
              why: "It does one real thing, and it's about his hand rather than yours.",
            },
          ],
          explain:
            "Before the flop is one of the few places it matters early, because the hands that fight back are such a short list. Seven gone out of twenty-two is about a third.",
        },
        {
          id: "how-much",
          think: "read",
          concepts: ["blocker"],
          kind: "choice",
          prompt: "Would you re-raise it against someone who calls every re-raise?",
          options: [
            {
              id: "no",
              label: "No. The blocker stops them raising, not calling",
              verdict: "best",
              why: "They'd call with K-Q and pocket nines, and now you have ace-five.",
            },
            {
              id: "yes",
              label: "Yes. They still have fewer aces",
              verdict: "wrong",
              why: "Fewer aces, and everything else. You wanted folds.",
            },
          ],
          explain: "The question about the person came first and it was already answered.",
        },
      ],
    },
    {
      id: "clever-or-not",
      tags: tags(2, "river", "in", [], { depth: undefined }),
      questions: [
        {
          id: "sort",
          think: "read",
          concepts: ["blocker", "read"],
          kind: "sort",
          prompt: "Five things said after a hand. Which ones hold up?",
          buckets: [
            { id: "sound", label: "Holds up" },
            { id: "clever", label: "Only sounds clever" },
          ],
          items: [
            {
              id: "share",
              label: "“I had an ace, so he couldn't have aces”",
              in: "clever",
              why: "He could. Three combos, where there had been six.",
            },
            {
              id: "bluff",
              label: "“I bluffed because I had the king, and kings were what called me”",
              in: "sound",
            },
            {
              id: "tie",
              label: "“It was close, and I had one of his bluffs, so I folded”",
              in: "sound",
            },
            {
              id: "nit",
              label: "“He never bluffs, but I had the blocker, so I called”",
              in: "clever",
              why: "The sentence was over at “never bluffs”.",
            },
            {
              id: "flop",
              label: "“I raised the flop because I blocked his top pair”",
              in: "clever",
              why: "On a flop against a wide range? It took out a few percent.",
            },
          ],
          explain:
            "The good ones say which pile and start from a spot that was already close. The bad ones start from the card.",
        },
      ],
    },
    {
      id: "king-of-diamonds",
      table: { spot: wholeHand },
      tags: tags(3, "river", "in", ["reg"], { pot: "3bet" }),
      questions: [
        {
          id: "turn-list",
          think: "read",
          at: { street: "turn", acts: 3 },
          concepts: ["range", "3-bet-pot"],
          kind: "choice",
          prompt:
            "A re-raised pot. He called $60 on [Jd 8c 4d] and $140 on the [2s]. What's his list going into the river?",
          options: [
            {
              id: "sets",
              label: "Mostly sets, to call that much",
              verdict: "wrong",
              why: "Six or so combos of J-J and 8-8, and some of those raised. There are more pairs and draws.",
            },
            {
              id: "anything",
              label: "Any two diamonds, any jack",
              verdict: "wrong",
              why: "J-6 of diamonds folded before the flop. Keep the thread.",
            },
            {
              id: "jacks-draws",
              label: "A-J, tens, queens, and diamonds like A-Q or Q-T",
              verdict: "best",
              why: "What calls a re-raise from the hijack and then wants to stay twice.",
            },
          ],
          explain: "One pair, and a handful of suited diamonds that called a re-raise.",
        },
        {
          id: "river-diamond",
          think: "read",
          concepts: ["blocker", "combo"],
          kind: "choice",
          prompt:
            "River [6d], and he moves in. You hold the [Kd]. Which of his flushes did you just rule out?",
          options: [
            {
              id: "all",
              label: "Pretty much all of them",
              verdict: "wrong",
              why: "Only the ones with a king in them.",
            },
            {
              id: "none",
              label: "None that matter",
              verdict: "wrong",
              why: "In a list this short, three combos is a real share.",
            },
            {
              id: "king-ones",
              label: "K-Q and K-T of diamonds, and A-K",
              verdict: "best",
              why: "Three of his better ones. A-Q, A-T, Q-T, T-9 are still there.",
            },
          ],
          explain:
            "Something like three out of eight or nine. It's a decent slice. Now ask the other question.",
        },
        {
          id: "bluffs",
          think: "read",
          concepts: ["blocker", "bluff"],
          kind: "choice",
          prompt: "What would he be *bluffing* with, and are you holding it?",
          options: [
            {
              id: "missed-diamonds",
              label: "Missed diamonds",
              verdict: "wrong",
              why: "They didn't miss.",
            },
            {
              id: "few",
              label: "Not much: most of his draws got there",
              verdict: "best",
              why: "One natural one is left, T-9 without diamonds, and that's three combos. You aren't holding any of it.",
            },
            {
              id: "lots",
              label: "Plenty. He's a reg and he's shoving",
              verdict: "wrong",
              why: "Regs bluff when they've got something to bluff with. Look for it.",
            },
          ],
          explain:
            "The blocker cut one pile by a third. The other pile was almost empty before you looked. Walk T-9 back through the hand: it called a re-raise from the hijack, then $60, then $140 with eight outs. Some of the time it folded somewhere on the way.\n\nThe call needs 33%. Say five flushes shove. If all three T-9s got here and all three shove too, you're good three times in eight, and it's a call. If only one of them does, it's one in six. Add a set he'd shove and it's worse again. So it's kings, one pair, and a fold, unless you've seen this man shove a river with a draw that missed.",
        },
      ],
    },
    {
      id: "say-both-piles",
      table: { spot: threeSpades },
      tags: tags(2, "river", "in", ["reg"]),
      questions: [
        {
          id: "say",
          think: "read",
          concepts: ["blocker", "combo"],
          kind: "say",
          prompt:
            "Tell the table why the [As] mattered in this one. No jargon, and mention both piles.",
          model:
            "He's got either a flush or a straight draw that missed. My ace means he can't have the ace-high flushes, and that's about a third of them. It isn't in his missed draws, so those are all still there. It was close already, and that tipped it.",
          points: [
            "You named both piles",
            "You said what share the ace removed",
            "You checked that it wasn't in the bluffs",
            "You said it was close to begin with",
          ],
          explain:
            "Drop any one of the four and the argument falls over. The last one is the one people drop.",
        },
      ],
    },
  ],
};

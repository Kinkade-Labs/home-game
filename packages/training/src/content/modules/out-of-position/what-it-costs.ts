import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";
import {
  jackNine,
  kingQueen,
  kingQueenAce,
  kingQueenLast,
  kingQueenManiac,
  kingQueenShort,
  kingTenSmallBlind,
  ninesThreeWay,
} from "./spots";

const kingsFirst = jackNine("kings-first", "Kc Kd", "");

const eightSevenButton: Spot = {
  id: "out-of-position.87-button",
  blinds: [2, 5],
  stack: 1000,
  hero: "BTN",
  cards: "8s 7s",
  villains: { CO: { type: "rec" } },
  line: { pre: "CO raise 20" },
};
const eightSevenSmallBlind = vary(eightSevenButton, {
  id: "out-of-position.87-small-blind",
  hero: "SB",
  line: { pre: "CO raise 20, BTN fold" },
});
const eightSevenShort = vary(eightSevenButton, {
  id: "out-of-position.87-button-short",
  stack: 150,
});

const aceNineEarly: Spot = {
  id: "out-of-position.a9-early",
  hero: "UTG",
  cards: "Ac 9d",
  villains: { BTN: { type: "rec" }, CO: { type: "station" } },
  line: { pre: "" },
};

const queensStation: Spot = {
  id: "out-of-position.qq-station",
  hero: "HJ",
  cards: "Qh Qc",
  villains: {
    BTN: { type: "station", notes: "Calls twice with any pair. Hasn't bet at anybody tonight." },
  },
  line: { pre: "HJ raise 10, BTN call", flop: { cards: "Ts 6c 2d", acts: "" } },
};

const jacksPlan: Spot = {
  id: "out-of-position.jj-plan",
  blinds: [2, 5],
  stack: 1000,
  hero: "HJ",
  cards: "Js Jd",
  villains: {
    BTN: {
      type: "rec",
      notes: "Bets when it's checked to them, more often than not. Rarely bets twice.",
    },
  },
  line: { pre: "HJ raise 20, BTN call", flop: { cards: "8h 6h 3c", acts: "HJ check, BTN bet 30" } },
};

const flushDrawFirst: Spot = {
  id: "out-of-position.flush-draw-first",
  blinds: [2, 5],
  stack: 600,
  hero: "BB",
  cards: "Ah 6h",
  villains: { CO: { type: "rec", notes: "Bets again on most turns when they bet the flop." } },
  line: { pre: "CO raise 20, BB call", flop: { cards: "Kh 9h 4s", acts: "BB check, CO bet 30" } },
};

const aceJackCrowd: Spot = {
  id: "out-of-position.aj-crowd",
  blinds: [2, 5],
  stack: 1000,
  hero: "UTG",
  cards: "As Jd",
  villains: { CO: { type: "rec" }, BTN: { type: "rec" } },
  line: { pre: "UTG raise 20, CO call, BTN call", flop: { cards: "Jh Th 8s", acts: "" } },
};

const acesShort: Spot = {
  id: "out-of-position.aa-short",
  blinds: [1, 2],
  stack: 110,
  hero: "UTG",
  cards: "Ad Ac",
  villains: { CO: { type: "rec", notes: "Bought in short and has been calling since." } },
  line: { pre: "UTG raise 12, CO call", flop: { cards: "Ts 8s 4h", acts: "" } },
};

export const whatItCosts: Lesson = {
  id: "out-of-position.what-it-costs",
  title: "What the seat costs",
  asks: "What actually gets harder when I'm first?",
  summary: "Where the money goes when you act first, and the three ways to lose less of it.",
  teaches: ["out-of-position", "position", "realize-equity"],
  steps: [
    {
      id: "same-hand",
      title: "Good hand, bad chair",
      table: { spot: kingQueen },
      blocks: [
        {
          kind: "text",
          text: "You raise [Kd Qs], only the button calls, and the flop is [Kh 8c 3d]. That's a very nice flop. You'd still swap chairs with the button if they'd let you.\n\nPeople say “position matters” the way they say “eat vegetables”. So let's be exact about it. Some things are harder from here and some aren't.",
        },
        {
          kind: "question",
          question: {
            id: "harder-or-same",
            think: "read",
            concepts: ["out-of-position", "position"],
            kind: "sort",
            prompt: "You're first on every street from now on. Harder, or no different?",
            buckets: [
              { id: "harder", label: "Harder from here" },
              { id: "same", label: "No different" },
            ],
            items: [
              {
                id: "their-hands",
                label: "Working out which hands call $20 on the button",
                in: "same",
                why: "They called before any of this. Same list from either chair.",
              },
              {
                id: "price",
                label: "The price when somebody bets $30",
                in: "same",
                why: "Arithmetic doesn't know where you're sitting.",
              },
              {
                id: "turn-bet",
                label: "Whether to bet the turn after they call",
                in: "harder",
                why: "On the button you'd see them check first. Here you say it, then they answer.",
              },
              {
                id: "free-card",
                label: "Getting a draw to the river for nothing",
                in: "harder",
                why: "You can check. They get to decide whether that was free.",
              },
              {
                id: "thin-river",
                label: "A small river bet with one pair",
                in: "harder",
                why: "Bet and you can be raised. Check and they may just turn it over.",
              },
              {
                id: "ahead",
                label: "How many of their hands K-Q beats right now",
                in: "same",
                why: "Nearly all of them, whoever goes first.",
              },
            ],
            explain:
              "The reading and the sums are the same. What gets worse is **deciding**, because every choice you make comes before theirs, and every choice they make comes after yours.",
          },
        },
      ],
    },
    {
      id: "one-answer-short",
      title: "One answer short, all night",
      table: { spot: kingQueen },
      blocks: [
        {
          kind: "text",
          text: "Follow K-Q down to the river from both chairs. Nobody does anything strange. The hand just keeps asking the person in front to speak first.",
        },
        {
          kind: "compare",
          head: ["Street", "You're last", "You're first"],
          rows: [
            ["Flop", "They've checked. Bet.", "Bet, and find out later what they think"],
            [
              "Turn",
              "They check. Bet again, or take a free card",
              "Bet into someone who just called, or check and maybe face $60",
            ],
            [
              "River",
              "They check. Bet $70, or turn it over",
              "Bet and risk a raise, or check and hope they do it for you",
            ],
          ],
        },
        {
          kind: "text",
          text: "None of those right-hand boxes is a disaster. Each one costs a little. You bet into a hand that was going to raise, or check when they'd have paid, or fold a hand that would have won if you'd got to see it. That's what people mean by failing to {realize-equity|realize your equity}: the cards were worth 40% of the pot, and you left with less because of all the places you had to guess.\n\nRaising before the flop doesn't change it, and neither does betting first after it. The seat is the seat until the next deal. Even a computer playing perfectly wins less with the same cards from here. It copes the way you will: fewer hands, and a lot of checking.",
        },
      ],
    },
    {
      id: "per-decision",
      title: "The bill comes per decision",
      table: { spot: kingQueenShort },
      blocks: [
        {
          kind: "text",
          text: "Same cards, same flop. This time you both sat down with $120, so there's $47 in the middle and $100 behind instead of $980.",
        },
        {
          kind: "question",
          question: {
            id: "short-seat",
            think: "predict",
            concepts: ["position", "spr"],
            kind: "choice",
            prompt: "How much is the button's chair worth to them now?",
            options: [
              {
                id: "same",
                label: "The same. Last is last, whatever's behind",
                verdict: "wrong",
                why: "Last is still last. There just isn't much left to be last about.",
              },
              {
                id: "less",
                label: "Much less. There's one real decision left, maybe two",
                verdict: "best",
                why: "Bet $35 and there's $65 left for a $117 pot. You were never folding, so what is there for them to outwait?",
              },
              {
                id: "more",
                label: "More. A short stack can't afford a wrong guess",
                verdict: "wrong",
                why: "The guesses got smaller and fewer. The painful one is the $400 river, and that's gone.",
              },
            ],
            explain:
              "You pay for the seat each time you have to act without their answer. At $980 behind there could be four or five of those, and the last is the size of your stack. At $100 there's one bet, maybe two, then the cards settle it.",
          },
        },
        {
          kind: "callout",
          tone: "key",
          title: "Fewer guesses, smaller bill",
          text: "You can't buy the seat back. You can arrange to need it less: **play fewer hands** from it, **decide earlier**, and with a big hand and a short stack, **shorten the hand**.",
        },
      ],
    },
    {
      id: "fewer-hands",
      title: "The cheapest fix happens before the flop",
      table: { spot: kingTenSmallBlind },
      blocks: [
        {
          kind: "question",
          question: {
            id: "kt-small-blind",
            think: "choose",
            concepts: ["out-of-position", "domination"],
            kind: "act",
            prompt:
              "The button makes it $20. You have $2 in, and a {station} in the big blind still to act.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "best",
                why: "You save $18 now and three streets of guessing with a ten for a kicker.",
              },
              {
                id: "call",
                act: "call",
                verdict: "wrong",
                why: "Say you flop a king. Now you're first with a so-so kicker, for the whole hand. That's the *good* flop.",
              },
              {
                id: "raise",
                act: "raise",
                to: 80,
                verdict: "wrong",
                why: "Against someone who folds to a re-raise, fine now and then. This button came to see flops, and so did the big blind.",
              },
            ],
            explain:
              "On the button K-T is a normal hand. In the small blind it's first on every street, against everyone. When it misses it's nothing, and when it hits it makes one pair with a kicker you'll be apologising for. Fold it and nobody can charge you anything.",
          },
        },
        {
          kind: "text",
          text: "“Play tighter out of position” is true and not much help. Here's the useful version: fold the hands whose good result is a **medium pair with a question attached**. K-T, Q-J offsuit, A-9 offsuit. Keep the ones that either flop big or flop nothing, and the ones that were strong before you saw a card.",
        },
      ],
    },
    {
      id: "let-them-go",
      title: "Then let them go first",
      table: { spot: kingsFirst },
      blocks: [
        {
          kind: "text",
          text: "New hand. [Kc Kd], and the flop is [Js 9s 2c]. You raised, so everybody's waiting for you to bet. There's one way to make the button speak before you do, and it's to **check**.\n\nPeople hear “check” and think “give up”. From the first seat it's closer to asking a question. They now have to put a bet out, or not, and pick a size, while all you've told them is nothing.",
        },
        {
          kind: "text",
          text: "Against most live players that's a good trade, because of what they do with it. They bet too often on boards like this, since any jack or nine is nervous. They bet big when they like their hand and small when they don't. And when they check behind, they've usually told you there's no monster over there.\n\nCompare the other way. You bet $30, they call. What do they have? A jack, a nine, a draw, a pair of sevens, a feeling. You've built a pot and learned next to nothing, and it's your turn again.",
        },
        {
          kind: "callout",
          tone: "trap",
          title: "“I raised, so I bet”",
          text: "A small, automatic bet from first position, into somebody who calls with everything and wakes up later. You arrive at the turn with a bigger pot, no idea, and the first word. If you can't say what the bet is for, check.",
        },
      ],
    },
    {
      id: "when-to-bet",
      title: "So do you check the king-queen?",
      table: { spot: kingQueen },
      blocks: [
        {
          kind: "question",
          question: {
            id: "kq-flop",
            think: "choose",
            concepts: ["value-target", "out-of-position"],
            kind: "act",
            prompt:
              "Back to K-Q on [Kh 8c 3d]. The button is a {rec} who called a turn last week with third pair.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "fine",
                why: "It isn't terrible, and it's right against somebody who can't resist betting. On this quiet a board, most people can.",
              },
              {
                id: "bet",
                act: "bet",
                size: 0.64,
                verdict: "best",
                why: "Worse kings, eights and pocket pairs call this, and plenty of them call another.",
              },
              {
                id: "big",
                act: "bet",
                size: 1.5,
                verdict: "wrong",
                why: "The eights and sevens leave, and they were the point.",
              },
            ],
            explain:
              "The check is worth something when it gets a bet out of them. Nothing here is scary: no flush draw, no straight draw worth the name. Hands like K-J and eights will happily check it down. But they'll **call**, and more than once. That's what earns a bet from the first seat: worse hands that pay twice.",
          },
        },
        {
          kind: "compare",
          head: ["", "[Js 9s 2c]", "[Kh 8c 3d]"],
          rows: [
            ["If you check", "Jacks and nines get nervous and bet", "Most of them shrug and check"],
            [
              "So your default",
              "Check, with nearly everything",
              "Bet your good kings, check the rest",
            ],
            ["What would flip it", "A station, who won't bet for you", "A {maniac}, who will"],
          ],
          note: "Checking from the first seat is a habit worth having. A bet is fine too, once it has a reason.",
        },
      ],
    },
    {
      id: "plan-early",
      title: "Plan it while nobody's looking at you",
      table: { spot: kingQueen },
      blocks: [
        {
          kind: "text",
          text: "Here's the other cheap fix. The turn card lands and it's on you at once. That's a bad moment to start thinking. The good moment is now, before the $30 goes in, while there's nothing to decide.\n\nThree questions are enough: what do I do on a card that changes nothing, on a card I don't like, and if they raise?",
        },
        {
          kind: "compare",
          head: ["If…", "Then"],
          rows: [
            [
              "The turn's a blank, like the [4s]",
              "Bet again, about $65. Same customers, still paying",
            ],
            ["An ace or something ugly", "Check. Call one normal bet, and don't fall in love"],
            [
              "They raise, flop or turn",
              "Fold unless it's tiny. On this board that's two pair or a set",
            ],
            [
              "They call twice",
              "On a quiet river, one more modest bet or a check. Never a big one",
            ],
          ],
        },
        {
          kind: "text",
          text: "Now the turn is a look-up. You'll be wrong sometimes and you can change your mind for a reason, but you won't be inventing a plan with the button staring at your hands.",
        },
      ],
    },
    {
      id: "the-ace",
      title: "Look it up",
      table: { spot: kingQueenAce },
      blocks: [
        {
          kind: "question",
          question: {
            id: "ace-turn",
            think: "choose",
            concepts: ["showdown-value", "out-of-position"],
            kind: "act",
            prompt: "You bet $30, they called, and here's the [As]. $107 in the middle.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "best",
                why: "You still win a fair share of these. You just don't want to play a big pot with second pair.",
              },
              {
                id: "bet",
                act: "bet",
                size: 0.6,
                verdict: "wrong",
                why: "Who calls? Aces, mostly. The eights that paid on the flop just got a reason to leave.",
              },
              {
                id: "bluffy",
                act: "bet",
                size: 1.2,
                verdict: "wrong",
                why: "You'd be turning a hand that often wins into a bluff at someone holding the ace.",
              },
            ],
            explain:
              "People call a small flop bet with ace-high all the time, and they just got there. Eights and smaller kings are still around too, so K-Q isn't dead: check, and one normal bet is worth a call.",
          },
        },
        {
          kind: "question",
          question: {
            id: "ace-turn-bet",
            think: "choose",
            concepts: ["pot-odds", "showdown-value"],
            kind: "choice",
            prompt:
              "You check and they bet $50. You need to win about one time in four. What's the plan say?",
            options: [
              {
                id: "call",
                label: "Call, and expect to be done if a real bet comes on the river",
                verdict: "best",
                why: "K-Q still beats eights, K-J and the occasional bet with nothing. That covers $50, not $50 and then $150.",
              },
              {
                id: "fold",
                label: "Fold. The ace beat me and they've bet it",
                verdict: "fine",
                why: "Right against someone tight. This one bets eights and a worse king here too, often enough for the price.",
              },
              {
                id: "raise",
                label: "Raise to $150 and find out if they've got it",
                verdict: "wrong",
                why: "Eights fold, aces don't. You'd pay $150 for something a $50 call tells you by the river.",
              },
            ],
            explain:
              "The plan was “one normal bet”, made when you were calm. $50 into $107 is a normal bet. If it had been $120, the plan says that's an ace.",
          },
        },
      ],
    },
    {
      id: "two-behind",
      title: "Now put two people behind you",
      table: { spot: ninesThreeWay },
      blocks: [
        {
          kind: "text",
          text: "Most pots in our game have a third person in them, and being first gets dearer with each one. Heads-up you're missing one answer. Here you were missing two, and the second of those people got to hear the first before saying anything.\n\nThe approach doesn't change. Check, let them talk, then listen to **both**. You have [9h 9s]. The cutoff bet $40, and the button called it.",
        },
        {
          kind: "question",
          question: {
            id: "nines-two-behind",
            think: "choose",
            concepts: ["multiway", "out-of-position"],
            kind: "act",
            prompt: "$40 to call, $147 in the middle.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "best",
                why: "One of them has a king far too often, and you've two streets left to be first on.",
              },
              {
                id: "call",
                act: "call",
                verdict: "wrong",
                why: "Against the cutoff alone it's close. The button heard that bet and still came along.",
              },
              {
                id: "raise",
                act: "raise",
                size: 0.8,
                verdict: "wrong",
                why: "You'd need two people to fold, and one of them has just said they like it.",
              },
            ],
            explain:
              "The price is lovely, 21%, and against hands like these nines win only about 19% even if you got to see every card for free. You won't. {multiway|Multiway}, a decent pair goes from “let's see” to “let's not”. The next module is all about these pots. For now: each person behind you is one more reason to check, and one more reason to have a real hand when you don't fold.",
          },
        },
      ],
    },
    {
      id: "the-approach",
      title: "The approach, start to finish",
      table: { spot: kingsFirst },
      blocks: [
        {
          kind: "text",
          text: "Put it together, in the order you'd use it. Kings on [Js 9s 2c] again, but it's the same list for any hand and any number of people.\n\n1. **Should I be in this?** Asked before the flop, when the answer's cheapest.\n2. **Who's left to speak, and what do they do when I check?** With two behind you, ask it about both.\n3. **Check, unless I can say why not.** Good reasons: worse hands that will call twice and won't bet, or not much money left.\n4. **What will I do about a small bet, a big one, and nothing?** Answer all three now.\n5. **How many more times will I have to go first?** If it's a lot, keep the pot down or get the money in.",
        },
        {
          kind: "callout",
          tone: "table",
          title: "What it sounds like in your head",
          text: "“They bet if I check, so I check. Small, I raise. Big, I call and look at the turn. If nobody bets, nobody's got much, and I bet the turn myself.” That's four decisions made while everyone's still looking at the flop.",
        },
        {
          kind: "text",
          text: "Every other lesson here fills in one of those lines. A second person behind you doesn't change the list. It changes the answers: more chance that somebody bets, more meaning in it when they do, and a better hand needed to carry on.",
        },
      ],
    },
    {
      id: "what-if",
      title: "Move one thing",
      blocks: [
        {
          kind: "what-if",
          whatIf: {
            id: "kq-seat",
            title: "K-Q on K-8-3",
            start: {
              table: { spot: kingQueen },
              question: {
                id: "start",
                think: "choose",
                concepts: ["value-target"],
                kind: "act",
                prompt: "You're first, the rec's on the button. $47 in the middle.",
                options: [
                  {
                    id: "check",
                    act: "check",
                    verdict: "fine",
                    why: "Safe. It mostly gets checked back, though, and then you've lost a bet.",
                  },
                  {
                    id: "bet",
                    act: "bet",
                    size: 0.64,
                    verdict: "best",
                    why: "Worse kings and eights pay it, and pay again.",
                  },
                ],
                explain: "A quiet board and a caller who won't bet it for you. So you bet.",
              },
            },
            twists: [
              {
                id: "maniac",
                changes: "player",
                from: "start",
                say: "The button is now a {maniac} who has bet every flop anybody checked.",
                table: { spot: kingQueenManiac },
                question: {
                  id: "maniac",
                  think: "choose",
                  concepts: ["maniac", "giving-rope"],
                  kind: "act",
                  prompt: "Same cards, same flop. You're first.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "best",
                      why: "They'll bet nothing-hands that would have folded to you.",
                    },
                    {
                      id: "bet",
                      act: "bet",
                      size: 0.64,
                      verdict: "fine",
                      why: "Kings and eights still call. You lose the bluffs, and there are a lot of bluffs.",
                    },
                  ],
                  explain:
                    "A bet gets money from hands that call. A check gets it from hands that bet. With this one the second list is much longer.",
                },
                shift:
                  "Your hand and the board are exactly the same. The person who puts the money in has changed, so now you let them.",
              },
              {
                id: "last",
                changes: "position",
                from: "start",
                say: "Back to the rec, and you've swapped chairs. They raised, you called on the button, and they've just checked.",
                table: { spot: kingQueenLast },
                question: {
                  id: "last",
                  think: "predict",
                  concepts: ["position"],
                  kind: "choice",
                  prompt: "You're betting about $30 from either chair. So what did moving buy you?",
                  options: [
                    {
                      id: "none",
                      label: "Not much: it's top pair and a bet both times",
                      verdict: "wrong",
                      why: "This street, true. There are two more, and they're where the seat earns its keep.",
                    },
                    {
                      id: "now",
                      label: "This flop bet: it should be a lot bigger now",
                      verdict: "wrong",
                      why: "The same eights and K-J have to call it. Their limit didn't move with your chair.",
                    },
                    {
                      id: "later",
                      label: "Every later street: they check or bet, then you choose",
                      verdict: "best",
                      why: "An ace on the turn is easy from here. They check, you check, and you've paid nothing.",
                    },
                  ],
                  explain:
                    "Same bet, same reason. The difference turns up later, when they have to tell you something before you spend.",
                },
                shift:
                  "The play on the flop stayed put. What changed is every decision you haven't got to yet, which is where the seat always hides its price.",
              },
              {
                id: "short",
                changes: "depth",
                from: "start",
                say: "First again, against the rec. You both started with $120.",
                table: { spot: kingQueenShort },
                question: {
                  id: "short",
                  think: "choose",
                  concepts: ["spr", "commitment"],
                  kind: "act",
                  prompt: "$47 in the middle, $100 behind.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "fine",
                      why: "No disaster at this depth. You'd be hoping they start it, and this one mostly calls.",
                    },
                    {
                      id: "bet",
                      act: "bet",
                      size: 0.75,
                      verdict: "best",
                      why: "$35 now leaves $65 for a pot of $117. Any turn, the rest goes in.",
                    },
                    {
                      id: "shove",
                      act: "allin",
                      verdict: "wrong",
                      why: "Kings call and eights think about it. Two bets get the same $100 from more hands.",
                    },
                  ],
                  explain:
                    "Two bets and it's done. An ace on the turn doesn't need a plan now either: with $65 left and $117 out there, you're in.",
                },
                shift:
                  "Still a bet, for a different reason. At $1,000 you bet because they pay twice. Here you bet to finish the hand before the seat can charge you for it.",
              },
            ],
            lesson:
              "The seat never moved in two of those, and its price did. It costs most with a lot behind and a quiet, sticky player. It costs least when somebody else does the betting or the money's nearly in.",
          },
        },
      ],
    },
  ],
  takeaways: [
    "First to act, ask one thing before you bet: will they bet if I check?",
    "Name your blank, your bad card and your answer to a raise before the chips go in.",
    "The cheapest pot to play from the worst seat is the one you folded before the flop.",
    "Two people behind you, two answers missing. Want a better hand.",
  ],
  drills: [
    {
      id: "a9-early",
      table: { spot: aceNineEarly },
      tags: { level: 1, street: "pre" },
      questions: [
        {
          id: "open",
          think: "choose",
          concepts: ["out-of-position", "domination"],
          kind: "act",
          prompt: "Under the gun, six-handed, five people to act behind you.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "It makes top pair with a poor kicker, and you'd play it first against anyone who calls behind.",
            },
            {
              id: "limp",
              act: "call",
              verdict: "wrong",
              why: "The same bad seat, and now with four people in it.",
            },
            {
              id: "raise",
              act: "raise",
              to: 10,
              verdict: "wrong",
              why: "The hands that call $10 in this game are better aces and small pairs. On the button, sure.",
            },
          ],
          explain:
            "What's the good flop? An ace, and then somebody calls twice and you're wondering about the nine. A hand whose best day looks like that wants the button or the muck.",
        },
      ],
    },
    {
      id: "three-fixes",
      tags: { level: 1 },
      questions: [
        {
          id: "which-fix",
          think: "goal",
          concepts: ["out-of-position"],
          kind: "sort",
          prompt: "Six complaints from the first seat. Which fix would have helped most?",
          buckets: [
            { id: "fewer", label: "Fold it before the flop" },
            { id: "earlier", label: "Plan earlier" },
            { id: "shorter", label: "Get it in" },
          ],
          items: [
            {
              id: "qt",
              label: "“I called in the small blind with Q-T and flopped a ten. Now what?”",
              in: "fewer",
              why: "Second-best kickers, first to act, whole hand. It was over at “called”.",
            },
            {
              id: "heart",
              label: "“The third heart came and I just sort of froze”",
              in: "earlier",
              why: "You could see two hearts on the flop. That was the time to decide.",
            },
            {
              id: "aces",
              label: "“Aces, $90 behind, $80 in the pot, and I was thinking about trapping”",
              in: "shorter",
              why: "One bet and it's in. Don't invent streets to be first on.",
            },
            {
              id: "bored",
              label: "“Under the gun with K-9 offsuit. I hadn't played one in an hour”",
              in: "fewer",
              why: "Boredom is a fold with a drink in it.",
            },
            {
              id: "called",
              label: "“I bet, they called, a four came, and I had no idea”",
              in: "earlier",
              why: "Cards that do nothing are most of the deck. Have an answer ready for them.",
            },
            {
              id: "set",
              label: "“Flopped a set on a wet board with one pot-sized bet left”",
              in: "shorter",
              why: "Every card you wait for helps somebody else.",
            },
          ],
          explain:
            "There are three places to save money: before the flop, before the turn, and by having less hand left to play. Most complaints about bad position are really about one of those.",
        },
      ],
    },
    {
      id: "qq-station",
      table: { spot: queensStation },
      tags: {
        level: 1,
        players: ["station"],
        street: "flop",
        depth: "normal",
        position: "out",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "will-they",
          think: "predict",
          concepts: ["station"],
          kind: "choice",
          prompt:
            "You raised queens and the button called. If you check, what happens next, most of the time?",
          options: [
            {
              id: "checks",
              label: "They check behind, and it's the turn",
              verdict: "best",
              why: "You've watched for an hour. They haven't bet at anyone.",
            },
            {
              id: "bets",
              label: "They bet a ten, and you can raise",
              verdict: "wrong",
              why: "A ten is a hand they love to call with. Betting it hasn't come up tonight.",
            },
            {
              id: "folds",
              label: "They lose interest in the pot",
              verdict: "wrong",
              why: "They'll be interested the moment you bet. That's the plan.",
            },
          ],
          explain:
            "Checking first only buys something if they do something with it. This person calls. They don't bet.",
        },
        {
          id: "flop",
          think: "choose",
          concepts: ["value-target", "station"],
          kind: "act",
          prompt: "$23 in the middle, $190 behind.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "wrong",
              why: "You gave the turn away for nothing, and there are aces and kings in the deck.",
            },
            {
              id: "small",
              act: "bet",
              size: 0.33,
              verdict: "fine",
              why: "Called. So would twice as much have been.",
            },
            {
              id: "big",
              act: "bet",
              size: 0.8,
              verdict: "best",
              why: "Tens, sixes, eights and ace-something all pay it.",
            },
          ],
          explain:
            "An {overpair} against somebody who calls and never bets: do the betting yourself, first seat or not. The seat makes the check the default. It doesn't make it compulsory.",
        },
      ],
    },
    {
      id: "suited-connector-seats",
      tags: { level: 2, street: "pre" },
      questions: [],
      whatIf: {
        id: "87",
        title: "Eight-seven of spades, three times",
        start: {
          table: { spot: eightSevenButton },
          question: {
            id: "button",
            think: "choose",
            concepts: ["position", "implied-odds"],
            kind: "act",
            prompt: "The cutoff makes it $20 at $2/$5. You're on the button with $1,000.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "fine",
                why: "Never a crime. This is about the best chance it gets, though.",
              },
              {
                id: "call",
                act: "call",
                verdict: "best",
                why: "Last to act, plenty behind, one person who pays people off.",
              },
              {
                id: "raise",
                act: "raise",
                to: 70,
                verdict: "wrong",
                why: "This rec raised because they like their hand, and people who like their hand call.",
              },
            ],
            explain:
              "It misses most flops. When it hits, you want to be last and you want a lot behind.",
          },
        },
        twists: [
          {
            id: "small-blind",
            changes: "position",
            from: "start",
            say: "Same raise. Now you're in the small blind.",
            table: { spot: eightSevenSmallBlind },
            question: {
              id: "small-blind",
              think: "choose",
              concepts: ["out-of-position", "realize-equity"],
              kind: "act",
              prompt: "The button folds. It's $18 more to you, and the big blind is still to act.",
              options: [
                {
                  id: "fold",
                  act: "fold",
                  verdict: "best",
                  why: "First on every street with a hand that usually needs two cards to get there.",
                },
                {
                  id: "call",
                  act: "call",
                  verdict: "wrong",
                  why: "You're $2 cheaper than the button was and in a far worse chair. That's a bad swap.",
                },
              ],
              explain:
                "Your draws now see the turn and then face a bet, instead of checking their way to the river. And the big blind can still wake up behind you.",
            },
            shift:
              "The cards, the raiser and the money are the same. Only your chair moved, and it took the call with it.",
          },
          {
            id: "short",
            changes: "depth",
            from: "start",
            say: "Back on the button. You both have $150.",
            table: { spot: eightSevenShort },
            question: {
              id: "short",
              think: "choose",
              concepts: ["implied-odds", "effective-stack"],
              kind: "act",
              prompt: "$20 to call, and $130 is all you could ever win from them after it.",
              options: [
                {
                  id: "fold",
                  act: "fold",
                  verdict: "best",
                  why: "You'd pay more than an eighth of the stacks to see a flop that misses you most of the time.",
                },
                {
                  id: "call",
                  act: "call",
                  verdict: "wrong",
                  why: "You're last, which is nice, but there's nothing much to be last for.",
                },
              ],
              explain:
                "Position is worth the most when there's money left to play for. Take the money away and the best seat in the house can't save eight-high.",
            },
            shift:
              "Your seat is the good one again and it's a fold anyway. The seat multiplies what's behind. Not much behind, not much to multiply.",
          },
        ],
        lesson: "One hand, one raise, one call out of three. It needed the seat **and** the money.",
      },
    },
    {
      id: "a6-one-card",
      table: { spot: flushDrawFirst },
      tags: {
        level: 2,
        players: ["rec"],
        street: "flop",
        depth: "normal",
        position: "out",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "next-card",
          think: "predict",
          concepts: ["out", "realize-equity"],
          kind: "number",
          prompt:
            "You have the nut flush draw, first to act. This person usually bets the turn as well. How often does a heart come on the **next card**?",
          hint: "Nine hearts left, 47 cards you haven't seen.",
          answer: 19,
          within: 2,
          unit: "%",
          explain:
            "9 out of 47 is 19%. The 35% people quote needs both cards, and from this seat the second one usually comes with another bill.",
        },
        {
          id: "call",
          think: "choose",
          concepts: ["pot-odds", "implied-odds"],
          kind: "act",
          prompt: "$30 to call into $72.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "wrong",
              why: "The best flush draw there is, an ace that sometimes wins by itself, and $550 to win when it comes.",
            },
            {
              id: "call",
              act: "call",
              verdict: "best",
              why: "The price asks for 29%. The heart is 19%, an ace helps now and then, and the money behind covers the gap.",
            },
            {
              id: "raise",
              act: "raise",
              size: 1.4,
              verdict: "fine",
              why: "A good play against somebody who folds. This one bet a king-high board and has a king quite often.",
            },
          ],
          explain:
            "It's a call from either seat. What the seat changes is why: on the button you're paying for two cards, here you're paying for one and for what they'll give you if it's a heart.",
        },
      ],
    },
    {
      id: "jj-three-cards",
      table: { spot: jacksPlan },
      tags: {
        level: 2,
        players: ["rec"],
        street: "flop",
        depth: "deep",
        position: "out",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "now",
          think: "choose",
          concepts: ["overpair", "check-raise"],
          kind: "act",
          prompt: "You checked jacks, and they bet $30 into $47.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "wrong",
              why: "You're ahead of most of what bets here.",
            },
            {
              id: "call",
              act: "call",
              verdict: "fine",
              why: "Keeps everything in. It also lets hearts and overcards come along cheaply.",
            },
            {
              id: "raise",
              act: "raise",
              size: 1.4,
              verdict: "best",
              why: "Eights, sixes with a kicker and hearts pay it, and nearly half the deck is about to annoy you.",
            },
          ],
          explain:
            "Jacks are good now and won't look as good on a queen, a king, an ace or a heart. Money goes in while it's easy.",
        },
        {
          id: "if-blank",
          think: "choose",
          concepts: ["barrel"],
          kind: "choice",
          prompt:
            "Say you raise and they call. Before the turn: what's the plan for a card like the [2s]?",
          options: [
            {
              id: "check",
              label: "Check and see what they do with it",
              verdict: "wrong",
              why: "They rarely bet twice. You'd be handing the hearts a free look.",
            },
            {
              id: "bet",
              label: "Bet again. The same eights and hearts are still paying",
              verdict: "best",
              why: "Nothing changed, so neither did the reason.",
            },
            {
              id: "decide",
              label: "Wait and decide when it comes",
              verdict: "wrong",
              why: "It has come. You're first, and they're watching you think.",
            },
          ],
          explain: "The blank is the commonest card in the deck. It deserves the first plan.",
        },
        {
          id: "if-king",
          think: "choose",
          concepts: ["scare-card", "overpair"],
          kind: "choice",
          prompt: "And if it's the [Kh] instead?",
          options: [
            {
              id: "bet",
              label: "Bet big and represent the king",
              verdict: "wrong",
              why: "They called a raise with an eight or two hearts. The hearts just got there, and the eight wasn't leaving for a story.",
            },
            {
              id: "small",
              label: "Bet small to find out where I am",
              verdict: "wrong",
              why: "Flushes raise and eights call. You'd have paid to be confused.",
            },
            {
              id: "check",
              label: "Check, and let go of a big bet",
              verdict: "best",
              why: "The flush came in and a king on top of it. This is what the bad card looks like.",
            },
          ],
          explain:
            "Two bad things in one card. If you've already said “heart, I check”, this costs you nothing more. If you haven't, it's usually about $80.",
        },
      ],
    },
    {
      id: "aj-two-callers",
      table: { spot: aceJackCrowd },
      tags: {
        level: 3,
        players: ["rec"],
        street: "flop",
        depth: "deep",
        position: "out",
        pot: "single",
        multiway: true,
      },
      questions: [
        {
          id: "after-check",
          think: "predict",
          concepts: ["wet", "multiway"],
          kind: "choice",
          prompt: "Two recs called you, and it's [Jh Th 8s]. If you check, what's likeliest?",
          options: [
            {
              id: "nobody",
              label: "It gets checked through",
              verdict: "wrong",
              why: "On king-eight-three, sure. On this, people with a piece can't sit still.",
            },
            {
              id: "somebody",
              label: "Somebody bets",
              verdict: "best",
              why: "Two chances, and any jack, two pair or worried ten wants to end this now.",
            },
          ],
          explain: "More people behind you and a board that moves both make a bet more likely.",
        },
        {
          id: "flop",
          think: "choose",
          concepts: ["out-of-position", "multiway"],
          kind: "act",
          prompt: "$67 in the middle, $980 behind. You're first.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "best",
              why: "You'll hear from both of them before you spend anything.",
            },
            {
              id: "bet",
              act: "bet",
              size: 0.5,
              verdict: "fine",
              why: "Worse jacks and draws do pay. When you're raised, and here you will be, you'll have no idea what to do.",
            },
            {
              id: "pot",
              act: "bet",
              size: 1.2,
              verdict: "wrong",
              why: "“Protecting” against Q-9 and T-8 doesn't work. They've already got there.",
            },
          ],
          explain:
            "Heads-up on a dry board this is a value bet all day. First against two, on a flop where Q-9 is a straight and J-T, J-8 and T-8 are all two pair, one pair wants to know more before it pays. Checking is how you find out for free.",
        },
      ],
    },
    {
      id: "aa-short",
      table: { spot: acesShort },
      tags: {
        level: 1,
        players: ["rec"],
        street: "flop",
        depth: "short",
        position: "out",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "flop",
          think: "choose",
          concepts: ["spr", "commitment"],
          kind: "act",
          prompt: "$27 in the middle and $98 behind. You're first.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "fine",
              why: "It works if they bet. If they don't, a spade or a jack comes free and you still can't fold.",
            },
            {
              id: "bet",
              act: "bet",
              size: 0.92,
              verdict: "best",
              why: "$25 now makes a $77 pot with $73 left. Two bets and the seat can't hurt you.",
            },
            {
              id: "tiny",
              act: "bet",
              size: 0.25,
              verdict: "wrong",
              why: "That's a $41 pot with $91 behind. You've added a street to a hand you wanted shorter.",
            },
          ],
          explain:
            "You're not folding aces for $98, so all that's left is getting it in while tens and spade draws still want to pay. Pick the size that makes the turn bet the last one.",
        },
      ],
    },
    {
      id: "which-hates-it",
      tags: { level: 2 },
      questions: [
        {
          id: "least-bothered",
          think: "read",
          concepts: ["position", "spr"],
          kind: "choice",
          prompt: "Four hands, all first to act on the flop. Which one minds the seat **least**?",
          options: [
            {
              id: "aces",
              label: "Aces on ten-high, $90 in the pot and $80 behind",
              verdict: "best",
              why: "One bet left. There's nothing to outwait.",
            },
            {
              id: "draw",
              label: "A flush draw, $30 in the pot and $400 behind",
              verdict: "wrong",
              why: "It wants a free card and doesn't get to ask for one.",
            },
            {
              id: "second",
              label: "Second pair, $47 in the pot and $700 behind",
              verdict: "wrong",
              why: "It wants a cheap showdown, and somebody else sets the price.",
            },
            {
              id: "top",
              label: "Top pair with a weak kicker, two callers behind",
              verdict: "wrong",
              why: "Two answers missing and a kicker it can't defend. It may hate it most.",
            },
          ],
          explain:
            "The seat hurts hands that want something cheap: a card, a showdown, a small bet called. It hardly touches a big hand with little left to bet.",
        },
      ],
    },
    {
      id: "say-the-approach",
      table: { spot: kingsFirst },
      tags: {
        level: 2,
        players: ["rec"],
        street: "flop",
        depth: "deep",
        position: "out",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "plan",
          think: "choose",
          concepts: ["out-of-position", "check-raise"],
          kind: "say",
          prompt:
            "Kings on [Js 9s 2c], first to act, a button who bets most flops you check. Say what you do now, and what you'll do with each answer you might get.",
          model:
            "I check, because they usually bet for me. A small bet is a worried hand or a draw, so I raise it big. A big bet is a jack or better, so I mostly call and look at the turn. If they check behind, nothing big is over there and I bet most turns myself. Spades and tens are the cards I don't like.",
          points: [
            "You checked for a reason that was about them",
            "You had a different answer for a small bet and a big one",
            "You knew what a check behind you means",
            "You named the bad turn cards before one arrived",
          ],
          explain:
            "That's the whole approach from the first seat, and the next two lessons are the middle of it: what to do with each size, and how to raise.",
        },
      ],
    },
  ],
};

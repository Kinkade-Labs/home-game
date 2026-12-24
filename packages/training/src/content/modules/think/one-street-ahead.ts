import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";
import { tens, tensRiver, tensRiverBig, tensRiverNine, tensRiverNit } from "./spots";

const topPairKing: Spot = {
  id: "think.a9-king-turn",
  hero: "BTN",
  cards: "Ah 9h",
  villains: { BB: { type: "rec", notes: "Folds flops with nothing. Bets big when they love it." } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "9c 5d 2s", acts: "BB check, BTN bet 14, BB call" },
    turn: { card: "Kc", acts: "BB check, BTN check" },
    river: { card: "7h", acts: "BB bet 25" },
  },
};
const topPairKingBig = vary(topPairKing, {
  id: "think.a9-king-river-big",
  line: { river: { card: "7h", acts: "BB bet 70" } },
});

const kingsWet: Spot = {
  id: "think.kk-whats-left",
  hero: "CO",
  cards: "Ks Kd",
  villains: { BB: { type: "rec", notes: "Bought in for $200. Draws are the reason they play." } },
  line: {
    pre: "CO raise 12, BB call",
    flop: { cards: "Jh Th 4c", acts: "BB check, CO bet 18, BB call" },
    turn: { card: "3s", acts: "BB check" },
  },
};

const sevenSix: Spot = {
  id: "think.76-maniac-turn",
  hero: "BTN",
  cards: "7s 6s",
  villains: {
    BB: { type: "maniac", notes: "Has check-raised two turns tonight. Neither one was a hand." },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Ks 9s 2d", acts: "BB check, BTN bet 12, BB call" },
    turn: { card: "4c", acts: "BB check" },
  },
};

const kingQueenBlank: Spot = {
  id: "think.kq-nothing-changed",
  hero: "HJ",
  cards: "Kc Qd",
  villains: {
    BB: { type: "station", notes: "Has called to the river six times and won two of them." },
  },
  line: {
    pre: "HJ raise 10, BB call",
    flop: { cards: "Kh 8s 3d", acts: "BB check, HJ bet 15, BB call" },
    turn: { card: "5c", acts: "BB check, HJ bet 35, BB call" },
    river: { card: "2h", acts: "BB check" },
  },
};

const aceKingHeart: Spot = {
  id: "think.ak-plenty-changed",
  hero: "BTN",
  cards: "As Kc",
  villains: { BB: { type: "rec", notes: "Bets big when they get there. Beams, too." } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Kh 7h 4s", acts: "BB check, BTN bet 14, BB call" },
    turn: { card: "2c", acts: "BB check, BTN bet 35, BB call" },
    river: { card: "Jh", acts: "BB bet 80" },
  },
};

const queenJack: Spot = {
  id: "think.qj-calling-a-reg",
  hero: "BB",
  cards: "Qc Jc",
  villains: {
    BTN: {
      type: "reg",
      notes:
        "Bets two streets with all sorts. Every third bet they've shown has been the real thing.",
    },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Qh 8s 3d", acts: "BB check, BTN bet 8, BB call" },
    turn: { card: "5c", acts: "BB check, BTN bet 22, BB call" },
    river: { card: "2d", acts: "BB check, BTN bet 75" },
  },
};

const foursNoPlan: Spot = {
  id: "think.44-no-plan",
  hero: "BTN",
  cards: "4c 4s",
  villains: { CO: { type: "reg", notes: "Raises, bets, usually bets again." } },
  line: {
    pre: "CO raise 10, BTN call",
    flop: { cards: "Kd Js 9h", acts: "CO bet 15" },
  },
};

const jacksPlan: Spot = {
  id: "think.jj-write-the-plan",
  hero: "CO",
  cards: "Js Jd",
  villains: {
    BB: { type: "rec", notes: "Pays with top pair. Slows right down when an overcard comes." },
  },
  line: {
    pre: "CO raise 12, BB call",
    flop: { cards: "Tc 6d 3h", acts: "BB check" },
  },
};

export const ONE_STREET_AHEAD: Lesson = {
  id: "think.one-street-ahead",
  title: "Walk it forward one street",
  asks: "If I do this, what happens next, and am I happy there?",
  summary: "Pick the play whose next street you'd rather be sitting in.",
  teaches: ["line", "runout"],
  needs: ["think.what-is-it-for"],
  steps: [
    {
      id: "before-you-check",
      title: "Not yet. One question first",
      table: { spot: tens },
      blocks: [
        {
          kind: "text",
          text: "Our tens again. You've decided to check, which is good. Before your knuckles reach the felt, look at the river that check is going to give you: a blank comes, and they bet $45.",
        },
        {
          kind: "question",
          question: {
            id: "what-then",
            think: "predict",
            concepts: ["showdown-value"],
            kind: "choice",
            prompt:
              "This rec has already taken one half-hearted stab at a river tonight. What will you do about the $45?",
            options: [
              {
                id: "decide-then",
                label: "I'll decide when it happens",
                verdict: "wrong",
                why: "That's allowed, and it's how the $45 ends up feeling like a surprise. You could see it coming from here.",
              },
              {
                id: "fold",
                label: "Fold it",
                verdict: "wrong",
                why: "Then what was the check for? You'd be handing the pot to J-9 for trying.",
              },
              {
                id: "call",
                label: "Call it",
                verdict: "best",
                why: "You're checking because your hand wins at the end a lot. That has to include the ends where somebody bets.",
              },
            ],
            explain:
              "You don't choose a check or a bet on its own. You choose it with whatever it leads to. If you don't like where it goes, the time to say so is now, while it's still free.",
          },
        },
      ],
    },
    {
      id: "there-it-is",
      title: "And there it is",
      table: { spot: tensRiver },
      blocks: [
        {
          kind: "text",
          text: "River [2s]. $45 into $92. Nothing got there. Who's holding the chips?",
        },
        {
          kind: "question",
          question: {
            id: "who-bets-half",
            think: "read",
            concepts: ["range", "combo"],
            kind: "sort",
            prompt: "Sort the hands that might bet $45.",
            buckets: [
              { id: "ahead", label: "You beat it" },
              { id: "behind", label: "Beats you" },
            ],
            items: [
              { id: "queens", label: "K-Q, Q-J, Q-T, Q-9", hands: "KQ, QJ, QT, Q9", in: "behind" },
              { id: "jack-nine", label: "J-9", hands: "J9", in: "ahead" },
              {
                id: "tens",
                label: "J-T and T-9",
                hands: "JT, T9",
                in: "ahead",
                why: "You hold two of the tens, so there are fewer of these than there look.",
              },
              {
                id: "rest",
                label: "9-7, T-7, 7-5, all suited",
                hands: "97s, T7s, 75s",
                in: "ahead",
              },
            ],
            explain:
              "Forty-two queens, forty-two missed draws. They don't all bet, of course. Some queens check and hope, some draws give up. Sets and two pair would mostly want more than $45.",
          },
        },
        {
          kind: "math",
          title: "How often do you need to be right?",
          lines: [
            { say: "You put in $45 to play for", sum: "92 + 45 + 45", is: 182, unit: "$" },
            { say: "So you need to win", sum: "45 / 182", is: 25, unit: "%" },
            {
              say: "If every queen bets and one missed draw in three does",
              sum: "14 / (14 + 42)",
              is: 25,
              unit: "%",
            },
          ],
        },
        {
          kind: "question",
          question: {
            id: "river-move",
            think: "choose",
            concepts: ["showdown-value"],
            kind: "act",
            prompt: "$45 to call.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "wrong",
                why: "You only need one in four. And this person's been seen doing exactly this.",
              },
              {
                id: "call",
                act: "call",
                verdict: "best",
                why: "This is the river you signed up for.",
              },
              {
                id: "raise",
                act: "raise",
                size: 1,
                verdict: "wrong",
                why: "The draws fold and the queens have a think. You had what you wanted already.",
              },
            ],
            explain:
              "Even with every queen betting, one missed draw in three firing makes this break even. You'll often lose it and still be right to call, which takes some getting used to.",
          },
        },
      ],
    },
    {
      id: "half-plans",
      title: "Two half-plans",
      blocks: [
        {
          kind: "text",
          text: "Here's a hand we've all played. Check the turn, because “I can win this at showdown”. Then fold the river to a perfectly ordinary bet, because “it didn't feel right”.\n\nBoth sound sensible. They can't both be. If the hand's good enough to get to the end, it's good enough for a normal bet from someone who bluffs. If it isn't, checking the turn didn't get you to the end, it only made losing slower.",
        },
        {
          kind: "question",
          question: {
            id: "which-argue",
            think: "predict",
            concepts: ["line"],
            kind: "pick",
            prompt: "Which of these plans argue with themselves?",
            options: [
              {
                id: "check-fold-bluffer",
                label: "Check the turn to let them bluff, fold when they bet",
                right: true,
                why: "You set a trap and then ran away from it.",
              },
              {
                id: "check-fold-honest",
                label: "Check against someone who never bluffs, fold if they bet",
                right: false,
                why: "That works. You wanted a free look, you got one, and their bet told you the truth.",
              },
              {
                id: "bet-give-up",
                label: "Bet the turn as a bluff, give up on most rivers",
                right: false,
                why: "Fine, if you think enough folds on the turn. You planned to stop.",
              },
              {
                id: "call-to-fold",
                label:
                  "Call the flop with a weak pair, fold to any turn bet from someone who always bets again",
                right: true,
                why: "You've bought a ticket to a film you know you're leaving.",
              },
              {
                id: "check-call",
                label: "Check a good pair, call a normal bet, fold to a huge one",
                right: false,
                why: "Two different bets, two different lists of hands. That's a plan.",
              },
            ],
            explain:
              "The test is whether you knew about the next bet when you made this one. Folding a river is fine. Folding a river you invited is the problem.",
          },
        },
      ],
    },
    {
      id: "both-branches",
      title: "Walk down both",
      table: { spot: tens },
      blocks: [
        {
          kind: "text",
          text: "You can't play out the whole tree, and you don't need to. One street is enough. For each thing you might do: who's still here, and what does my next decision look like?",
        },
        {
          kind: "compare",
          head: ["On the turn", "Who's left", "Your river"],
          rows: [
            [
              "Bet $75",
              "Queens and better, a few draws",
              "$242 in the pot. You don't want to bet it or call it",
            ],
            ["Bet $30", "Queens, eights, draws", "$152. Usually it checks through"],
            ["Check", "Everyone", "$92, and a normal bet is an easy call"],
          ],
          note: "All with tens on [Qs 8c 6h 3d], against this rec.",
        },
        {
          kind: "question",
          question: {
            id: "worst-river",
            think: "predict",
            concepts: ["line", "runout"],
            kind: "choice",
            prompt:
              "Say you bet $75, they call, and the river's a blank. They bet $120. How do you like it?",
            options: [
              {
                id: "fine",
                label: "Fine, I can call. It's a blank",
                verdict: "wrong",
                why: "A blank for whom? You folded out the hands you were beating.",
              },
              {
                id: "awful",
                label: "Badly. It's mostly the hands that called $75",
                verdict: "best",
                why: "And those were queens.",
              },
              {
                id: "raise",
                label: "Good. Now I can raise them off a queen",
                verdict: "wrong",
                why: "You bet the turn to make life simple, and now you're planning a $400 bluff.",
              },
            ],
            explain:
              "This is the river people were trying to avoid by betting the turn. They got it anyway, with more money in the middle and a worse list to face.\n\nThe {runout} you should judge a bet by is the ordinary one: a card that changes nothing. If you hate that river, you don't like this bet.",
          },
        },
      ],
    },
    {
      id: "changing-your-mind",
      title: "Changing your mind properly",
      blocks: [
        {
          kind: "text",
          text: "A plan is what you'll do **unless something changes**. So the skill is telling “something changed” apart from “I've gone off it”.\n\nMoney you've already put in doesn't count, either way. Calling the turn doesn't mean you owe the river a call.",
        },
        {
          kind: "question",
          question: {
            id: "real-changes",
            think: "predict",
            concepts: ["line"],
            kind: "sort",
            prompt:
              "You planned to call a normal river bet with your tens. Which of these is a reason not to?",
            buckets: [
              { id: "reason", label: "Something changed" },
              { id: "mood", label: "Nothing changed" },
            ],
            items: [
              {
                id: "nine",
                label: "The river's a nine, and the straight draws all hit",
                in: "reason",
              },
              {
                id: "already",
                label: "You're already in for $45 and it's getting expensive",
                in: "mood",
                why: "That money's in the pot. It isn't yours to save.",
              },
              { id: "double", label: "They bet $90 where you expected $45", in: "reason" },
              {
                id: "stare",
                label: "They bet $45, and they look comfortable",
                in: "mood",
                why: "Unless you've seen them bluff and squirm, comfortable is only a face.",
              },
              {
                id: "last-hand",
                label: "You lost the last pot making a call like this",
                in: "mood",
              },
              {
                id: "showed",
                label: "Someone reminds you this player checked a missed draw an hour ago",
                in: "reason",
                why: "That's new information about what they do. One hand's worth, so shade it, don't rip up the plan.",
              },
            ],
            explain:
              "Cards, sizes and what you've seen them do are changes. Everything on the other side is you.",
          },
        },
        {
          kind: "callout",
          tone: "trap",
          title: "The last street felt bad",
          text: "They took ages to call the turn, you got nervous, and now your three-bet plan's a two-bet plan. Ask what card or what action did that. If there isn't one, carry on.",
        },
      ],
    },
    {
      id: "what-if",
      title: "The river, three other ways",
      blocks: [
        {
          kind: "what-if",
          whatIf: {
            id: "tens-river",
            title: "Tens, and a bet you saw coming",
            start: {
              table: { spot: tensRiver },
              question: {
                id: "why-call",
                think: "read",
                concepts: ["range"],
                kind: "choice",
                prompt: "You're calling the rec's $45. What's the call resting on?",
                options: [
                  {
                    id: "tens-good",
                    label: "Tens are a strong hand on this board",
                    verdict: "wrong",
                    why: "They're beaten by every queen. How strong they look isn't doing the work.",
                  },
                  {
                    id: "missed",
                    label: "Missed draws that bet this amount",
                    verdict: "best",
                    why: "Take those away and you've got nothing to call for.",
                  },
                  {
                    id: "price",
                    label: "The price. It's only $45",
                    verdict: "wrong",
                    why: "The price says you need one in four. Something still has to be the one.",
                  },
                ],
                explain:
                  "Know what holds the call up, and you'll notice when it's gone. Watch it go, three ways.",
              },
            },
            twists: [
              {
                id: "nit",
                changes: "player",
                from: "start",
                say: "Same line, same $45. It's a {nit}, who hasn't bet a river all night without showing the goods.",
                table: { spot: tensRiverNit },
                question: {
                  id: "nit-river",
                  think: "choose",
                  concepts: ["nit"],
                  kind: "act",
                  prompt: "$45 to call.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "best",
                      why: "Queens, a set, and a very short list of anything else.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "wrong",
                      why: "You need one in four. Which missed draw does this person bet?",
                    },
                    {
                      id: "raise",
                      act: "raise",
                      size: 1,
                      verdict: "wrong",
                      why: "They've bet a river. They've got something, and you'd be asking it to leave.",
                    },
                  ],
                  explain:
                    "The turn check was still right: you wanted a cheap look at the end, and you got one. Against this person the plan was always “check, and fold if they bet”. It only has to be the plan when you check, and not something you discover on the river.",
                },
                shift:
                  "The turn play is the same against both. The reason's different, so what comes after it is different too.",
              },
              {
                id: "ninety",
                changes: "size",
                from: "start",
                say: "The rec again. They bet $90 instead of $45.",
                table: { spot: tensRiverBig },
                question: {
                  id: "ninety",
                  think: "read",
                  concepts: ["range", "bet-sizing-tell"],
                  kind: "choice",
                  prompt: "The pot was $92. What does the bigger number do to the list?",
                  options: [
                    {
                      id: "same",
                      label: "Nothing. Same hands, bigger bet",
                      verdict: "wrong",
                      why: "Then every hand they own would come in every size. They don't, for people like this.",
                    },
                    {
                      id: "strong",
                      label: "More good queens and two pair, fewer missed draws",
                      verdict: "best",
                      why: "The scared stab was the half-pot one. A rec who wants to be paid asks for more.",
                    },
                    {
                      id: "bluffs",
                      label: "More bluffs. They want you out",
                      verdict: "wrong",
                      why: "Some players, yes. This one's bluff was half the pot, and most recs' are.",
                    },
                  ],
                  explain:
                    "And you'd need one in three now instead of one in four. Worse list, worse price: fold, and don't feel clever or silly about it.",
                },
                shift:
                  "Same player, same card. The size picked different hands out of the same list, and the ones you were calling for didn't come.",
              },
              {
                id: "nine",
                changes: "board",
                from: "start",
                say: "Back to $45. The river's the [9h] instead of the [2s].",
                table: { spot: tensRiverNine },
                question: {
                  id: "nine",
                  think: "choose",
                  concepts: ["range", "runout"],
                  kind: "act",
                  prompt: "$45 to call, on [Qs 8c 6h 3d 9h].",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "best",
                      why: "J-T, T-7 and 7-5 just made straights. The other draws made a pair, and a pair doesn't need to bluff.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "wrong",
                      why: "You need missed draws. Name one that still missed.",
                    },
                    {
                      id: "raise",
                      act: "raise",
                      size: 1,
                      verdict: "wrong",
                      why: "Into a straight, with a pair of tens, for the principle of it.",
                    },
                  ],
                  explain:
                    "You planned to call a normal bet on a quiet river. It's a normal bet. It isn't a quiet river. That's a plan working, even though it ends in a fold.",
                },
                shift:
                  "The player, the size and the turn were all the same. One card turned forty-two missed draws into none, and they were what the call was standing on.",
              },
            ],
            lesson:
              "You can lose what holds a call up in three ways: the wrong **person**, the wrong **size** or the wrong **card**. If none of those has happened, do what you said you'd do.",
          },
        },
      ],
    },
  ],
  takeaways: [
    "Before you act, look at the most boring next card. Do you like where you are?",
    "If you're checking to win at showdown, know which river bets you're calling.",
    "Change the plan when a card, a size or an action changes it. Nerves aren't one of those.",
  ],
  drills: [
    {
      id: "which-argue",
      tags: { level: 1 },
      questions: [
        {
          id: "sort",
          think: "predict",
          concepts: ["line"],
          kind: "sort",
          prompt: "Plans you'd hear in the car on the way home. Which ones hold together?",
          buckets: [
            { id: "holds", label: "Holds together" },
            { id: "argues", label: "Argues with itself" },
          ],
          items: [
            {
              id: "station-three",
              label: "“They call everything, so I'll bet all three.”",
              in: "holds",
            },
            {
              id: "station-bluff",
              label: "“They call everything, so I'll bluff big.”",
              in: "argues",
            },
            {
              id: "small-then-shove",
              label: "“I'll bet small to keep them in, then shove so they fold.”",
              in: "argues",
              why: "It can be done on purpose with a bluff. As a plan for a good hand, the second half undoes the first.",
            },
            { id: "call-hit", label: "“I'll call once, and give up if I miss.”", in: "holds" },
            {
              id: "trap-fold",
              label: "“I'll check so they bluff. If they bet, I'm out.”",
              in: "argues",
            },
            {
              id: "honest",
              label: "“They don't bluff, so I'll check and fold to a bet.”",
              in: "holds",
            },
          ],
          explain:
            "Put the two halves next to each other and see if the first one's reason survives the second. It takes about a second.",
        },
      ],
    },
    {
      id: "king-on-the-turn",
      tags: { level: 2, players: ["rec"], position: "in", pot: "single", depth: "normal" },
      questions: [],
      whatIf: {
        id: "a9",
        title: "Top pair, then a king",
        start: {
          table: { spot: topPairKing, at: { street: "turn", acts: 1 } },
          question: {
            id: "turn",
            think: "choose",
            concepts: ["showdown-value"],
            kind: "act",
            prompt:
              "They called your flop bet. The turn is the [Kc], and they check. $49 in the middle.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "best",
                why: "Nines and fives get nervous at a second bet here. Get to the end, and call something reasonable on the way.",
              },
              {
                id: "third",
                act: "bet",
                size: 0.4,
                verdict: "best",
                why: "A worse nine and eights can still call this. If they raise, you're done.",
              },
              {
                id: "big",
                act: "bet",
                size: 1,
                verdict: "wrong",
                why: "Ten-nine folds now. You've made the king scarier for them than it was for you.",
              },
            ],
            explain:
              "Two good answers, as long as you know what comes next. If you check, you've said you'll call a normal river bet. Let's hold you to it.",
          },
        },
        twists: [
          {
            id: "river-25",
            changes: "action",
            from: "last",
            say: "You check. The river's the [7h], and they bet $25.",
            table: { spot: topPairKing },
            question: {
              id: "river-25",
              think: "read",
              concepts: ["range"],
              kind: "choice",
              prompt: "This person folds flops with nothing. Is it a king?",
              options: [
                {
                  id: "often",
                  label: "Usually. It came, and now they're betting",
                  verdict: "wrong",
                  why: "Which king called $14 on [9c 5d 2s]? K-9. K-Q was gone by then.",
                },
                {
                  id: "seldom",
                  label: "Seldom. Most of those folded the flop",
                  verdict: "best",
                  why: "They had king-high at the time, and this person doesn't call with that.",
                },
                {
                  id: "cant-know",
                  label: "No way to know",
                  verdict: "wrong",
                  why: "You know quite a bit. They told you on the flop.",
                },
              ],
              explain:
                "So $25 is mostly a worse nine, sixes or eights, or a four-three that missed, and now and then an eight-six that didn't. Call, as planned.",
            },
            shift:
              "Nothing broke the plan. The king looks like a change, but it only matters if it's in their hand, and the flop call says it mostly isn't.",
          },
          {
            id: "river-70",
            changes: "size",
            from: "last",
            say: "Same river. This time they bet $70 into the $49.",
            table: { spot: topPairKingBig },
            question: {
              id: "river-70",
              think: "choose",
              concepts: ["bet-sizing-tell"],
              kind: "act",
              prompt: "“Bets big when they love it.” $70 to call.",
              options: [
                {
                  id: "fold",
                  act: "fold",
                  verdict: "best",
                  why: "K-9, a set, eight-six with its straight. You said you'd call a reasonable bet, and this isn't one.",
                },
                {
                  id: "call",
                  act: "call",
                  verdict: "wrong",
                  why: "You'd need to win 37% against the one bet size they save for good hands.",
                },
                {
                  id: "shove",
                  act: "allin",
                  verdict: "wrong",
                  why: "They love it. They're not going anywhere.",
                },
              ],
              explain:
                "The plan had a size in it. That's the part people leave out: “call the river” isn't a plan, “call up to about half the pot” is.",
            },
            shift:
              "One number moved and took the weak hands with it. Your reason for folding is something they did.",
          },
        ],
        lesson:
          "“Check, call something normal, fold to something huge.” Eight words, decided on the turn, and both rivers were easy.",
      },
    },
    {
      id: "whats-left-kings",
      table: { spot: kingsWet },
      tags: {
        level: 2,
        players: ["rec"],
        street: "turn",
        depth: "normal",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "sort",
          think: "predict",
          concepts: ["range", "combo"],
          kind: "sort",
          prompt:
            "Say you bet $45 into $61 with your kings and they call. Who's still there on the river?",
          buckets: [
            { id: "here", label: "Still here" },
            { id: "gone", label: "Gone" },
          ],
          items: [
            { id: "jacks", label: "A-J, Q-J, J-9", hands: "AJ, QJ, J9", in: "here" },
            {
              id: "hearts",
              label: "Two hearts",
              hands: "AhQh, Ah9h, Ah8h, Ah7h, Ah6h, Ah5h, Ah2h, KhQh, Kh9h, Kh8h, 9h7h, 8h7h, 7h6h",
              in: "here",
            },
            {
              id: "straight-draws",
              label: "K-Q and 9-8, not both hearts",
              hands: "KQo, KsQs, KdQd, KcQc, 98o, 9s8s, 9d8d, 9c8c",
              in: "here",
              why: "Open at both ends. They're coming along.",
            },
            { id: "fours", label: "A-4, 5-4", hands: "A4, 54s", in: "gone" },
            { id: "pairs", label: "7-7 and 6-6", hands: "77, 66", in: "gone" },
            {
              id: "sets",
              label: "J-T and 4-4",
              hands: "JT, 44",
              in: "here",
              why: "And they'll tell you soon enough.",
            },
          ],
          explain:
            "Bet, and most of what's left still wants to pay or needs a card. So you're happy to bet. You should also already know the rivers you'll hate: any heart, a nine, a queen, an ace.",
        },
        {
          id: "plan",
          think: "choose",
          concepts: ["value-bet", "runout"],
          kind: "choice",
          prompt:
            "You bet, they call, and the river's a plain deuce. They check. What was the plan?",
          options: [
            {
              id: "check-back",
              label: "Check. The draws can't pay any more",
              verdict: "wrong",
              why: "True, and there are plenty of jacks who can.",
            },
            {
              id: "bet-again",
              label: "Bet again, for the jacks",
              verdict: "best",
              why: "Every draw missed and every jack is still here.",
            },
            {
              id: "shove-draws",
              label: "Shove, to charge the draws",
              verdict: "wrong",
              why: "They've finished drawing. That bill's closed.",
            },
          ],
          explain:
            "On the turn you were charging two groups. On this river one of them has nothing left to buy, so the bet is for jacks and the size should suit a jack.",
        },
      ],
    },
    {
      id: "raised-off-it",
      table: { spot: sevenSix },
      tags: {
        level: 3,
        players: ["maniac"],
        street: "turn",
        depth: "normal",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "next-street",
          think: "predict",
          concepts: ["maniac", "flush-draw"],
          kind: "choice",
          prompt:
            "Seven-high and a flush draw. This {maniac} has check-raised two turns tonight with nothing. If you bet $30, what's the next thing that happens, too often?",
          options: [
            {
              id: "fold",
              label: "They fold, and that's $45",
              verdict: "wrong",
              why: "Sometimes. It isn't what this one's known for.",
            },
            {
              id: "raise",
              label: "They raise, and I fold nine good cards",
              verdict: "best",
              why: "You'd be folding a hand that gets there one time in five, to someone with nothing.",
            },
            {
              id: "call",
              label: "They call, and I get my card",
              verdict: "wrong",
              why: "That happens, and it costs $30. Checking gets you the same card for free.",
            },
          ],
          explain:
            "The bet might be fine against someone quieter. Here the street it creates is one where you're priced off your own draw.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["free-card"],
          kind: "act",
          prompt: "$45 in the middle.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "best",
              why: "See the spade first. Then let them bluff at it.",
            },
            {
              id: "bet",
              act: "bet",
              size: 0.67,
              verdict: "wrong",
              why: "You need folds, and they're more likely to raise.",
            },
            {
              id: "shove",
              act: "allin",
              verdict: "wrong",
              why: "At least nobody can raise you. $178 to win $45 is a dear way to arrange that.",
            },
          ],
          explain:
            "Checking keeps the draw, and on the rivers where you hit there's a maniac across the table who likes to bet. That's a branch worth living in.",
        },
      ],
    },
    {
      id: "nothing-changed",
      table: { spot: kingQueenBlank },
      tags: {
        level: 1,
        players: ["station"],
        street: "river",
        depth: "normal",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "move",
          think: "choose",
          concepts: ["value-bet", "station"],
          kind: "act",
          prompt:
            "On the flop you said “three bets, they pay with anything”. River's a deuce, they check, and there's $121 in there.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "wrong",
              why: "What changed? If the answer's “it's a lot of money now”, that was the plan working.",
            },
            {
              id: "small",
              act: "bet",
              size: 0.33,
              verdict: "fine",
              why: "Good instinct, small voice.",
            },
            {
              id: "big",
              act: "bet",
              size: 0.75,
              verdict: "best",
              why: "Worse kings, eights, fives. The third bet was always the point.",
            },
          ],
          explain:
            "The deuce did nothing for K-J, A-8 or tens. They've been to six rivers and won two, so four times out of six somebody got paid. Be somebody.",
        },
      ],
    },
    {
      id: "plenty-changed",
      table: { spot: aceKingHeart },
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
          id: "changed",
          think: "read",
          concepts: ["range", "runout"],
          kind: "pick",
          prompt:
            "Your plan was three bets with top pair, top kicker. The river is the [Jh] and the rec, who's checked all night, bets $80 into $119. What's different?",
          options: [
            { id: "hearts", label: "The heart draws are flushes now", right: true },
            { id: "kj", label: "K-J went from paying you to beating you", right: true },
            {
              id: "lead",
              label: "They stopped checking",
              right: true,
              why: "The loudest one of the three.",
            },
            {
              id: "hand",
              label: "Your kicker isn't as good any more",
              right: false,
              why: "It's still the best one. It's no longer about kickers.",
            },
          ],
          explain:
            "Card, list and action, all on one street. That's as much change as you'll ever see.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["range"],
          kind: "act",
          prompt: "$80 to call, $141 behind.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "“Bets big when they get there.” They've got there.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "You need to win 29% of the time. K-Q isn't betting $80 into this card.",
            },
            {
              id: "shove",
              act: "allin",
              verdict: "wrong",
              why: "You'd be asking a flush to fold for $61 more.",
            },
          ],
          explain:
            "Ace-king was right to plan three bets and it's right to put them away. If they'd checked this card, a small bet or a check would both be sensible.",
        },
      ],
    },
    {
      id: "calling-a-reg",
      tags: { level: 3, players: ["reg"], position: "out", pot: "single", depth: "normal" },
      questions: [],
      whatIf: {
        id: "qj",
        title: "First to act, three streets",
        start: {
          table: { spot: queenJack, at: { street: "flop", acts: 2 } },
          question: {
            id: "flop",
            think: "predict",
            concepts: ["line", "reg"],
            kind: "choice",
            prompt:
              "A {reg} raised the button and bets $8 into $21. You've got top pair and you're calling. What are you signing up for?",
            options: [
              {
                id: "to-river",
                label: "Whatever it costs. It's top pair",
                verdict: "wrong",
                why: "Three bets from here is about $100. Decide that on purpose, or don't.",
              },
              {
                id: "one-more",
                label: "Probably calling the turn as well, then looking again",
                verdict: "best",
                why: "They bet two streets with all sorts. So the second bet's in the plan.",
              },
              {
                id: "one",
                label: "One bet. If they fire again, I'm out",
                verdict: "wrong",
                why: "Then you're folding top pair to the bet they make with everything.",
              },
            ],
            explain:
              "“Bets two streets with all sorts” means the turn bet's coming and it isn't worth much. Knowing it's coming is what makes it easy to call.",
          },
        },
        twists: [
          {
            id: "turn",
            changes: "action",
            from: "last",
            say: "You call. The turn is the [5c], you check, and they bet $22.",
            table: { spot: queenJack, at: { street: "turn", acts: 2 } },
            question: {
              id: "turn",
              think: "choose",
              concepts: ["reg", "line"],
              kind: "act",
              prompt: "$22 to call, $59 in the middle.",
              options: [
                {
                  id: "fold",
                  act: "fold",
                  verdict: "wrong",
                  why: "You said you'd call this one. Has anything happened?",
                },
                {
                  id: "call",
                  act: "call",
                  verdict: "best",
                  why: "J-T, T-9, A-K and worse are all still firing.",
                },
                {
                  id: "raise",
                  act: "raise",
                  size: 0.75,
                  verdict: "wrong",
                  why: "The bluffs fold and A-Q doesn't. You were getting paid by the bluffs.",
                },
              ],
              explain:
                "Nothing's changed. The five didn't help anyone much, and this is the bet you were expecting.",
            },
            shift: "One more bet, no more information. That's why the plan holds.",
          },
          {
            id: "river",
            changes: "action",
            from: "last",
            say: "You call. The river is the [2d], you check, and they bet $75 into $81.",
            table: { spot: queenJack },
            question: {
              id: "river",
              think: "choose",
              concepts: ["reg", "range"],
              kind: "act",
              prompt: "The third bets they've shown have all been real. $75 to call.",
              options: [
                {
                  id: "fold",
                  act: "fold",
                  verdict: "best",
                  why: "A-Q, K-Q, aces, kings, a set. The bluffs got off at the last stop.",
                },
                {
                  id: "call",
                  act: "call",
                  verdict: "wrong",
                  why: "It needs 32% bluffs. You've watched for them and haven't seen one.",
                },
                {
                  id: "raise",
                  act: "allin",
                  verdict: "wrong",
                  why: "What folds is what you were beating. What beats you has just bet three times.",
                },
              ],
              explain:
                "Against a reg you'd seen fire a missed J-T here, it's a call. Against a stranger it's close. This one has shown you where the bluffs stop.",
            },
            shift:
              "The card was as blank as the turn. What moved was the number of bets, and with this person the third one is a different animal.",
          },
        ],
        lesson:
          "Call, call, fold can be cowardly or it can be a plan. The difference is whether you knew about the third bet when you made the first call.",
      },
    },
    {
      id: "call-now-for-what",
      table: { spot: foursNoPlan },
      tags: {
        level: 1,
        players: ["reg"],
        street: "flop",
        depth: "normal",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "next",
          think: "predict",
          concepts: ["line"],
          kind: "choice",
          prompt:
            "The flop is [Kd Js 9h], and the reg bets $15. Say you call. Which turn card are you hoping for?",
          options: [
            {
              id: "four",
              label: "One of the two that make a set",
              verdict: "best",
              why: "About one time in twenty-four. And then you hope they don't have Q-T.",
            },
            {
              id: "low",
              label: "Any small card, so I'm still ahead",
              verdict: "wrong",
              why: "Still ahead of what? And they'll bet it again.",
            },
            {
              id: "ace",
              label: "An ace, to scare them",
              verdict: "wrong",
              why: "They raised before the flop. Aces are more their card than yours.",
            },
          ],
          explain:
            "If the next street is good for you twice in forty-seven cards, you don't want to pay to get there.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["range"],
          kind: "act",
          prompt: "$15 to call.",
          options: [
            { id: "fold", act: "fold", verdict: "best", why: "Four seconds, tops." },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "$15 now, and a harder version of the same question on the turn.",
            },
            {
              id: "raise",
              act: "raise",
              size: 0.75,
              verdict: "wrong",
              why: "This board hits people who raise in late position. They won't be leaving.",
            },
          ],
          explain: "Not every hand needs a plan. Some just need you to notice there isn't one.",
        },
      ],
    },
    {
      id: "say-the-plan",
      table: { spot: jacksPlan },
      tags: {
        level: 2,
        players: ["rec"],
        street: "flop",
        depth: "normal",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "say",
          think: "choose",
          concepts: ["line", "value-bet"],
          kind: "say",
          prompt:
            "Jacks on ten-high, against someone who pays with top pair. They check. Give the plan for the whole hand in one sentence, with an “unless” in it.",
          model:
            "I bet about two-thirds on the flop and turn and something smaller on the river, all for the tens, unless an ace, king or queen comes or they raise, and then I slow down and look again.",
          points: [
            "You named who you're betting for",
            "It went past this street",
            "There was an “unless”, and it was a card, a size or an action",
            "You could say it without stopping for breath",
          ],
          explain:
            "One sentence is enough. Longer than that and you won't remember it when the turn comes.",
        },
      ],
    },
  ],
};

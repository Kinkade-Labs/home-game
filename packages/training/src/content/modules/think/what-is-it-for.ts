import type { Spot } from "../../../spot";
import type { Lesson } from "../../types";
import { aceQueen, nineSeven, tens, tensRec } from "./spots";

const eightsLow: Spot = {
  id: "think.88-overcards",
  hero: "BTN",
  cards: "8c 8d",
  villains: {
    BB: { type: "rec", notes: "Folds flops when they miss. Calls with anything that hit." },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "7s 5h 2d", acts: "BB check" },
  },
};

const kingsStation: Spot = {
  id: "think.kk-jack-ten",
  hero: "HJ",
  cards: "Kh Kd",
  villains: { BB: { type: "station", notes: "Called a $60 turn bet with a gutshot. Got there." } },
  line: {
    pre: "HJ raise 12, BB call",
    flop: { cards: "9s 8d 3s", acts: "BB check, HJ bet 18, BB call" },
    turn: { card: "2c", acts: "BB check" },
  },
};

const kingsAce: Spot = {
  id: "think.kk-find-out",
  hero: "CO",
  cards: "Kh Ks",
  villains: { BTN: { type: "nit", notes: "Calls raises with good aces and pairs." } },
  line: {
    pre: "CO raise 10, BTN call",
    flop: { cards: "Ac 7d 3h", acts: "CO bet 15, BTN call" },
    turn: { card: "9s", acts: "" },
  },
};

const acesManiac: Spot = {
  id: "think.aa-maniac",
  hero: "HJ",
  cards: "Ad Ac",
  stack: 300,
  villains: { BTN: { type: "maniac", notes: "Three for three tonight: checked to, bet." } },
  line: {
    pre: "HJ raise 10, BTN call",
    flop: { cards: "Ks 8h 2d", acts: "" },
  },
};

const flushDraw: Spot = {
  id: "think.ajd-three-jobs",
  hero: "BTN",
  cards: "Ad Jd",
  villains: { BB: { type: "rec", notes: "Will fold a small pair to a bet. Won't fold a king." } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Kd 8d 3c", acts: "BB check, BTN bet 12, BB call" },
    turn: { card: "5s", acts: "BB check, BTN check" },
    river: { card: "2d", acts: "BB check" },
  },
};

const aceJack: Spot = {
  id: "think.aj-size-the-job",
  hero: "BTN",
  cards: "Ah Jc",
  villains: {
    BB: { type: "rec", notes: "Pays with top pair. Lets second pair go when it gets expensive." },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Js 8d 4c", acts: "BB check, BTN bet 14, BB call" },
    turn: { card: "4h", acts: "BB check, BTN bet 30, BB call" },
    river: { card: "2s", acts: "BB check" },
  },
};

const kingQueenWhale: Spot = {
  id: "think.kq-finish-sentence",
  hero: "BTN",
  cards: "Kd Qd",
  villains: { BB: { type: "whale", notes: "On their third buy-in and enjoying it." } },
  line: {
    pre: "BTN raise 12, BB call",
    flop: { cards: "Qc Jc 7h", acts: "BB check" },
  },
};

const sevensRiver: Spot = {
  id: "think.77-river-peace",
  hero: "BTN",
  cards: "7c 7d",
  villains: {
    BB: {
      type: "rec",
      notes: "Called you down with king-high once. Folded a river once. Hard to say.",
    },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Kc 9h 4s", acts: "BB check, BTN check" },
    turn: { card: "4d", acts: "BB check, BTN bet 10, BB call" },
    river: { card: "2h", acts: "BB check" },
  },
};

export const WHAT_IS_IT_FOR: Lesson = {
  id: "think.what-is-it-for",
  title: "Give the bet a job",
  asks: "What is this bet supposed to do?",
  summary: "Name the hand that pays you, or the better hand that folds. If you can't, check.",
  teaches: ["equity-denial", "showdown-value"],
  steps: [
    {
      id: "responsible-bet",
      title: "The bet that feels responsible",
      table: { spot: tens },
      blocks: [
        {
          kind: "text",
          text: "You raise tens on the button and a {reg} calls in the big blind. You bet $12 on [Qs 8c 6h] and get called. The turn is the [3d]. They check.\n\nYou've been watching this one. Twice tonight they've called a flop with middle pair, and both times they folded it when the second bet came.\n\nYou've got a good pair, there's a queen out there, and part of you would like this to be over.",
        },
        {
          kind: "question",
          question: {
            id: "turn-move",
            think: "choose",
            concepts: ["showdown-value"],
            kind: "act",
            prompt: "$45 in the middle. What do you do?",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "best",
                why: "Your hand can win without another dollar going in. Let it.",
              },
              {
                id: "small",
                act: "bet",
                size: 0.33,
                verdict: "fine",
                why: "This one has a job: an eight might call it. We'll come back to it.",
              },
              {
                id: "big",
                act: "bet",
                size: 0.89,
                verdict: "wrong",
                why: "The most popular answer at the table. Stay with us for a minute.",
              },
            ],
            explain:
              "Lots of people bet about $40 here and feel grown-up doing it. They're “protecting”. So ask the $40 what you'd ask anyone who turns up looking busy: what exactly do you do here?",
          },
        },
      ],
    },
    {
      id: "who-does-what",
      title: "Watch the $40 at work",
      table: { spot: tens },
      blocks: [
        {
          kind: "text",
          text: "A bet can make you money in two ways. A **worse hand calls** it. Or somebody **folds a hand that could have won**: one that's beating you now, or one with a decent chance of catching up.\n\nThat's the whole list. So put their hands in piles and see which of the two is happening.",
        },
        {
          kind: "question",
          question: {
            id: "thirty-eight",
            think: "predict",
            concepts: ["value-bet", "bluff"],
            kind: "sort",
            prompt: "You bet $40 at the person you've been watching. Where does each group go?",
            buckets: [
              { id: "calls-ahead", label: "Calls, beating you" },
              { id: "calls-behind", label: "Calls, behind you" },
              { id: "folds", label: "Folds" },
            ],
            items: [
              {
                id: "queens",
                label: "K-Q, Q-J, Q-T, Q-9",
                hands: "KQ, QJ, QT, Q9",
                in: "calls-ahead",
              },
              {
                id: "sets",
                label: "8-8, 6-6, suited Q-8",
                hands: "88, 66, Q8s",
                in: "calls-ahead",
              },
              {
                id: "eights",
                label: "Eights: A-8, 9-8, suited K-8, J-8, 8-7",
                hands: "A8, 98, K8s, J8s, 87s",
                in: "folds",
                why: "Middle pair and a second bet. You've watched them fold this twice tonight.",
              },
              { id: "sixes", label: "Suited sixes", hands: "A6s, 76s, 65s", in: "folds" },
              { id: "pairs", label: "9-9 and 7-7", hands: "99, 77", in: "folds" },
              {
                id: "gutshots",
                label: "J-9 and J-T",
                hands: "J9, JT",
                in: "folds",
                why: "J-9 has two tens and three jacks to catch you, J-T has four nines and three jacks. It's a big price for one look.",
              },
              {
                id: "open-enders",
                label: "T-9, and suited 9-7 and 7-5",
                hands: "T9, 97s, 75s",
                in: ["calls-behind", "folds"],
                why: "Eight cards to hit. Some regs pay $40 for that and some don't, so either pile will do.",
              },
            ],
            explain:
              "Look at the folds. 78 hands, and you were beating every one. Now the calls: 50 that beat you, and a few draws.\n\nThe worse hands left, the better hands stayed, and you paid $40 to arrange it.",
          },
        },
      ],
    },
    {
      id: "protection",
      title: "“But I'm protecting my hand”",
      table: { spot: tens },
      blocks: [
        {
          kind: "text",
          text: "Protection is real. Making a hand fold before it catches up is called {equity-denial|denying equity}, and sometimes it's the best thing a bet does. But you have to be able to say **which hand** you want gone, whether this bet **makes it go**, and whether it was **much of a threat**.\n\nTry it on nine-eight.",
        },
        {
          kind: "math",
          title: "How dangerous is 9-8?",
          lines: [
            { say: "Cards that beat your tens: two eights, three nines", sum: "2 + 3", is: 5 },
            { say: "Out of the 44 you'd both be waiting on", sum: "5 / 44", is: 11, unit: "%" },
            {
              say: "Its share of the $45, which you keep when it folds",
              sum: "45 * 5 / 44",
              is: 5,
              unit: "$",
            },
          ],
        },
        {
          kind: "text",
          text: "So the bet works: nine-eight folds, and that's worth about $5 to you. It isn't nothing. Now look at what you paid for it. You've got $40 in against every queen that calls, and nine-eight might have called something small on the river.\n\nCount it over the whole list. 78 folds at $5 or so each comes to about $400. 50 better hands calling $40 comes to about $2,000, less the few you catch. What you're worried about is a queen, and no amount of protecting makes a queen fold.",
        },
        {
          kind: "question",
          question: {
            id: "real-protection",
            think: "goal",
            concepts: ["equity-denial"],
            kind: "choice",
            prompt: "When does a bet that folds worse hands do real work?",
            options: [
              {
                id: "nervous",
                label: "When your hand is good and you'd hate to lose with it",
                verdict: "wrong",
                why: "How much you'd mind isn't something they can call or fold.",
              },
              {
                id: "scare",
                label: "When a scary card came and you need to look strong",
                verdict: "wrong",
                why: "Look strong to whom, and what do they fold? If there's an answer, that's the job.",
              },
              {
                id: "many-live",
                label:
                  "When what folds had a real chance of beating you, and few better hands call",
                verdict: "best",
                why: "Eights on [7s 5h 2d], everyone holding two bigger cards. Take it now.",
              },
            ],
            explain:
              "K-J against eights on that board gets there about one time in four by the river. K-J, Q-T, A-9 and the rest of them make up most of what's out there, so each fold is worth a quarter of the pot, and hardly anything that calls is ahead of you.\n\nNine-eight against your tens is a ninth of the pot, and the hands that call are the ones that beat you. Same idea both times: their chance times the pot, set against what the bet costs when a better hand pays it.\n\nIf the honest reason is “I didn't want to face a river bet”, that's nerves. It happens to everybody. Just don't call it protection.",
          },
        },
      ],
    },
    {
      id: "checks-have-jobs",
      title: "A check is doing something too",
      table: { spot: tens },
      blocks: [
        {
          kind: "text",
          text: "People treat a check as what's left when they can't bet. Look at what this one gets you.",
        },
        {
          kind: "thinking",
          lines: [
            {
              think: "read",
              text: "Queens, eights, sixes, some draws. One pair or less, most of the time.",
            },
            {
              think: "goal",
              text: "Turn these over and win the pot I've already got a big share of.",
            },
            {
              think: "predict",
              text: "Check: the eights and sixes stay in and still lose. A draw that misses may try a bet on the river, and I can call it. A queen beats me, but it gets one more bet out of me at most, where the $40 made it two.",
            },
            { think: "choose", text: "Check, and expect to call a normal bet on a quiet river." },
          ],
        },
        {
          kind: "text",
          text: "Tens here have {showdown-value}: good enough to win a lot if nobody bets, not good enough to want a big bet called. Hands like that make up a large part of anyone's evening, and most of the money people waste goes in with them.",
        },
        {
          kind: "question",
          question: {
            id: "check-jobs",
            think: "goal",
            concepts: ["showdown-value"],
            kind: "pick",
            prompt: "Which of these is the check really doing for you?",
            options: [
              { id: "keep", label: "Keeping A-8 and 7-6 in the hand", right: true },
              { id: "stab", label: "Letting a missed J-9 try to steal it", right: true },
              { id: "cheap", label: "Losing less when they have K-Q", right: true },
              {
                id: "deny",
                label: "Making them pay to see the river",
                right: false,
                why: "They see it for free. That's the cost of checking, and here it's a small one.",
              },
              {
                id: "strong",
                label: "Showing them you're strong",
                right: false,
                why: "The opposite. That's why J-9 has a go.",
              },
            ],
            explain:
              "What you give up is a {free-card} for the draws. That's the price of the check, and on a board with more draws or a hand with more to lose it would be too high. Here you get plenty for it.",
          },
        },
      ],
    },
    {
      id: "size-makes-the-job",
      title: "The bet that does have a job",
      table: { spot: tens },
      blocks: [
        {
          kind: "text",
          text: "We said $15 was fine. Same cards, same person, so what's different?",
        },
        {
          kind: "compare",
          head: ["You bet", "Eights", "Queens", "Its job"],
          rows: [
            ["$15", "Call, mostly", "Call", "Money from eights"],
            ["$40", "Fold", "Call", "…"],
            ["$90", "Fold", "Some fold, some don't", "A bluff, with a hand that didn't need one"],
          ],
        },
        {
          kind: "text",
          text: "$15 can finish the sentence: “I'm betting so that **nine-eight** calls.” It's a small, slightly nervous {value-bet} and it's close with checking. $40 can't finish it.\n\nSo the size is part of the reason. Name the hand first, then ask what that hand will pay. If you pick $40 because it's what you always bet, you can fold out the very hand you were betting for.",
        },
        {
          kind: "callout",
          tone: "key",
          title: "Finish the sentence",
          text: "“I'm betting so that ___ calls.” Or “I'm betting so that ___ folds.” Put a hand in the blank, and be honest about whether you're beating it. If nothing goes in there, check.",
        },
      ],
    },
    {
      id: "what-if",
      title: "Same $40, three more times",
      blocks: [
        {
          kind: "what-if",
          whatIf: {
            id: "tens",
            title: "Does the $40 have a job now?",
            start: {
              table: { spot: tens },
              question: {
                id: "no-job",
                think: "goal",
                concepts: ["value-bet"],
                kind: "choice",
                prompt: "Tens, the reg, $40. One last time: who's it for?",
                options: [
                  {
                    id: "eights",
                    label: "Eights",
                    verdict: "wrong",
                    why: "They called $12. You've watched what this person does with them next.",
                  },
                  {
                    id: "queens",
                    label: "Queens",
                    verdict: "wrong",
                    why: "They'd be delighted, and you wouldn't.",
                  },
                  {
                    id: "nobody",
                    label: "Nobody",
                    verdict: "best",
                    why: "A draw might pay, and that's as good as it gets.",
                  },
                ],
                explain: "No job. Now we change one thing at a time, and the same $40 finds work.",
              },
            },
            twists: [
              {
                id: "rec",
                changes: "player",
                from: "start",
                say: "Still tens. The big blind is now a {rec}, who called two bets with bottom pair last orbit and said “I had to see it”.",
                table: { spot: tensRec },
                question: {
                  id: "rec",
                  think: "goal",
                  concepts: ["value-bet", "rec"],
                  kind: "choice",
                  prompt: "$40 now?",
                  options: [
                    {
                      id: "no",
                      label: "No: there's still a queen out there",
                      verdict: "wrong",
                      why: "There is, and there are a lot more worse pairs than queens. They call too.",
                    },
                    {
                      id: "value",
                      label: "Yes: eights, sixes and nines pay it",
                      verdict: "best",
                      why: "The hands that folded a minute ago are the ones paying you.",
                    },
                    {
                      id: "bluff",
                      label: "Yes: it might fold a queen",
                      verdict: "wrong",
                      why: "Someone who won't fold bottom pair isn't folding top pair.",
                    },
                  ],
                  explain:
                    "This person also plays more eights to begin with: K-8 offsuit, J-8, 8-7, all of it. Call it 84 worse pairs against 57 hands that are queens or better. You'll lose this bet sometimes. It wins more often than it loses, which is all a value bet has to do.",
                },
                shift:
                  "Your cards and the queen are where they were. The eights changed their mind, and that gave the bet a job. This is why question one comes before “what's my bet for?”.",
              },
              {
                id: "ace-queen",
                changes: "cards",
                from: "start",
                say: "The reg's back. You've got [As Qd].",
                table: { spot: aceQueen },
                question: {
                  id: "ace-queen",
                  think: "choose",
                  concepts: ["value-bet"],
                  kind: "act",
                  prompt: "They check. $45 in the middle.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "wrong",
                      why: "Q-J would have paid you, and it won't offer.",
                    },
                    {
                      id: "small",
                      act: "bet",
                      size: 0.33,
                      verdict: "fine",
                      why: "It picks up the eights as well, and gives the queens a discount.",
                    },
                    {
                      id: "big",
                      act: "bet",
                      size: 0.89,
                      verdict: "best",
                      why: "Q-J, Q-T, Q-9 and some of the draws call this.",
                    },
                  ],
                  explain:
                    "The hands that call are the ones that called your tens: queens, and a few draws. Now the queens are worse than yours.",
                },
                shift:
                  "They call and fold with the same hands as before. You're on the other side of them now, so the job went from empty to obvious.",
              },
              {
                id: "nine-seven",
                changes: "cards",
                from: "start",
                say: "Same reg. Now you've got [9s 7s], and any five or ten makes your straight.",
                table: { spot: nineSeven },
                question: {
                  id: "nine-seven",
                  think: "goal",
                  concepts: ["bluff", "semi-bluff"],
                  kind: "choice",
                  prompt: "$40 with nine-high. Has it got a job?",
                  options: [
                    {
                      id: "calls",
                      label: "Yes: worse hands might call",
                      verdict: "wrong",
                      why: "You have nine-high. You'd have to look hard.",
                    },
                    {
                      id: "none",
                      label: "No: a queen calls",
                      verdict: "wrong",
                      why: "It does, and then you've still got eight cards to beat it with.",
                    },
                    {
                      id: "folds",
                      label: "Yes: A-8, 9-8 and sixes all fold",
                      verdict: "best",
                      why: "And all of those were beating you.",
                    },
                  ],
                  explain:
                    "The folds pile from the second screen is back. With tens you were beating all of it, so folding it out won you next to nothing. With nine-high nearly all of it beats you. That's a {bluff}, and when it's called you can still make your straight.",
                },
                shift:
                  "They fold the same hands they folded at the start. Folding an eight is worth about $5 to tens and the whole pot to nine-high.",
              },
            ],
            lesson:
              "Four versions of one bet, and the $40 was the only thing that stayed put. Whether it was any good came from who might call it and what you were holding when they did.",
          },
        },
      ],
    },
    {
      id: "where-im-at",
      title: "“I bet to see where I'm at”",
      blocks: [
        {
          kind: "text",
          text: "Think about what you'd learn from the $40. If they call, they've got a queen, or a draw, or an eight and a stubborn streak. If they fold, the hand's over and the news is no use to you. That's a lot of money for a shrug.\n\nYou will find things out when you bet. It's a nice extra on a bet that already had a reason.",
        },
        {
          kind: "callout",
          tone: "trap",
          title: "Betting so you don't have to decide later",
          text: "The river's going to be awkward, so you bet the turn to get out of it. It feels like taking charge. Mostly it swaps a cheap decision next street for an expensive one now, and the better hands were never going anywhere.",
        },
      ],
    },
  ],
  takeaways: [
    "“I'm betting so that ___ calls” or “so that ___ folds.” Put a hand in the blank.",
    "If the hands that fold were losing and the hands that call are winning, check.",
    "Protecting? Name the hand, make sure it folds, and weigh its chance of catching up against what the better hands cost you.",
    "Checking a middling pair keeps worse hands in and keeps the pot a size you like.",
  ],
  drills: [
    {
      id: "match-jobs",
      tags: { level: 1 },
      questions: [
        {
          id: "sort",
          think: "goal",
          concepts: ["value-bet", "bluff"],
          kind: "sort",
          prompt: "Give each bet its job.",
          buckets: [
            { id: "value", label: "Worse hands call" },
            { id: "bluff", label: "Better hands fold" },
            { id: "none", label: "No job" },
          ],
          items: [
            { id: "ak", label: "A-K on [Kh 9d 4s], $15 at a rec", in: "value" },
            {
              id: "jacks",
              label: "Jacks on [As Qd 6c], $40 “to find out”",
              in: "none",
              why: "Aces and queens call, tens fold.",
            },
            {
              id: "spades",
              label: "Missed spades, river, $90 at a reg who looks sick about one pair",
              in: "bluff",
            },
            { id: "qj", label: "Q-J on a queen-high river, $60 at a station", in: "value" },
            {
              id: "nines",
              label: "Nines on [Ah Kd 4c], $80 at someone who's called twice",
              in: "none",
              why: "Which ace folds? Which worse hand calls?",
            },
            {
              id: "open-ender",
              label: "An open-ender on the turn, $50 at a nit with nerves",
              in: "bluff",
              why: "With eight cards to hit if it gets called.",
            },
          ],
          explain:
            "The two with no job are both decent pairs. That's where it nearly always happens: too good to give up, not good enough to be called.",
        },
      ],
    },
    {
      id: "real-protection",
      table: { spot: eightsLow },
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
          id: "who-folds",
          think: "predict",
          concepts: ["equity-denial"],
          kind: "choice",
          prompt:
            "You've got eights, and this rec folds when they miss. Most of what they hold is two bigger cards. If you bet $14, what happens to K-J?",
          options: [
            {
              id: "calls",
              label: "It calls, and pays you while it's behind",
              verdict: "wrong",
              why: "Some recs would. This one's been folding.",
            },
            {
              id: "no-matter",
              label: "It folds, but it was drawing nearly dead anyway",
              verdict: "wrong",
              why: "Over two cards it gets there about a quarter of the time.",
            },
            {
              id: "folds",
              label: "It folds, and it had six cards to beat you with",
              verdict: "best",
              why: "Three kings, three jacks, and two chances to see one.",
            },
          ],
          explain:
            "Name the hand, it folds, it was a real threat. That's protection passing its test.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["equity-denial", "value-bet"],
          kind: "act",
          prompt: "$21 in the middle.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "wrong",
              why: "You're giving K-J, Q-T and A-9 a free go at you.",
            },
            {
              id: "two-thirds",
              act: "bet",
              size: 0.67,
              verdict: "best",
              why: "Sevens, fives and straight draws pay, and the big cards leave.",
            },
            {
              id: "huge",
              act: "bet",
              size: 2,
              verdict: "wrong",
              why: "K-J was leaving for $14. Now the seven's leaving too.",
            },
          ],
          explain:
            "Two jobs at once: sevens call and overcards fold. Compare the tens on queen-high, where the folds were 9-8 with five cards to hit and one street to do it.",
        },
      ],
    },
    {
      id: "want-it-gone",
      table: { spot: kingsStation },
      tags: {
        level: 2,
        players: ["station"],
        street: "turn",
        depth: "normal",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "jack-ten",
          think: "predict",
          concepts: ["equity-denial", "station"],
          kind: "choice",
          prompt:
            "You're worried about J-T. How much would it take to make this station fold it on the turn?",
          options: [
            {
              id: "thirty",
              label: "$30",
              verdict: "wrong",
              why: "They'd call that with a gutshot. They have.",
            },
            {
              id: "fifty",
              label: "About $60, the size of the pot",
              verdict: "wrong",
              why: "They called $60 with half as many cards to hit.",
            },
            {
              id: "nothing",
              label: "There isn't a sensible number",
              verdict: "best",
              why: "So stop trying to make it fold, and start charging it.",
            },
          ],
          explain:
            "Protection fails its second test here: the hand doesn't leave. That isn't bad news. J-T gets there with eight cards out of 44, and it's going to pay full price to try.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["value-bet", "station"],
          kind: "act",
          prompt: "$61 in the middle, $170 behind.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "wrong",
              why: "Free cards for the person who most wants cards.",
            },
            {
              id: "small",
              act: "bet",
              size: 0.33,
              verdict: "fine",
              why: "Paid by everyone. That's a hint about the price.",
            },
            {
              id: "big",
              act: "bet",
              size: 0.9,
              verdict: "best",
              why: "Nines, eights, spades and J-T, all in for about the pot.",
            },
          ],
          explain:
            "You started out wanting J-T gone and finished wanting it to call. Same cards, better question.",
        },
      ],
    },
    {
      id: "what-did-you-buy",
      table: { spot: kingsAce },
      tags: {
        level: 1,
        players: ["nit"],
        street: "turn",
        depth: "normal",
        position: "out",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "bought",
          think: "goal",
          concepts: ["showdown-value"],
          kind: "choice",
          prompt:
            "Kings, and an ace flopped. You bet $15 “to see where you're at” and the nit called. What did the $15 buy?",
          options: [
            {
              id: "folds",
              label: "The pot, whenever they didn't have an ace",
              verdict: "wrong",
              why: "Those were hands you were beating. You'd have won that pot, and maybe a bit more.",
            },
            {
              id: "news",
              label: "Expensive news: it's an ace, mostly, and you're losing",
              verdict: "best",
              why: "Which a check, and a look at what they did next, would have told you for less.",
            },
            {
              id: "initiative",
              label: "Control. They're reacting to you now",
              verdict: "wrong",
              why: "They're holding an ace and waiting for you to bet it again.",
            },
          ],
          explain:
            "Tens and nines fold, aces call. You've sorted their hands for them. From here, check, and fold to a real bet.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["nit"],
          kind: "act",
          prompt: "The turn's a nine. $53 in the middle, and it's on you first.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "best",
              why: "There's no hand to put in the blank.",
            },
            {
              id: "half",
              act: "bet",
              size: 0.5,
              verdict: "wrong",
              why: "Which ace folds for $25? They called to get here.",
            },
            {
              id: "big",
              act: "bet",
              size: 1.5,
              verdict: "wrong",
              why: "You might shift A-J. You'll also meet A-K and a set, at $80 a go.",
            },
          ],
          explain: "One bet without a job isn't fixed by a second one.",
        },
      ],
    },
    {
      id: "check-to-the-maniac",
      table: { spot: acesManiac },
      tags: {
        level: 2,
        players: ["maniac"],
        street: "flop",
        depth: "deep",
        position: "out",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "check-for",
          think: "goal",
          concepts: ["giving-rope", "maniac"],
          kind: "choice",
          prompt:
            "Aces, and the {maniac} behind you has bet every time it's been checked to them. Say you check. What's the check for?",
          options: [
            {
              id: "small-pot",
              label: "To keep the pot small with one pair",
              verdict: "wrong",
              why: "The pot isn't going to stay small. That's why you're checking.",
            },
            {
              id: "scared",
              label: "To see if they've got a king",
              verdict: "wrong",
              why: "They're betting whether they do or not, so you won't find out. You don't need to.",
            },
            {
              id: "bluffs",
              label: "So Q-J and 7-6 put money in",
              verdict: "best",
              why: "They'd fold to a bet. They'll happily make one.",
            },
          ],
          explain:
            "Bet, and only the hands with something pay. Check, and the hands with nothing pay too. The check earns its keep because of who's behind you.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["giving-rope", "maniac"],
          kind: "act",
          prompt: "$23 in the middle, you're first.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "best",
              why: "Three for three. Give them a fourth.",
            },
            {
              id: "bet",
              act: "bet",
              size: 0.67,
              verdict: "fine",
              why: "Kings and eights call and some nonsense raises. You lose the bluffs, and those are most of what they've got.",
            },
            {
              id: "shove",
              act: "allin",
              verdict: "wrong",
              why: "Even a maniac has a limit, and you just found it.",
            },
          ],
          explain:
            "On a board with two or three draws you'd bet more often: free cards cost more there. This one has almost nothing to draw to.",
        },
      ],
    },
    {
      id: "one-hand-three-jobs",
      tags: { level: 2, players: ["rec"], position: "in", pot: "single", depth: "normal" },
      questions: [],
      whatIf: {
        id: "nut-draw",
        title: "One hand, a new job each street",
        start: {
          table: { spot: flushDraw, at: { street: "flop", acts: 1 } },
          question: {
            id: "flop",
            think: "goal",
            concepts: ["bluff", "semi-bluff"],
            kind: "choice",
            prompt:
              "Ace-high and the best diamond draw. The rec folds small pairs and doesn't fold kings. If you bet $12, what for?",
            options: [
              {
                id: "folds",
                label: "So nines and sixes fold",
                verdict: "best",
                why: "Better hands fold, and when they don't, you've got nine diamonds and two cards to come.",
              },
              {
                id: "value",
                label: "So worse draws call",
                verdict: "fine",
                why: "A few do, and you're miles ahead of them. It isn't the main reason.",
              },
              {
                id: "king",
                label: "So a king folds",
                verdict: "wrong",
                why: "You've been told about the kings.",
              },
            ],
            explain: "Pocket nines were beating you and they've gone. That's a job.",
          },
        },
        twists: [
          {
            id: "turn",
            changes: "action",
            next: true,
            from: "last",
            say: "They call. The turn is the [5s] and they check.",
            table: { spot: flushDraw, at: { street: "turn", acts: 1 } },
            question: {
              id: "turn",
              think: "choose",
              concepts: ["free-card"],
              kind: "act",
              prompt: "$45 in the middle.",
              options: [
                {
                  id: "check",
                  act: "check",
                  verdict: "best",
                  why: "The small pairs mostly left on the flop. Take the {free-card}.",
                },
                {
                  id: "half",
                  act: "bet",
                  size: 0.67,
                  verdict: "fine",
                  why: "It folds the eights that got this far. It also pays the kings you've been told about, who are most of them.",
                },
                {
                  id: "shove",
                  act: "allin",
                  verdict: "wrong",
                  why: "$178 to fold out an eight.",
                },
              ],
              explain:
                "The hands that would fold have mostly folded. So the job moves over to the check: see the river for nothing.",
            },
            shift:
              "Your hand's the same. The list isn't: it's kings and stubborn eights now, and a bet needs somebody to fold.",
          },
          {
            id: "river",
            changes: "action",
            next: true,
            from: "last",
            say: "The river is the [2d]. You've made the best flush there is. They check.",
            table: { spot: flushDraw },
            question: {
              id: "river",
              think: "choose",
              concepts: ["value-bet"],
              kind: "act",
              prompt: "$45 in the middle, $178 behind.",
              options: [
                {
                  id: "check",
                  act: "check",
                  verdict: "wrong",
                  why: "The nuts, and you've decided to be modest.",
                },
                {
                  id: "third",
                  act: "bet",
                  size: 0.33,
                  verdict: "fine",
                  why: "It gets called. A king was good for a lot more.",
                },
                {
                  id: "big",
                  act: "bet",
                  size: 0.9,
                  verdict: "best",
                  why: "“Won't fold a king.” They told you the price themselves.",
                },
              ],
              explain:
                "Third job in three streets. Now you want calls, and you know exactly which hand is calling.",
            },
            shift:
              "The kings that made the turn bet pointless are the reason for this one. They were always going to call. Now you want them to.",
          },
        ],
        lesson:
          "You held the same two cards throughout. The job changed on each street, because who was left changed, and then the board did.",
      },
    },
    {
      id: "size-the-job",
      table: { spot: aceJack },
      tags: {
        level: 3,
        players: ["rec"],
        street: "river",
        depth: "normal",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "who",
          think: "goal",
          concepts: ["value-bet"],
          kind: "choice",
          prompt: "They've called twice and checked the river. Who's this bet for?",
          options: [
            {
              id: "jacks",
              label: "K-J, Q-J, J-T",
              verdict: "best",
              why: "Top pair pays, you've been told.",
            },
            {
              id: "eights",
              label: "Eights",
              verdict: "fine",
              why: "They'd call something small. So it's a little from everyone or a lot from the jacks, and you've been told the jacks pay.",
            },
            {
              id: "fours",
              label: "A four",
              verdict: "wrong",
              why: "That would be three of them, and it'd be delighted.",
            },
          ],
          explain: "Name them first. Now the size can be about them.",
        },
        {
          id: "size",
          think: "choose",
          concepts: ["value-bet"],
          kind: "size",
          prompt: "$109 in the middle, $146 behind. Set it for the hand you named.",
          from: 0.2,
          to: 1.3,
          bands: [
            {
              upTo: 0.4,
              verdict: "fine",
              why: "Eights and jacks both call. The jacks got a bargain.",
            },
            {
              upTo: 0.8,
              verdict: "best",
              why: "A jack still calls, grumbling. That's the sound you want.",
            },
            {
              upTo: 1.3,
              verdict: "wrong",
              why: "Now K-J pauses and J-T goes. The hands left are fours.",
            },
          ],
          explain:
            "There are 24 worse jacks, and they pay top pair prices. Push it until J-T starts to look at the ceiling, then stop.",
        },
      ],
    },
    {
      id: "sevens-river",
      table: { spot: sevensRiver },
      tags: {
        level: 1,
        players: ["rec"],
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
          concepts: ["showdown-value"],
          kind: "act",
          prompt: "Sevens. They called $10 on the turn and check the river. $41 in the middle.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "best",
              why: "You beat the ace-highs and the threes. Go and see.",
            },
            {
              id: "half",
              act: "bet",
              size: 0.5,
              verdict: "wrong",
              why: "Finish the sentence. A nine calls and beats you. A-J folds and didn't.",
            },
            {
              id: "pot",
              act: "bet",
              size: 1,
              verdict: "wrong",
              why: "A nine might go. So might your $41, to a king that was being shy.",
            },
          ],
          explain:
            "No drama, no trick. The hand can win for nothing, so let it try. Most rivers with a middling pair look like this.",
        },
      ],
    },
    {
      id: "finish-the-sentence",
      table: { spot: kingQueenWhale },
      tags: {
        level: 2,
        players: ["whale"],
        street: "flop",
        depth: "normal",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "say",
          think: "goal",
          concepts: ["value-bet", "whale"],
          kind: "say",
          prompt:
            "“I'm betting $___ so that ___.” Finish it, against a {whale} who's in for a third time and loving it.",
          model:
            "I'm betting $25 so that any worse queen, any jack, a seven, two clubs and every straight draw calls. The whale has loads of those, and $25 doesn't lose a single one of them. A set or two pair will let me know.",
          points: [
            "You named at least two hands that are worse than yours",
            "Your size is one those hands would call",
            "You didn't say “to protect”, or you did and you named what folds",
          ],
          explain:
            "If yours was “so that the draws fold”: they won't, and you don't need them to. They're paying to chase you.",
        },
      ],
    },
  ],
};

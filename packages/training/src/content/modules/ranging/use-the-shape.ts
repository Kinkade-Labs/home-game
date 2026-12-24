import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";
import { callCall, kingTen, kingTenBig, recThreeBet, tags } from "./spots";

const yourBet: Spot = {
  id: "ranging.your-river-bet",
  hero: "BTN",
  cards: "Kc Js",
  villains: {
    BB: { type: "station", notes: "Has called three rivers tonight, twice with third pair." },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Kh 8s 5d", acts: "BB check, BTN bet 14, BB call" },
    turn: { card: "2c", acts: "BB check, BTN bet 35, BB call" },
    river: { card: "6d", acts: "BB check" },
  },
};

/** King-nine on a king-high river: a caller, then somebody who folds one pair. */
const kingNine: Spot = {
  id: "ranging.king-nine-caller",
  hero: "BTN",
  cards: "Kc 9c",
  villains: {
    BB: { type: "station", notes: "Called two rivers tonight with second pair and won one." },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Kh 8s 5d", acts: "BB check, BTN bet 14, BB call" },
    turn: { card: "2c", acts: "BB check, BTN bet 35, BB call" },
    river: { card: "2h", acts: "BB check" },
  },
};
const kingNineFolder = vary(kingNine, {
  id: "ranging.king-nine-folder",
  villains: {
    BB: {
      type: "reg",
      tendencies: ["overfolds-to-big-bets"],
      notes:
        "Twice tonight, folded top pair face up to a pot-size third bet on a river that changed nothing. K-T, then K-J.",
    },
  },
});
const missFolder = vary(kingNineFolder, { id: "ranging.jack-ten-folder", cards: "Jc Tc" });
const missCaller = vary(kingNine, { id: "ranging.jack-ten-caller", cards: "Jc Tc" });

const tensPolar: Spot = {
  id: "ranging.tens-two-ends",
  stack: 300,
  hero: "BTN",
  cards: "Th Td",
  villains: {
    SB: {
      type: "reg",
      notes: "Three re-raises tonight that you got to see: A-A, 7-6 suited, A-4 suited.",
    },
  },
  line: { pre: "BTN raise 10, SB raise 40, BB fold" },
};
const tensLinear = vary(tensPolar, {
  id: "ranging.tens-top-only",
  villains: { SB: { type: "rec", notes: "Two re-raises tonight. Queens, and ace-king." } },
});

const walkedOff: Spot = {
  id: "ranging.one-end-walked-off",
  hero: "BB",
  cards: "Qd Js",
  villains: {
    CO: {
      type: "reg",
      notes:
        "Bets most flops, takes the free card on the turn, then bets big if it missed. Showed jack-ten and king-ten doing it tonight.",
    },
  },
  line: {
    pre: "CO raise 8, BB call",
    flop: { cards: "Qs 9h 4h", acts: "BB check, CO bet 10, BB call" },
    turn: { card: "2c", acts: "BB check, CO check" },
    river: { card: "3s", acts: "BB check, CO bet 50" },
  },
};
const tappedTwice: Spot = {
  id: "ranging.reg-taps-twice",
  hero: "BB",
  cards: "6h 5h",
  villains: { BTN: { type: "reg", notes: "Lets small pots go. Doesn't call to be nosy." } },
  line: {
    pre: "BTN raise 8, BB call",
    flop: { cards: "Ts 9s 7d", acts: "BB check, BTN check" },
    turn: { card: "2h", acts: "BB check, BTN check" },
    river: { card: "3c", acts: "" },
  },
};

export const USE_THE_SHAPE: Lesson = {
  id: "ranging.use-the-shape",
  title: "So what do I do about it?",
  asks: "I know the shape. What now?",
  summary:
    "Top down, two ends, all middle: who you raise, who you call, and when you're the one who has to bet.",
  teaches: ["linear", "polar", "condensed"],
  needs: ["ranging.shapes"],
  steps: [
    {
      id: "same-twenty",
      title: "The same twenty, six hands of yours",
      table: { spot: kingTen },
      blocks: [
        {
          kind: "text",
          text: "The reg's $20 again. You know its shape: straights and sets at the top, then all his tens, then a few misses. Mostly top down.\n\nYou don't always have king-ten when you get here. Give yourself some other hands and decide what each one does.",
        },
        {
          kind: "question",
          question: {
            id: "six-hands",
            think: "choose",
            concepts: ["merged", "kicker"],
            kind: "sort",
            prompt: "$20 into $41. You need to win 25% to call. What does each of these want?",
            hint: "How much of that bet does each one beat? His tens are the biggest part of it.",
            buckets: [
              { id: "raise", label: "Raise" },
              { id: "call", label: "Call" },
              { id: "fold", label: "Fold" },
            ],
            items: [
              {
                id: "ace-ten",
                label: "[Ad Ts]",
                in: "call",
                why: "Ahead of nearly all his tens, about 67% in all. Raise and Q-T gives up.",
              },
              {
                id: "straight",
                label: "[9h 8h], the best hand there is",
                in: "raise",
                why: "Every good ten he has might pay a bit more.",
              },
              {
                id: "ace-seven",
                label: "[As 7s]",
                in: "fold",
                why: "14%. The tens that beat it are most of what he's betting.",
              },
              {
                id: "sevens",
                label: "[7h 7c], a set",
                in: "raise",
                why: "Wins nine times in ten against this bet.",
              },
              {
                id: "king-queen",
                label: "[Kd Qs], no pair",
                in: "fold",
                why: "It beats his misses and nothing else, and they're a small part of this one.",
              },
              { id: "king-ten", label: "[Kh Th]", in: "call", why: "56%, and it only needs 25." },
            ],
            explain:
              "Line your hands up from best to worst and draw two lines across. Above the top line you raise. Below the bottom one you fold. In between you call. Against a top-down bet that works, because each step up beats a bit more of him.",
          },
        },
      ],
    },
    {
      id: "top-down",
      title: "Against top down, rank does the work",
      table: { spot: kingTen },
      blocks: [
        {
          kind: "text",
          text: "Three things follow from the middle being in there.\n\n**Your kicker earns money.** Queen-ten and jack-ten are betting, so ace-ten and king-ten have something to beat.\n\n**Your big hands raise.** There's somebody to pay you. He put in $20 with a hand he likes, and some of the time he'll put in $70.\n\n**A bluff-raise has a target.** That same queen-ten bet $20 to get called by a seven. It didn't sign up for $90. Against someone who can let a ten go, that's a hand you can push. Against someone who can't, leave it alone.",
        },
        {
          kind: "callout",
          tone: "key",
          title: "Top down: draw your two lines",
          text: "Raise the top of yours, call while you beat enough of his, fold the rest. The better your hand, the better you do.",
        },
      ],
    },
    {
      id: "re-raised",
      title: "The re-raise, both ways",
      table: { spot: recThreeBet },
      blocks: [
        {
          kind: "text",
          text: "Same thing before the flop, and here it saves you real money. The rec makes it $35. You drew his list last time: tens and up, A-J suited, K-Q suited, A-Q, A-K. Here's how some decent hands do against it, next to the two-ended kind, which has the same number of hands in it.",
        },
        {
          kind: "compare",
          head: ["You hold", "Vs top down", "Vs two ends"],
          rows: [
            ["A-Q suited", "42%", "49%"],
            ["T-T", "42%", "56%"],
            ["A-J offsuit", "31%", "46%"],
            ["K-J offsuit", "29%", "38%"],
          ],
          note: "All the way to the river, with nobody betting again. Acting first after the flop, you'll get a bit less than your share.",
        },
        {
          kind: "question",
          question: {
            id: "ace-queen-suited",
            think: "choose",
            concepts: ["linear", "domination"],
            kind: "act",
            prompt: "$25 more to call, $48 out there already. You have [Ad Qd].",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "fine",
                why: "Against somebody who only does this with queens or better and A-K, yes. This list is longer.",
              },
              {
                id: "call",
                act: "call",
                verdict: "best",
                why: "You need 34% and you've got about 42. You're ahead of A-J and K-Q, and it's suited.",
              },
              {
                id: "raise",
                act: "raise",
                to: 90,
                verdict: "wrong",
                why: "Who folds? The hands you beat might. The ones that beat you are thrilled.",
              },
            ],
            explain:
              "So against a top-down re-raise: play on with the hands that sit *inside* his list, and let go of the ones it was built to beat, like A-J and K-J offsuit. Don't bluff it. There isn't a bad hand in there to push out.",
          },
        },
        {
          kind: "text",
          text: "Against two ends, look what happened to tens: 42% became 56%. He's put a pile of 7-6 suited in with his aces. So your middle hands *call* more. They still don't raise. If you make it $90, the 7-6 goes away, the aces stay, and you've thrown out everything you were beating.",
        },
      ],
    },
    {
      id: "count-the-misses",
      title: "Against two ends, you need one number",
      table: { spot: kingTenBig },
      blocks: [
        {
          kind: "text",
          text: "Now the $80. His tens have gone, so there are no lines to draw. Any pair you've got beats the same misses and loses to the same monsters.\n\nWhat you need instead is: **how many missed hands does he have to be betting?** The size of the bet tells you.",
        },
        {
          kind: "compare",
          head: ["He bets", "You need", "One miss for every…"],
          rows: [
            ["half the pot", "25%", "3 real hands"],
            ["the pot", "33%", "2 real hands"],
            ["twice the pot", "40%", "1½ real hands"],
          ],
        },
        {
          kind: "question",
          question: {
            id: "how-many-misses",
            think: "predict",
            concepts: ["polar", "bluff-catcher", "combo"],
            kind: "number",
            prompt:
              "He's got 20 real hands here: eight straights, nine sets, three two pairs. It's about twice the pot. How many misses does he have to be betting before king-ten breaks even?",
            hint: "Two misses for every three real hands.",
            answer: 13,
            within: 1,
            unit: "combos",
            explain:
              "20 × 2 ÷ 3 is 13, and a fourteenth before you're making money. Now go and look for them. J-9, J-8 and Q-9 suited all missed, and that's twelve combos if he fires every single one. So even against a man who never gives up on a miss you're a little short, and king-ten folds. Notice that your ten didn't come into it.",
          },
        },
      ],
    },
    {
      id: "leave-the-middle",
      title: "Call or fold. Don't raise the middle",
      table: { spot: kingTenBig },
      blocks: [
        {
          kind: "question",
          question: {
            id: "which-raises",
            think: "choose",
            concepts: ["polar", "bluff-catcher"],
            kind: "choice",
            prompt:
              "Say you've watched this reg fire three missed draws tonight, and he'll do it with worse draws than you'd think. So you're calling with some of your pairs. Which of these should *raise* his $80?",
            options: [
              {
                id: "ace-ten",
                label: "[Ad Ts]. It's the best pair you can have",
                verdict: "wrong",
                why: "His misses fold and his straights call. You've turned a hand that wins a lot into one that only gets seen when it's losing.",
              },
              {
                id: "straight",
                label: "[9h 8h]. It beats his real hands",
                verdict: "best",
                why: "The sets and the smaller straight can pay you. The misses were never going to, whatever you did.",
              },
              {
                id: "busted",
                label: "[Ah Jd]. It can't win unless he folds",
                verdict: "wrong",
                why: "It already beats J-9 high. And the hands that beat it just bet twice the pot. They're not leaving.",
              },
            ],
            explain:
              "A raise is for getting called by worse or folding out better. With a middling hand against two ends you get neither: the bad half folds, the good half doesn't. So your pairs call or fold as a block, and only hands that beat the top half raise.",
          },
        },
        {
          kind: "text",
          text: "If you're going to call with some of them and not others, forget which is prettiest. Pick the one that takes away his real hands and leaves his misses alone. If he fires all twelve, [As 7s] wins 41% here and [Kh Th] wins 38. The price is 40, so that's a call and a fold. [Jh Th] wins 33%, because your jack is a card he'd need for J-9 and J-8. There's a whole lesson on that at the end of the module.",
        },
        {
          kind: "callout",
          tone: "trap",
          title: "Raising to “find out where I'm at”",
          text: "With top pair against a huge river bet, you do find out. Everything you beat says goodnight and everything else says “all in”. It's an expensive way to learn what a call would have shown you.",
        },
      ],
    },
    {
      id: "all-middle",
      title: "All middle: it's up to you",
      table: { spot: callCall },
      blocks: [
        {
          kind: "text",
          text: "Different river. She check-called twice on [Qh 8h 3c 4s] and checked the [2d]. Queens, eights, pocket pairs, hearts that missed. The big hands raised long ago.\n\nNothing's going to happen here unless you do it. She won't bet, and there's hardly anything in there that raises. So it's the safest shape in poker to bet *into*, and the only thing left to ask is what her middle does when you bet: does it pay, or does it go?",
        },
        {
          kind: "question",
          question: {
            id: "pay-or-go",
            think: "predict",
            concepts: ["condensed", "polar", "value-target"],
            kind: "sort",
            prompt: "Three kinds of river. What's each one good for?",
            buckets: [
              { id: "value", label: "Bet your good hands" },
              { id: "bluff", label: "Bluff it" },
              { id: "neither", label: "Call or fold" },
            ],
            items: [
              {
                id: "rec",
                label: "Rec who called two real bets on a {wet} board, then checked",
                in: "value",
                why: "Her middle's already shown you that it calls.",
              },
              {
                id: "reg-taps",
                label: "Reg who checked behind on the flop and again on the turn",
                in: "bluff",
                why: "The weakest middle there is, held by somebody who knows how to fold.",
              },
              {
                id: "reg-big",
                label: "Reg who bets twice the pot at you",
                in: "neither",
                why: "Two ends. You can't push the top off and you can't get paid by the bottom.",
              },
              {
                id: "station",
                label: "Station who's called everything",
                in: "value",
                why: "Whatever shape he is, he calls.",
              },
              {
                id: "nit",
                label: "Nit who called $6 into $40, then checked twice",
                in: "bluff",
                why: "All middle, and it cost him $6. It won't cost him $30.",
              },
            ],
            explain:
              "The shape says how safe it is to bet. The person says what the bet is for. A sticky middle gets your good hands, bet big, and none of your misses. A middle that folds is where a bluff has something to do.",
          },
        },
      ],
    },
    {
      id: "build-your-own",
      title: "Now build yours the same way",
      blocks: [
        {
          kind: "text",
          text: "You've got a shape too, and you choose it. Before the flop you picked your re-raises by asking one thing: can this person fold? It's the same question on the river.\n\nIf they **can't** fold, bet top down. Your sets, your top pairs, and then keep going into hands you'd normally be shy about. No misses.\n\nIf they **can**, bet two ends. Your big hands, and a few misses at the same size. The middle checks, because a big bet folds the hands it was beating.",
        },
        {
          kind: "spectrum",
          title: "Your river, best hands on the left",
          rows: [
            {
              label: "Against a caller",
              parts: [
                { label: "Big hands", share: 20, tone: "value", does: "Bet" },
                { label: "Good one pair", share: 30, tone: "value", does: "Bet as well" },
                { label: "Small pairs", share: 20, tone: "medium", does: "Check" },
                { label: "Misses", share: 30, tone: "air", does: "Check, and lose quietly" },
              ],
            },
            {
              label: "Against a folder",
              parts: [
                { label: "Big hands", share: 20, tone: "value", does: "Bet big" },
                { label: "One pair, all sorts", share: 50, tone: "medium", does: "Check" },
                { label: "Some misses", share: 12, tone: "accent", does: "Bet big" },
                { label: "The rest", share: 18, tone: "air", does: "Give up" },
              ],
            },
          ],
          note: "Rough, to show where the hole goes.",
        },
        {
          kind: "text",
          text: "Most people at a home game are the first row. If you only remember one of these, remember that one, and stop putting misses in it.",
        },
      ],
    },
    {
      id: "what-if",
      title: "Swap the man, swap the hand",
      blocks: [
        {
          kind: "what-if",
          whatIf: {
            id: "caller-or-folder",
            title: "You've bet twice. He checks the river",
            start: {
              table: { spot: kingNine },
              question: {
                id: "start",
                think: "choose",
                concepts: ["merged", "station"],
                kind: "act",
                prompt: "The station checks. King-nine, $119 in the middle, $141 behind.",
                options: [
                  {
                    id: "check",
                    act: "check",
                    verdict: "wrong",
                    why: "He's called rivers with second pair. There's $60 to $90 sitting there.",
                  },
                  {
                    id: "sixty",
                    act: "bet",
                    size: 0.5,
                    verdict: "fine",
                    why: "Gets paid. By a man who wasn't looking at the size.",
                  },
                  {
                    id: "ninety",
                    act: "bet",
                    size: 0.76,
                    verdict: "best",
                    why: "His eights and small kings call, and nearly the same number of them as for $60.",
                  },
                ],
                explain:
                  "Top down, and king-nine is well inside it. When he calls you win about three times in four.",
              },
            },
            twists: [
              {
                id: "folder",
                changes: "player",
                from: "start",
                say: "Same cards. Now it's a reg, and twice tonight he's called two streets with top pair and then folded it to a pot-size river bet, face up.",
                table: { spot: kingNineFolder },
                question: {
                  id: "folder",
                  think: "choose",
                  concepts: ["polar", "showdown-value"],
                  kind: "act",
                  prompt: "King-nine again. He checks.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "best",
                      why: "It wins about six times in ten if you turn it over. A big bet folds exactly those.",
                    },
                    {
                      id: "forty",
                      act: "bet",
                      size: 0.34,
                      verdict: "fine",
                      why: "Small enough that an eight might look. It's close to checking.",
                    },
                    {
                      id: "ninety",
                      act: "bet",
                      size: 0.76,
                      verdict: "wrong",
                      why: "The eights fold, and so do the small kings you were beating. K-Q and sets don't. You've paid to lose the customers.",
                    },
                  ],
                  explain:
                    "The same hand moved from “bet” to “hole in the middle”, and it's because of what he folds.",
                },
                shift: "Your king-nine didn't get worse. The hands that were going to pay it left.",
              },
              {
                id: "miss",
                changes: "cards",
                from: "last",
                say: "Same reg. But you've got [Jc Tc], and it never got there.",
                table: { spot: missFolder },
                question: {
                  id: "miss",
                  think: "choose",
                  concepts: ["polar", "bluff"],
                  kind: "act",
                  prompt: "Jack-high. He checks.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "fine",
                      why: "You'll win about never, but it costs nothing. Against somebody you hadn't seen fold top pair, this would be the play.",
                    },
                    {
                      id: "forty",
                      act: "bet",
                      size: 0.34,
                      verdict: "wrong",
                      why: "He's folded to *big* ones. His eights look at $40.",
                    },
                    {
                      id: "big",
                      act: "bet",
                      size: 1,
                      verdict: "best",
                      why: "It has to work half the time. He's called twice with one pair, and twice you've watched him fold a good one to exactly this.",
                    },
                  ],
                  explain:
                    "Count it. If he keeps K-Q and his sets and lets K-J, K-T, eights and the pairs in between go, that's about 50 folds against 20 calls. If he kept all his kings, the folds would be about 28 in 70, or 40%, and you'd be throwing $120 away. So the top pairs are the whole bluff, and those two hands he showed are the reason to make it.\n\nThis is the other end. The hands you'd bet big against him are your sets and this, with king-nine checking in between.",
                },
                shift:
                  "The man's the same and your hand got much worse, so you bet more. That's what two ends feels like from the inside.",
              },
              {
                id: "miss-caller",
                changes: "player",
                from: "last",
                say: "Still jack-high. The station's back.",
                table: { spot: missCaller },
                question: {
                  id: "miss-caller",
                  think: "choose",
                  concepts: ["station", "bluff"],
                  kind: "act",
                  prompt: "He checks. $119 in there.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "best",
                      why: "No misses against a caller. You're done.",
                    },
                    {
                      id: "big",
                      act: "bet",
                      size: 1,
                      verdict: "wrong",
                      why: "He'd need to fold half the time. Say he lets go of a third of his hands. That's nowhere near.",
                    },
                    {
                      id: "ninety",
                      act: "bet",
                      size: 0.76,
                      verdict: "wrong",
                      why: "Cheaper, and still aimed at somebody who calls with eights.",
                    },
                  ],
                  explain: "The bottom end has no job here. It goes back in the drawer.",
                },
                shift:
                  "Good hand against the caller, bad hand against the folder. The other two combinations check.",
              },
            ],
            lesson:
              "You never needed the word “polar” to get those four right. You asked who folds, and the shape came out by itself.",
          },
        },
      ],
    },
  ],
  takeaways: [
    "Top down: your kicker counts. Raise your best, call while you beat enough of it, fold the rest.",
    "Two ends: count his real hands, then ask if he has the misses the price needs. Never raise a middling hand.",
    "All middle: they won't bet, so it's up to you. Good hands if they call, a big bluff if they fold.",
    "Your own bets: callers get top down, folders get two ends.",
  ],
  drills: [
    {
      id: "misses-for-the-price",
      tags: tags(1, "river", "in", [], { depth: undefined }),
      questions: [
        {
          id: "pot-bet",
          think: "predict",
          concepts: ["polar", "combo", "pot-odds"],
          kind: "number",
          prompt:
            "A river bet the size of the pot. You make it 16 hands he'd bet for value, and all of them beat you. How many misses does he need to be firing before a call breaks even?",
          hint: "At a pot-size bet you need to win one time in three.",
          answer: 8,
          within: 0,
          unit: "combos",
          explain: "One for every two: 8. Then you'd win 8 times out of 24.",
        },
        {
          id: "name-them",
          think: "choose",
          concepts: ["polar", "bluff-catcher"],
          kind: "choice",
          prompt:
            "You go looking and can only name four, a couple of hearts and a missed gutshot. What do you do with your top pair?",
          options: [
            {
              id: "fold",
              label: "Fold",
              verdict: "best",
              why: "4 out of 20 is 20% and you need 33. It isn't close enough to talk yourself into.",
            },
            {
              id: "call",
              label: "Call. It's top pair",
              verdict: "wrong",
              why: "Which of his 16 does your top pair beat?",
            },
            {
              id: "raise",
              label: "Raise, so he can't bluff you",
              verdict: "wrong",
              why: "The four fold and the sixteen don't.",
            },
          ],
          explain:
            "If you can't name the misses, assume he can't either. People don't invent bluffs on rivers. They run out of draws.",
        },
      ],
    },
    {
      id: "advice-to-shape",
      tags: tags(2, "river", "in", [], { depth: undefined }),
      questions: [
        {
          id: "sort",
          think: "choose",
          concepts: ["linear", "polar", "condensed"],
          kind: "sort",
          prompt: "Good advice, all of it, for one shape each. What are you up against?",
          buckets: [
            { id: "top-down", label: "Top down" },
            { id: "ends", label: "Two ends" },
            { id: "middle", label: "All middle" },
          ],
          items: [
            {
              id: "second-pair",
              label: "“Second pair's as good as top pair here”",
              in: "ends",
              why: "Both beat the misses and lose to the rest.",
            },
            {
              id: "nobody-bets",
              label: "“Nobody's going to bet this but you”",
              in: "middle",
            },
            {
              id: "dominated",
              label: "“Fold K-J offsuit. It's full of A-K and K-Q”",
              in: "top-down",
            },
            {
              id: "kicker",
              label: "“Ace-ten calls, ten-eight folds”",
              in: "top-down",
              why: "Kickers only matter if worse kickers are betting.",
            },
            {
              id: "one-size",
              label: "“Don't raise your pair. Nothing worse calls”",
              in: "ends",
            },
            {
              id: "no-fear",
              label: "“Bet, and don't lie awake worrying about a raise”",
              in: "middle",
              why: "The hands that raise did it two streets ago.",
            },
          ],
          explain:
            "None of these is good advice by itself. “Never raise top pair” is right against one shape and costs you money against another.",
        },
      ],
    },
    {
      id: "tens-re-raised",
      whatIf: {
        id: "tens",
        title: "Tens, and it's $40",
        start: {
          table: { spot: tensPolar },
          question: {
            id: "polar",
            think: "choose",
            concepts: ["polar", "3-bet"],
            kind: "act",
            prompt:
              "The small blind makes it $40. You've seen three of his re-raises tonight: aces, 7-6 suited and A-4 suited. You have the button and tens.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "wrong",
                why: "Two of the three hands you've seen are well behind tens.",
              },
              {
                id: "call",
                act: "call",
                verdict: "best",
                why: "You're about 56% against that kind of list, you're last to act, and his 7-6 stays in.",
              },
              {
                id: "raise",
                act: "raise",
                to: 100,
                verdict: "wrong",
                why: "Goodbye 7-6, hello aces. The hands you beat are the ones that fold.",
              },
            ],
            explain:
              "Tens are a middle hand, and the middle calls against two ends. It's the same reason king-ten didn't raise the $80.",
          },
        },
        twists: [
          {
            id: "top-only",
            changes: "player",
            from: "start",
            say: "Same $40. This time the small blind's a rec, and tonight's two re-raises were queens and ace-king.",
            table: { spot: tensLinear },
            question: {
              id: "top-only",
              think: "choose",
              concepts: ["linear", "3-bet", "set-mining"],
              kind: "act",
              prompt: "$30 more to call, $260 behind it.",
              options: [
                {
                  id: "fold",
                  act: "fold",
                  verdict: "best",
                  why: "Queens or better and A-K: you're about 37% before anybody bets again, and they will.",
                },
                {
                  id: "call",
                  act: "call",
                  verdict: "fine",
                  why: "To flop a set and win the lot, or on a guess that he does it with jacks and A-Q too. You'd want nearer $450 behind for the set alone.",
                },
                {
                  id: "raise",
                  act: "raise",
                  to: 100,
                  verdict: "wrong",
                  why: "He isn't folding queens, and A-K is a coin flip you've paid extra for.",
                },
              ],
              explain:
                "The price says you need about 37%, so on paper it's level. Then come the flops with a queen, a king or an ace on them, and you're guessing for $260.",
            },
            shift:
              "Your tens and the price didn't change. His bottom end disappeared, and that was the part you were beating.",
          },
        ],
        lesson: "A re-raise isn't strong or weak until you know what's at the bottom of it.",
      },
      questions: [],
      tags: tags(2, "pre", "in", ["reg"], { pot: undefined }),
    },
    {
      id: "aces-into-the-middle",
      table: { spot: callCall },
      tags: tags(2, "river", "in", ["rec"], { depth: "normal" }),
      questions: [
        {
          id: "shape",
          think: "read",
          concepts: ["condensed", "capped"],
          kind: "choice",
          prompt:
            "She's called twice on [Qh 8h 3c 4s] and checked the [2d]. Which of these describes what's left?",
          options: [
            {
              id: "ends",
              label: "A set or a busted draw",
              verdict: "wrong",
              why: "Where did all her queens go? She'd have to have folded top pair.",
            },
            {
              id: "top",
              label: "Two pair and better. She's called twice",
              verdict: "wrong",
              why: "On two hearts those raised the flop.",
            },
            {
              id: "middle",
              label: "One pair and missed hearts",
              verdict: "best",
              why: "The top raised, the bottom folded.",
            },
          ],
          explain: "Condensed: lots of queens and eights, no top, some hearts that never arrived.",
        },
        {
          id: "aces-worth",
          think: "read",
          concepts: ["condensed", "value-target"],
          kind: "choice",
          prompt: "Your aces beat nearly all of that. Why does the shape matter to them?",
          options: [
            {
              id: "customers",
              label: "The middle is where the calls come from",
              verdict: "best",
              why: "Lots of hands good enough to pay, very few that raise you.",
            },
            {
              id: "danger",
              label: "It means you should slow down",
              verdict: "wrong",
              why: "Slow down for what? The hands that beat you raised two streets ago.",
            },
            {
              id: "nothing",
              label: "It doesn't. Aces are aces",
              verdict: "wrong",
              why: "Put them against a polar list and they'd be a bluff-catcher too.",
            },
          ],
          explain:
            "Big pairs love a condensed range. It's full of second-best hands that don't want to believe it.",
        },
        {
          id: "how-much",
          think: "choose",
          concepts: ["condensed", "value-target"],
          kind: "act",
          prompt: "$121 in the middle, $140 behind. She's an ordinary rec.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "wrong",
              why: "She isn't going to bet it for you. This shape never does.",
            },
            {
              id: "sixty",
              act: "bet",
              size: 0.5,
              verdict: "fine",
              why: "The eights look at it. The queens would have paid more, though, and there are more of them.",
            },
            {
              id: "hundred",
              act: "bet",
              size: 0.83,
              verdict: "best",
              why: "Her queens have come this far. You lose some eights and you make it back on the queens.",
            },
            {
              id: "allin",
              act: "allin",
              verdict: "fine",
              why: "Not crazy at all. Queens sigh and call often enough. Less so if you've seen her fold one.",
            },
          ],
          explain:
            "Nothing in there raises you, so the size is only about who pays. With a list this full of top pairs, aim at them.",
        },
      ],
    },
    {
      id: "your-own-shape",
      table: { spot: yourBet },
      tags: tags(3, "river", "in", ["station"], { depth: "normal" }),
      questions: [
        {
          id: "say",
          think: "read",
          concepts: ["merged", "station"],
          kind: "say",
          prompt:
            "He's called two streets and checked. You're going to bet some hands here and check others. Name the shape of your betting range against him, and say which of your hands go in it.",
          model:
            "Merged. I bet everything from sets down through K-J, K-T, probably K-9 and maybe A-8, because he's called rivers with third pair. No bluffs, because he's called rivers with third pair. My missed hands check and lose quietly.",
          points: [
            "You said merged, or “value all the way down”",
            "You had medium hands in the bet, not only the big ones",
            "You left the bluffs out",
            "Your reason was about him",
          ],
          explain:
            "People bet polar here out of habit: the big hands for value, the busted ones as a bluff, and K-J checks because it's “only top pair”. Against him that's two mistakes out of three.",
        },
        {
          id: "do-it",
          think: "choose",
          concepts: ["merged", "value-target"],
          kind: "act",
          prompt: "So, K-J. $119 in the middle, $141 behind.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "wrong",
              why: "You'd win what's there. He'd have paid with a worse king, an eight, sometimes a five.",
            },
            {
              id: "sixty",
              act: "bet",
              size: 0.5,
              verdict: "fine",
              why: "Worse kings, eights and a stubborn pocket pair all call it. They'd nearly all have called more.",
            },
            {
              id: "ninety",
              act: "bet",
              size: 0.76,
              verdict: "best",
              why: "He calls rivers with third pair. The size isn't what he's looking at.",
            },
            {
              id: "allin",
              act: "allin",
              verdict: "fine",
              why: "He might well. You start to lose some eights, and a six just made a few straights and two pairs.",
            },
          ],
          explain:
            "If you'd seen him fold a river tonight you'd drop the size, and if you'd seen him raise one you'd still bet and then believe him.",
        },
      ],
    },
    {
      id: "nobody-wanted-it",
      table: { spot: tappedTwice },
      tags: tags(2, "river", "out", ["reg"], { depth: "normal" }),
      questions: [
        {
          id: "shape",
          think: "read",
          at: { street: "turn", acts: 2 },
          concepts: ["condensed", "capped"],
          kind: "choice",
          prompt:
            "The reg raised, then checked behind on [Ts 9s 7d] and again on the [2h]. What have you got across from you?",
          options: [
            {
              id: "weak-middle",
              label: "No top, and a weak sort of middle: ace-high, small pairs",
              verdict: "best",
              why: "Anything better would have wanted a bet in on that board, twice.",
            },
            {
              id: "ends",
              label: "Either a monster or nothing",
              verdict: "wrong",
              why: "A monster gave away two free cards on ten-nine-seven? Not twice.",
            },
            {
              id: "top-down",
              label: "Everything he raised with, best to worst",
              verdict: "wrong",
              why: "It was, before the flop. The good end has had two chances to bet and hasn't.",
            },
          ],
          explain: "All middle, and not a proud one.",
        },
        {
          id: "take-it",
          think: "choose",
          concepts: ["bluff", "stab"],
          kind: "act",
          prompt: "River [3c]. $17 in the middle and you have six-high.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "wrong",
              why: "Six-high wins nothing if you turn it over.",
            },
            {
              id: "small",
              act: "bet",
              size: 0.3,
              verdict: "fine",
              why: "Works a lot too. For $5, though, ace-high gets curious.",
            },
            {
              id: "twelve",
              act: "bet",
              size: 0.72,
              verdict: "best",
              why: "It needs to work about four times in ten. This list lets go far more than that.",
            },
          ],
          explain:
            "It's $17, so nobody will write a song about it. But this comes up several times a night, and most people check it down.",
        },
      ],
    },
    {
      id: "one-end-walked-off",
      table: { spot: walkedOff },
      tags: tags(3, "river", "out", ["reg"], { depth: "normal" }),
      questions: [
        {
          id: "flop",
          think: "read",
          at: { street: "flop", acts: 2 },
          concepts: ["range", "merged"],
          kind: "choice",
          prompt:
            "He raises the cutoff and bets $10 on [Qs 9h 4h]. He bets most flops. You have [Qd Js]. What's behind the $10?",
          options: [
            {
              id: "all",
              label: "Most of what he raised, good and bad",
              verdict: "best",
              why: "He bets most flops, so this one hasn't taken much away.",
            },
            {
              id: "ends",
              label: "Something strong, or else a draw",
              verdict: "wrong",
              why: "For $10, his nines and his A-J bet too.",
            },
            {
              id: "queens",
              label: "A better queen than mine, mostly",
              verdict: "wrong",
              why: "A-Q and K-Q are 16 combos. He raised a couple of hundred.",
            },
          ],
          explain: "Easy call. You're near the top of what he's betting into.",
        },
        {
          id: "turn",
          think: "read",
          at: { street: "turn", acts: 2 },
          concepts: ["condensed", "capped"],
          kind: "choice",
          prompt: "Turn [2c]. You check and he checks behind. What mostly left?",
          options: [
            {
              id: "top",
              label: "His sets, his overpairs and his good queens",
              verdict: "best",
              why: "Two hearts out and you'd have paid. Those bet again.",
            },
            {
              id: "bottom",
              label: "His misses. They'd have given up",
              verdict: "wrong",
              why: "Checking *is* giving up, for now. They're still here.",
            },
            {
              id: "nothing",
              label: "Nothing. The deuce was a {brick}",
              verdict: "wrong",
              why: "The card did nothing. He did something.",
            },
          ],
          explain: "The top end has walked off. Remember that in about ten seconds.",
        },
        {
          id: "river",
          think: "choose",
          concepts: ["polar", "bluff-catcher"],
          kind: "act",
          prompt:
            "River [3s]. You check and now he bets $50 into $37. You've seen him do this twice tonight, and both were draws that missed.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "wrong",
              why: "You need 36%. Most of the monsters bet the turn, and you've seen what this reg does with his misses.",
            },
            {
              id: "call",
              act: "call",
              verdict: "best",
              why: "J-T, K-J, K-T and most of the hearts missed. That's over fifty hands, and he only needs to be firing six or seven of them.",
            },
            {
              id: "raise",
              act: "allin",
              verdict: "wrong",
              why: "The misses fold, and you only hear from the few that are real.",
            },
          ],
          explain:
            "A big bet means two ends, so count both. The good end mostly left on the turn, but the three put a little back: A-5 and 6-5 of hearts made straights, and 3-3 made a set. That's five hands, and say five better queens who checked the turn. Ten real hands means you need about six misses.\n\nHe has plenty to choose from and you've watched him choose them. If you'd only seen him bet turns, folding would be fine here. If he were a nit you'd fold without counting.",
        },
      ],
    },
    {
      id: "explain-the-eighty",
      table: { spot: kingTenBig },
      tags: tags(2, "river", "in", ["reg"]),
      questions: [
        {
          id: "say",
          think: "choose",
          concepts: ["polar", "bluff-catcher"],
          kind: "say",
          prompt:
            "Your friend had ace-ten here, raised the $80 and got shoved on. Explain what he should have been thinking about, without using the word “polar”.",
          model:
            "A bet that big isn't a ten. It's a straight or a set, or it's a draw that missed. Your ace-ten beats the misses and loses to the rest, same as a pair of sevens would. Raise and the misses fold, so you only play a bigger pot when you're beaten. All you had to decide was whether he misses often enough: he needs about two of those for every three real ones.",
          points: [
            "You said what's in the bet, and that the middle isn't",
            "You said why the ten and the ace don't matter",
            "You said what a raise does to each half",
            "You gave the number, or “how often does he miss?”",
          ],
          explain:
            "If your friend asks what he should do against $20, the answer changes completely, and you know why.",
        },
      ],
    },
  ],
};

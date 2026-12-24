import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";
import { IN, IN_100, kingQueen, OUT_100 } from "./spots";

const onFlop = { street: "flop", acts: 1 } as const;

const tens = vary(kingQueen, { id: "bet-or-check.tens-over-limper", cards: "Td Tc" });
const aceQueen = vary(kingQueen, { id: "bet-or-check.aq-over-limper", cards: "As Qs" });
const threes = vary(kingQueen, { id: "bet-or-check.threes-over-limper", cards: "3h 3d" });
const nitCalls = vary(kingQueen, {
  id: "bet-or-check.kq-nit-calls",
  villains: {
    BTN: { type: "nit", notes: "Two hours in. This is the fourth hand they've played." },
  },
});

const nines: Spot = {
  id: "bet-or-check.nines-low-flop",
  stack: 300,
  hero: "BTN",
  cards: "9d 9c",
  villains: { BB: { type: "rec" } },
  line: { pre: "BTN raise 10, BB call", flop: { cards: "8s 5h 2c", acts: "BB check" } },
};

const aceJack: Spot = {
  id: "bet-or-check.aj-jack-high",
  hero: "BTN",
  cards: "Ad Jd",
  villains: { BB: { type: "rec" } },
  line: { pre: "BTN raise 10, BB call", flop: { cards: "Jc 8h 4s", acts: "BB check" } },
};

const kingQueenDry: Spot = {
  id: "bet-or-check.kq-queen-high",
  stack: 300,
  hero: "BTN",
  cards: "Kc Qd",
  villains: { BB: { type: "rec" } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Qh 7d 3s", acts: "BB check, BTN bet 14, BB call" },
    turn: { card: "2c", acts: "BB check" },
  },
};

const eightsNit: Spot = {
  id: "bet-or-check.eights-nit",
  hero: "BTN",
  cards: "8h 8d",
  villains: {
    BB: { type: "nit", notes: "Folded a pair face up earlier and said “not worth it”." },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Kd Jc 5h", acts: "BB check, BTN bet 7, BB call" },
    turn: { card: "2s", acts: "BB check" },
  },
};

const aceQueenWhole: Spot = {
  id: "bet-or-check.aq-three-streets",
  hero: "CO",
  cards: "As Qs",
  villains: { BTN: { type: "rec" } },
  line: {
    pre: "CO raise 10, BTN call",
    flop: { cards: "Qh 9d 4c", acts: "CO bet 15, BTN call" },
    turn: { card: "9s", acts: "CO bet 30, BTN call" },
    river: { card: "2h", acts: "" },
  },
};

const secondPair: Spot = {
  id: "bet-or-check.qj-river-station",
  hero: "BTN",
  cards: "Qs Jd",
  villains: {
    BB: { type: "station", notes: "Called two bets with bottom pair twenty minutes ago." },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Kc Jh 6d", acts: "BB check, BTN bet 10, BB call" },
    turn: { card: "4s", acts: "BB check, BTN check" },
    river: { card: "2c", acts: "BB check" },
  },
};
const secondPairNit = vary(secondPair, {
  id: "bet-or-check.qj-river-nit",
  villains: { BB: { type: "nit" } },
});

const missedSpades: Spot = {
  id: "bet-or-check.missed-spades-reg",
  stack: 300,
  hero: "BTN",
  cards: "8s 7s",
  villains: {
    BB: { type: "reg", notes: "Showed the table a folded top pair last week. Proud of it, too." },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Ks Ts 4d", acts: "BB check, BTN bet 10, BB call" },
    turn: { card: "Ad", acts: "BB check" },
  },
};

export const WHO_PAYS: Lesson = {
  id: "bet-or-check.who-pays",
  title: "Finish the sentence",
  asks: "I'm betting so that ___ does ___. What goes in the gaps?",
  summary: "Name the hand that calls or the hand that folds. If you can't, check.",
  teaches: ["value-target"],
  steps: [
    {
      id: "chips-in-hand",
      title: "The second bet",
      table: { spot: kingQueen },
      blocks: [
        {
          kind: "text",
          text: "Somebody limped, you made it $40 with king-queen, and you flopped top pair. You bet $75, the button called, the big blind left. The turn is the [4c] and your hand is already moving toward another $140.\n\nHold it there for a second. The first bet had a job: worse kings and jacks could pay it. The second one needs a job of its own, and plenty of people never ask. They bet the flop, so they bet the turn.",
        },
        {
          kind: "question",
          question: {
            id: "finish-it",
            think: "goal",
            concepts: ["value-target", "value-bet"],
            kind: "choice",
            prompt:
              "“I'm betting $140 so that ___.” Which ending would you want to hear yourself say?",
            options: [
              {
                id: "kt-qj",
                label: "king-ten and queen-jack put $140 in",
                verdict: "best",
                why: "Two hands that called the flop, both worse than yours, both likely to call again. That's a reason.",
              },
              {
                id: "top-pair",
                label: "my top pair gets paid what it's worth",
                verdict: "wrong",
                why: "By whom? Your hand can't pay you. This sentence is about what's in front of you, and the money is in front of them.",
              },
              {
                id: "know",
                label: "I find out where I stand",
                verdict: "wrong",
                why: "They call with a jack, a king, a straight draw and a set. You'd pay $140 and still not know.",
              },
              {
                id: "over",
                label: "they fold and I win the $277",
                verdict: "wrong",
                why: "A fine result with seven-high. With top pair you've just asked the person who owes you money to leave.",
              },
            ],
            explain:
              "The good ending has **somebody else's hand** in it and says what that hand does. The others sound like reasons, but none of them would change if you were holding different cards against different people.\n\nOne name gets you started. It doesn't finish the job: there have to be enough hands like it to pay for the better ones that call or raise. We'll count them in a minute.",
          },
        },
      ],
    },
    {
      id: "two-endings",
      title: "Two endings make money",
      table: { spot: kingQueen },
      blocks: [
        {
          kind: "text",
          text: "A bet that gets called wins when the caller has less than you. A bet that gets a fold wins when the folder had something: a better hand, or a worse one with live cards.\n\nSo there are only so many ways to fill the gaps.",
        },
        {
          kind: "compare",
          head: ["So that…", "It's called", "You want"],
          rows: [
            ["a **worse** hand **calls**", "A {value-bet}", "Company"],
            ["a **better** hand **folds**", "A {bluff}", "Silence"],
            [
              "a hand with **live cards** folds",
              "{equity-denial|Taking its cards away}",
              "Silence",
            ],
            ["worse folds, better calls", "A gift", "Your chips back"],
          ],
        },
        {
          kind: "text",
          text: "That last one is the reason for the whole exercise. It never feels like a gift. It feels like “protecting my hand”, or like $140 because $140 is what comes after $75. Now and then a smaller bet fixes it, by bringing some worse hands back in, so have a look. If the same hands are on both ends at every price, check.",
        },
      ],
    },
    {
      id: "still-here",
      title: "The blank comes from their hands",
      table: { spot: kingQueen },
      blocks: [
        {
          kind: "text",
          text: "You can only put a name in the sentence if that hand is still sitting there. So before you bet $140, work out who called the $75. The button is a {rec}: calls raises with plenty, re-raises aces, kings and ace-king, and raises two pair or a set on the flop more often than not.",
        },
        {
          kind: "question",
          question: {
            id: "sort-button",
            think: "read",
            concepts: ["range", "value-target"],
            kind: "sort",
            prompt:
              "Which of these did that call leave you, and where do they stand against king-queen?",
            buckets: [
              { id: "pays", label: "Here, and worse" },
              { id: "beats", label: "Here, and better" },
              { id: "gone", label: "Not here" },
            ],
            items: [
              { id: "kings", label: "K-T and K-9", hands: "KT, K9", in: "pays" },
              { id: "jacks", label: "A-J, Q-J and J-T", hands: "AJ, QJ, JT", in: "pays" },
              {
                id: "qt",
                label: "Q-T, waiting on a straight",
                hands: "QT",
                in: "pays",
                why: "Behind today, and not going anywhere for one more bet.",
              },
              {
                id: "threes",
                label: "3-3",
                hands: "33",
                in: "beats",
                why: "Some of these raised the flop. The ones that didn't are smiling.",
              },
              {
                id: "kj",
                label: "K-J",
                hands: "KJ",
                in: ["beats", "gone"],
                why: "Most people raise it on the flop. If they only called, it beats you.",
              },
              {
                id: "aces",
                label: "A-A and K-K",
                hands: "AA, KK",
                in: "gone",
                why: "They'd have re-raised your $40. Betting “so aces call” names a hand that left before the flop.",
              },
              {
                id: "junk",
                label: "9-8 and 7-6",
                hands: "98, 76",
                in: "gone",
                why: "No pair, no draw, $75 to go. They folded.",
              },
            ],
            explain:
              "61 {combo|combos} are worse and still here. At most 9 are better. That's a long list of names, so the sentence practically writes itself: **so that jacks and worse kings call.**\n\nThe count matters as much as the names. If it were ten worse and nine better, and a few of the better ones raised you off your hand, the same sentence would be true and the bet would lose money.",
          },
        },
      ],
    },
    {
      id: "say-it-again",
      title: "New street, new sentence",
      table: { spot: kingQueen },
      blocks: [
        {
          kind: "thinking",
          lines: [
            {
              think: "read",
              text: "King-ten, king-nine, any jack with a decent kicker, queen-ten.",
            },
            { think: "goal", text: "Another bet out of all of those." },
            {
              think: "predict",
              text: "The four helped nobody who calls $75. Whoever liked their jack a minute ago still likes it.",
            },
            { think: "choose", text: "Same sentence, bigger pot." },
          ],
        },
        {
          kind: "question",
          question: {
            id: "turn-move",
            think: "choose",
            concepts: ["value-target"],
            kind: "act",
            prompt: "$277 in the middle and you're first. What do you do?",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "wrong",
                why: "A rec with a jack checks behind, happy to see the river for nothing. You had their names written down and you didn't send the bill.",
              },
              {
                id: "half",
                act: "bet",
                size: 0.5,
                verdict: "best",
                why: "Jacks, worse kings and queen-ten can all still say yes to this.",
              },
              {
                id: "shove",
                act: "allin",
                verdict: "wrong",
                why: "$885 into $277. The jacks and king-nine leave, and the hands that stay are the short list on the other side.",
              },
            ],
            explain:
              "You can finish the sentence with a dozen kinds of hand, so bet. How much is a longer conversation, and the next module is about nothing else. For now, pick a number the names in your sentence would pay.",
          },
        },
      ],
    },
    {
      id: "bad-names",
      title: "Three ways to fill it in wrong",
      table: { spot: kingQueen },
      blocks: [
        {
          kind: "text",
          text: "**Your own hand goes in the gap.** “I've got two pair, so I bet.” Good for you. Who calls?\n\n**A hand they can't have goes in.** It's easy to bet for the hand you'd love them to hold. If they'd have raised it already, or folded it, it's not there to pay you.\n\n**Nothing goes in**, and you bet two-thirds of the pot because the silence was getting awkward.",
        },
        {
          kind: "question",
          question: {
            id: "not-allowed",
            think: "read",
            concepts: ["value-target", "range"],
            kind: "pick",
            prompt:
              "Still the button's flop call, still the [4c] turn. Which of these can't be the reason you bet?",
            options: [
              {
                id: "aces",
                label: "“So that pocket aces call”",
                right: true,
                why: "Aces re-raise before the flop. They'd also be beating you, which makes them an odd guest of honor.",
              },
              {
                id: "eights",
                label: "“So that nine-eight folds”",
                right: true,
                why: "It folded a street ago. You can't charge someone for leaving twice.",
              },
              {
                id: "myself",
                label: "“So that my king-queen isn't outdrawn”",
                right: true,
                why: "Name the hand that would outdraw you and folds. Queen-ten has the outs, and queen-ten is calling.",
              },
              { id: "aj", label: "“So that ace-jack calls”", right: false },
              { id: "k9", label: "“So that king-nine calls”", right: false },
            ],
            explain:
              "Two of the bad ones name hands that aren't in the room. The third is worry with a chip in its hand: the cards that scare you belong to queen-ten, and a bet doesn't get rid of it. Which is fine, because queen-ten paying to be behind is good news.",
          },
        },
      ],
    },
    {
      id: "the-gift",
      title: "When the gap stays empty",
      table: { spot: tens, at: onFlop },
      blocks: [
        {
          kind: "text",
          text: "Same limper, same callers, same flop. You've got [Td Tc] this time.",
        },
        {
          kind: "question",
          question: {
            id: "tens-flop",
            think: "choose",
            concepts: ["value-target", "showdown-value"],
            kind: "act",
            prompt: "The big blind checks. The button is still behind you.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "best",
                why: "You sometimes win this at showdown and there's nobody to collect from. Keep the $75.",
              },
              {
                id: "third",
                act: "bet",
                size: 0.33,
                verdict: "wrong",
                why: "Smaller, and the sentence is still empty. Kings and jacks call $40 too. Nines sometimes do, but nines are a short list next to them.",
              },
              {
                id: "big",
                act: "bet",
                size: 0.6,
                verdict: "wrong",
                why: "Finish it: so that who calls? Kings and jacks. So that who folds? Eights. You've paid $75 to keep the hands that beat you.",
              },
            ],
            explain:
              "Kings beat tens, jacks beat tens, and they call. With two people to get through, most of what tens beat goes away. That's the gift: it sorts their hands beautifully, and leaves you with the wrong pile.\n\nAlone against someone who calls with eights and sixes all day, there'd be a name for the gap, and you could bet.",
          },
        },
        {
          kind: "callout",
          tone: "key",
          title: "An empty gap is an answer",
          text: "“I can't finish it” doesn't mean think harder. Try it once at a smaller price. If it's still empty, check. You'll hear yourself say it more than either of the other two.",
        },
      ],
    },
    {
      id: "live-cards",
      title: "The ending people hide behind",
      table: { spot: nines },
      blocks: [
        {
          kind: "text",
          text: "“Protection” is allowed in the sentence. It just has to bring names, like everybody else.\n\nHere's a flop where it can. You have nines, and queen-jack has six cards that beat you: any queen, any jack. If $14 makes it fold, you've taken something real. King-ten, the same.",
        },
        {
          kind: "question",
          question: {
            id: "nines-for",
            think: "goal",
            concepts: ["equity-denial", "value-bet"],
            kind: "choice",
            prompt: "You bet $14 into $21. What's that bet doing for you against a rec?",
            options: [
              {
                id: "both",
                label: "Eights and sevens call; queen-jack folds. Two reasons",
                verdict: "best",
                why: "Worse pairs pay and hands with live cards go away. Few hands get both.",
              },
              {
                id: "fold-only",
                label: "It clears out hands that could catch up, nothing more",
                verdict: "fine",
                why: "It does that. But eight-seven, seven-six and pocket sixes are calling too, and that's most of the profit.",
              },
              {
                id: "sets",
                label: "It shows you whether they've got a set",
                verdict: "wrong",
                why: "They have a set about one time in fifty here. You'd bet the same if that weren't on your mind at all.",
              },
            ],
            explain:
              "The test for protection is the same as for everything else: who, exactly, folds to this size? Queen-jack to $14, yes. A flush draw to $14, no. If the only hands you can name were going to call anyway, call it what it is, a value bet or a worry.",
          },
        },
      ],
    },
    {
      id: "what-if",
      title: "Change one thing",
      blocks: [
        {
          kind: "what-if",
          whatIf: {
            id: "kq-turn",
            title: "King-queen, the four on the turn",
            start: {
              table: { spot: kingQueen },
              question: {
                id: "start",
                think: "goal",
                concepts: ["value-target"],
                kind: "choice",
                prompt: "The rec called your $75. Finish it: “I bet the turn so that…”",
                options: [
                  {
                    id: "jacks",
                    label: "jacks and worse kings call",
                    verdict: "best",
                    why: "61 combos of them.",
                  },
                  {
                    id: "kj-folds",
                    label: "king-jack folds",
                    verdict: "wrong",
                    why: "Nobody has ever folded king-jack here.",
                  },
                  {
                    id: "nobody",
                    label: "I can't finish it, so I check",
                    verdict: "wrong",
                    why: "Ace-jack, queen-jack, jack-ten, king-ten, queen-ten. You can.",
                  },
                ],
                explain: "Plenty of names, all behind you, all willing.",
              },
            },
            twists: [
              {
                id: "ace-queen",
                changes: "cards",
                from: "start",
                say: "You have [As Qs] instead. You bet the flop with the same confidence and got the same call.",
                table: { spot: aceQueen },
                question: {
                  id: "ace-queen",
                  think: "choose",
                  concepts: ["value-target", "bluff"],
                  kind: "act",
                  prompt: "Same turn, same $277. It's on you.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "best",
                      why: "Four tens make you a straight and an ace might be good. See if they come for free.",
                    },
                    {
                      id: "half",
                      act: "bet",
                      size: 0.5,
                      verdict: "wrong",
                      why: "Which better hand folds? Jacks called $75 with company in the pot and they'll call again now they've got you alone.",
                    },
                    {
                      id: "shove",
                      act: "allin",
                      verdict: "wrong",
                      why: "It gets most jacks out. It also bets $885 that a rec can fold a king, to win $277.",
                    },
                  ],
                  explain:
                    "Of everything in the call pile, only queen-ten is worse than ace-high. So “worse calls” is one hand, and “better folds” needs a rec to let go of a pair they just called with. Neither ending holds up.",
                },
                shift:
                  "Nothing happened on the button's side. The names that were paying king-queen are the names beating ace-queen, so the sentence fell apart.",
              },
              {
                id: "threes",
                changes: "cards",
                from: "start",
                say: "Now you've got [3h 3d]. A set.",
                table: { spot: threes },
                question: {
                  id: "threes",
                  think: "goal",
                  concepts: ["value-target"],
                  kind: "choice",
                  prompt:
                    "Who are you betting for with a set that you weren't betting for with king-queen?",
                  options: [
                    {
                      id: "k-j",
                      label: "King-jack joins the list; the rest are the same people",
                      verdict: "best",
                      why: "Jacks, kings, queen-ten, and now two pair as well. Bet.",
                    },
                    {
                      id: "big-only",
                      label: "Only big hands. A set should be trying to trap a king",
                      verdict: "wrong",
                      why: "Two in five of the hands that pay are jacks, and they pay you just as gladly.",
                    },
                    {
                      id: "nobody",
                      label: "Nobody. It's too strong to bet, so I slow down",
                      verdict: "wrong",
                      why: "They called with those hands because they like them. Nothing about your cards changed that.",
                    },
                  ],
                  explain:
                    "A set feels like a different planet from top pair. The people paying are nearly the same people, and they decide the same way, so you bet again.",
                },
                shift:
                  "Your hand got enormously better and the play didn't move. The sentence never asked how good you were.",
              },
              {
                id: "nit",
                changes: "player",
                from: "start",
                say: "Back to king-queen. The caller is a {nit}: big pairs, big cards, and folds a pair without a second look.",
                table: { spot: nitCalls },
                question: {
                  id: "nit",
                  think: "choose",
                  concepts: ["value-target", "nit"],
                  kind: "act",
                  prompt: "They called $75. Now what?",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "best",
                      why: "Ace-jack pays once and it has. What calls twice is a set, two pair or a king like yours.",
                    },
                    {
                      id: "small",
                      act: "bet",
                      size: 0.25,
                      verdict: "fine",
                      why: "Cheap enough that a stubborn jack might look again. You're mostly asking, though, and the raise you hear back is real.",
                    },
                    {
                      id: "half",
                      act: "bet",
                      size: 0.5,
                      verdict: "wrong",
                      why: "Ace-jack folds, and it was more than half of the hands you beat.",
                    },
                  ],
                  explain:
                    "The nit's worse hands are ace-jack and two combos of king-ten. After $140 it's king-ten and people who've got you.",
                },
                shift:
                  "Your cards and the board didn't move. The jacks did: they were most of your sentence, and this person folds them to a second bet.",
              },
            ],
            lesson:
              "The hand you hold decides which of their hands are worse. The person decides which of those pay. The sentence needs both, and it needs them again every street.",
          },
        },
      ],
    },
  ],
  takeaways: [
    "Before the chips move: “so that ___ calls” or “so that ___ folds”.",
    "The name comes from the hands this line left them, and there have to be enough of it: more worse calls than better ones, raises included.",
    "Worse folds and better calls? That's a gift. If a smaller bet doesn't bring worse hands back, check.",
    "Can't finish it? Check. That's the answer, not a failure.",
  ],
  drills: [
    {
      id: "aj-finish",
      table: { spot: aceJack },
      tags: { ...IN_100, level: 1, street: "flop", players: ["rec"] },
      questions: [
        {
          id: "sentence",
          think: "goal",
          concepts: ["value-target", "value-bet"],
          kind: "choice",
          prompt: "$21 in the middle. You're betting $15. So that…",
          options: [
            {
              id: "worse",
              label: "jack-nine and eight-seven call",
              verdict: "best",
              why: "Both worse, both things a rec has, both calling $15.",
            },
            {
              id: "jj",
              label: "pocket kings pay me off",
              verdict: "wrong",
              why: "Kings re-raise before the flop, and you're losing to them.",
            },
            {
              id: "aj",
              label: "ace-jack wins what it should",
              verdict: "wrong",
              why: "That's your hand. It isn't calling.",
            },
            {
              id: "t9",
              label: "ten-nine folds its straight draw",
              verdict: "wrong",
              why: "Ten-nine has eight ways to make a straight and a rec holding it. It's staying.",
            },
          ],
          explain:
            "Jacks with a worse kicker, eights, nines and tens in the pocket, ten-nine: a crowd of worse hands that call. Name two and you're done.",
        },
      ],
    },
    {
      id: "kq-who-cant",
      table: { spot: kingQueenDry },
      tags: { ...IN, level: 1, street: "turn", players: ["rec"] },
      questions: [
        {
          id: "cant",
          think: "read",
          concepts: ["range", "value-target"],
          kind: "pick",
          prompt:
            "They called before the flop and called $14 on it. Which of these shouldn't be in your turn sentence?",
          options: [
            {
              id: "aa",
              label: "Pocket aces",
              right: true,
              why: "They'd have re-raised, and they're ahead of you anyway.",
            },
            { id: "qj", label: "Queen-jack", right: false },
            {
              id: "jt",
              label: "Jack-ten",
              right: true,
              why: "It missed that flop completely. It's been in the muck for a minute.",
            },
            { id: "a7", label: "Ace-seven", right: false },
            { id: "tens", label: "Pocket tens", right: false },
          ],
          explain:
            "Queen-jack, ace-seven and tens all called $14 and all beat nothing you have. Aces and jack-ten left the hand earlier, for opposite reasons.",
        },
        {
          id: "turn",
          think: "choose",
          concepts: ["value-target"],
          kind: "act",
          prompt: "So, with queens, sevens and pocket pairs still around: your move.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "wrong",
              why: "You had three names. A deuce didn't erase any of them.",
            },
            {
              id: "bet",
              act: "bet",
              size: 0.65,
              verdict: "best",
              why: "So that queen-jack, ace-seven and tens call.",
            },
          ],
          explain:
            "A quiet card and a list of people who like their pair. Bet until the list runs out.",
        },
      ],
    },
    {
      id: "value-bluff-gift",
      tags: { level: 1 },
      questions: [
        {
          id: "sort-bets",
          think: "goal",
          concepts: ["value-bet", "bluff", "showdown-value"],
          kind: "sort",
          prompt: "Five bets you'll see tonight. What is each one?",
          buckets: [
            { id: "value", label: "Value" },
            { id: "bluff", label: "Bluff" },
            { id: "gift", label: "Gift" },
          ],
          items: [
            {
              id: "station",
              label: "Second pair on a quiet river, into someone who calls with third pair",
              in: "value",
              why: "Worse calls. It doesn't have to be top pair.",
            },
            {
              id: "nit",
              label: "The same second pair, same river, into someone who only calls with top pair",
              in: "gift",
              why: "Every call beats you and every fold didn't.",
            },
            {
              id: "missed",
              label: "A missed draw, into someone you've watched fold top pair",
              in: "bluff",
              why: "Better folds. You've seen it happen.",
            },
            {
              id: "ace-high",
              label: "Ace-high on the river, into someone who never folds a pair",
              in: "gift",
              why: "Pairs call, king-high folds. You win exactly what a check wins, on the good days.",
            },
            {
              id: "set",
              label: "A set, into someone who called twice on a wet board",
              in: "value",
              why: "Two calls' worth of names.",
            },
          ],
          explain:
            "Look at the first two. The cards are the same and the board is the same. One's a value bet and one's a present, and the difference is sitting in the other chair.",
        },
      ],
    },
    {
      id: "eights-again",
      table: { spot: eightsNit },
      tags: { ...IN_100, level: 2, street: "turn", players: ["nit"] },
      questions: [
        {
          id: "who",
          think: "read",
          concepts: ["range", "nit"],
          kind: "choice",
          prompt: "You made a small bet and the nit called. What's most of that call?",
          options: [
            {
              id: "pairs",
              label: "Kings and jacks",
              verdict: "best",
              why: "A nit needs a piece of this board to put chips in, and both pieces beat eights.",
            },
            {
              id: "small",
              label: "Pocket sixes and sevens",
              verdict: "wrong",
              why: "They fold those to one bet on king-jack-five. Some players wouldn't.",
            },
            {
              id: "draws",
              label: "Straight draws",
              verdict: "wrong",
              why: "A few: queen-ten, ace-queen. Fewer than the pairs, and they're not folding to you now either.",
            },
          ],
          explain: "When someone who hates calling calls, take the hint.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["showdown-value", "value-target"],
          kind: "act",
          prompt: "They check the [2s]. $35 in the middle.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "best",
              why: "Nothing worse calls. A jack might fold to a big bet, but then you're bluffing, and with a hand that can win for free.",
            },
            {
              id: "half",
              act: "bet",
              size: 0.5,
              verdict: "wrong",
              why: "So that a jack calls? It beats you.",
            },
            {
              id: "big",
              act: "bet",
              size: 1,
              verdict: "fine",
              why: "As a bluff it has a real target: this person folds jacks. The kings stay, though, and there are plenty.",
            },
          ],
          explain:
            "The value sentence is blank. The bluff one can be filled in with “jack-ten folds”, which is why the big bet isn't silly. The half-pot one is just a habit.",
        },
      ],
    },
    {
      id: "qj-two-people",
      tags: { level: 2, players: ["station"] },
      questions: [],
      whatIf: {
        id: "qj-river",
        title: "Second pair on a dead river",
        start: {
          table: { spot: secondPair },
          question: {
            id: "station",
            think: "choose",
            concepts: ["value-target", "station"],
            kind: "act",
            prompt: "The station checks a third time. $41 out there.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "wrong",
                why: "You'll win at showdown and wonder why it was only $41.",
              },
              {
                id: "bet",
                act: "bet",
                size: 0.6,
                verdict: "best",
                why: "So that a six, a worse jack and pocket eights call. From this person, they do.",
              },
            ],
            explain:
              "There's a sleepy king in there now and then. There are more sixes, jacks and pocket pairs, and this person calls with the lot.",
          },
        },
        twists: [
          {
            id: "nit",
            changes: "player",
            from: "start",
            say: "Same cards, same river. It's the nit who's checked three times.",
            table: { spot: secondPairNit },
            question: {
              id: "nit",
              think: "choose",
              concepts: ["value-target", "nit"],
              kind: "act",
              prompt: "$41 again. What now?",
              options: [
                {
                  id: "check",
                  act: "check",
                  verdict: "best",
                  why: "Show the jack and take the pot. Their worse hands were never going to pay for the view.",
                },
                {
                  id: "bet",
                  act: "bet",
                  size: 0.6,
                  verdict: "wrong",
                  why: "Tens and eights fold. A cautious king calls. You've filled in the wrong blank.",
                },
              ],
              explain:
                "Nits check top pair with a weak kicker more than you'd think, and those are the hands that call $25.",
            },
            shift:
              "You're probably still ahead. What went missing is anyone worse who'd pay to find out.",
          },
        ],
        lesson: "Being ahead gets you to showdown. Being paid takes a second person.",
      },
    },
    {
      id: "aq-whole-hand",
      tags: { ...OUT_100, level: 2, street: "flop", players: ["rec"] },
      questions: [],
      whatIf: {
        id: "aq-streets",
        title: "One hand, three sentences",
        start: {
          table: { spot: aceQueenWhole, at: { street: "flop", acts: 0 } },
          question: {
            id: "flop",
            think: "goal",
            concepts: ["value-target"],
            kind: "pick",
            prompt: "You're first on [Qh 9d 4c]. If you bet $15, who are you betting for?",
            options: [
              { id: "qt", label: "Queen-ten", right: true },
              { id: "t9", label: "Ten-nine", right: true },
              {
                id: "jt",
                label: "Jack-ten",
                right: true,
                why: "Eight cards from a straight and happy to pay for a look.",
              },
              {
                id: "99",
                label: "Pocket nines",
                right: false,
                why: "They'll call. They'll raise. You won't enjoy either.",
              },
              {
                id: "a7",
                label: "Ace-seven",
                right: false,
                why: "Worse, and mostly gone. Some recs peel once with ace-high; don't build a bet on it.",
              },
            ],
            explain: "Queens, nines and jack-ten: three groups, all behind you.",
          },
        },
        twists: [
          {
            id: "turn",
            changes: "action",
            next: true,
            from: "start",
            say: "You bet $15 and they call. The turn is the [9s].",
            table: { spot: aceQueenWhole, at: { street: "turn", acts: 0 } },
            question: {
              id: "turn",
              think: "read",
              concepts: ["value-target", "trips"],
              kind: "choice",
              prompt: "Who just left the list of people you're betting for?",
              options: [
                {
                  id: "nines",
                  label: "Ten-nine and the other nines",
                  verdict: "best",
                  why: "They were paying you a second ago. Now you'd be paying them.",
                },
                {
                  id: "queens",
                  label: "Queen-ten and queen-jack",
                  verdict: "wrong",
                  why: "Still worse than ace-queen, still in love with a queen.",
                },
                {
                  id: "jt",
                  label: "Jack-ten and king-jack",
                  verdict: "wrong",
                  why: "Still drawing. A little less sure of themselves.",
                },
              ],
              explain:
                "One name crossed off, two still good. Queens and draws outnumber nines, so there's still a bet here. If you'd been betting mostly for the nines, there wouldn't be.",
            },
            shift: "Your hand looks the same. One of your three customers changed sides.",
          },
          {
            id: "river",
            changes: "action",
            next: true,
            from: "last",
            say: "You bet $30, they call, and the river is the [2h]. Jack-ten missed.",
            table: { spot: aceQueenWhole },
            question: {
              id: "river",
              think: "choose",
              concepts: ["value-target"],
              kind: "act",
              prompt: "$113 in the middle, and you're first again.",
              options: [
                {
                  id: "check",
                  act: "check",
                  verdict: "fine",
                  why: "If a nine's bothering you, you can check and look at what they do. Most recs with queen-ten just check it back, though, and that was your money.",
                },
                {
                  id: "bet",
                  act: "bet",
                  size: 0.5,
                  verdict: "best",
                  why: "So that king-queen, queen-jack and queen-ten call. They've done it twice.",
                },
                {
                  id: "shove",
                  act: "allin",
                  verdict: "wrong",
                  why: "$145 asks queen-ten a question it may finally get right. Nines never needed asking.",
                },
              ],
              explain:
                "Queens still outnumber nines, and a deuce isn't what stops them. If they raise, a nine is what's talking, so fold and don't argue.",
            },
            shift:
              "The draws dropped off the list by missing. Queens are the only name left, and one good name is enough.",
          },
        ],
        lesson:
          "Three streets, three sentences: queens, nines and draws; then queens and draws; then queens.",
      },
    },
    {
      id: "spades-story",
      table: { spot: missedSpades },
      tags: { ...IN, level: 3, street: "turn", players: ["reg"] },
      questions: [
        {
          id: "who-folds",
          think: "predict",
          concepts: ["bluff", "fold-equity"],
          kind: "pick",
          prompt:
            "The turn is the [Ad] and the reg checks. If you bet big, which better hands let go?",
          options: [
            { id: "tens", label: "Ten-nine and jack-ten", right: true },
            { id: "eights", label: "Pocket nines", right: true },
            {
              id: "kq",
              label: "King-jack",
              right: true,
              why: "Not every time. This one folds top pairs and tells people about it.",
            },
            {
              id: "ak",
              label: "Ace-ten",
              right: false,
              why: "It just made two pair. It isn't listening.",
            },
            {
              id: "spades",
              label: "Queen-jack of spades",
              right: false,
              why: "It just made a straight. Your luck isn't that good.",
            },
          ],
          explain:
            "Three names, all better than eight-high, all unhappy about an ace. That's a full sentence with “folds” at the end of it.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["bluff", "semi-bluff"],
          kind: "act",
          prompt: "$41 in the middle. You have eight-high and nine spades to come.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "fine",
              why: "Free look at the flush. Fine, but you had names, and this person folds.",
            },
            {
              id: "small",
              act: "bet",
              size: 0.25,
              verdict: "wrong",
              why: "$10 doesn't fold a pair of tens. The sentence needs a number that makes it true.",
            },
            {
              id: "big",
              act: "bet",
              size: 0.8,
              verdict: "best",
              why: "So that tens, nines and weak kings fold. And if they don't, a spade might still come.",
            },
          ],
          explain:
            "Bluffs go in the same sentence as value bets, just with a different verb. It's $35 to win $41, so they need to fold a bit less than half the time, and the nine spades cover some of that. Against a station the same bet is a gift, because the names don't fold.",
        },
      ],
    },
    {
      id: "nines-protection",
      table: { spot: nines },
      tags: { ...IN, level: 2, street: "flop", players: ["rec"] },
      questions: [
        {
          id: "protect-who",
          think: "predict",
          concepts: ["equity-denial"],
          kind: "sort",
          prompt:
            "“I'm betting $14 to protect my nines.” From whom? Put each hand where that sentence puts it.",
          buckets: [
            { id: "folds", label: "Has outs and folds" },
            { id: "stays", label: "Has outs and calls" },
            { id: "none", label: "Barely has outs" },
          ],
          items: [
            { id: "qj", label: "Q-J", hands: "QJ", in: "folds" },
            { id: "kt", label: "K-T", hands: "KT", in: "folds" },
            {
              id: "76",
              label: "7-6",
              hands: "76",
              in: "stays",
              why: "Fours and nines make a straight. It isn't leaving for $14.",
            },
            {
              id: "a8",
              label: "A-8",
              hands: "A8",
              in: "stays",
              why: "Five outs and top pair. This is a customer.",
            },
            {
              id: "66",
              label: "6-6",
              hands: "66",
              in: "none",
              why: "Two sixes. Let them pay to look for one.",
            },
          ],
          explain:
            "Queen-jack and king-ten are the real protection, six outs each. The others are staying, and you're glad to have them: that part of the bet is plain value.",
        },
      ],
    },
    {
      id: "say-kq",
      table: { spot: kingQueenDry },
      tags: { ...IN, level: 2, street: "turn", players: ["rec"] },
      questions: [
        {
          id: "say-it",
          think: "goal",
          concepts: ["value-target"],
          kind: "say",
          prompt:
            "Say your turn sentence out loud. Then say the one card on the river that would make you stop and write a new one.",
          model:
            "I'm betting so that queen-jack, queen-ten, sevens and pocket tens call. If a seven comes I start again, because the sevens go from paying me to beating me. An ace is the other one: ace-seven gets there, and tens stop liking their hand.",
          points: [
            "You named at least two hands, and they were theirs",
            "Every hand you named called a flop bet without raising",
            "You said what each one does: calls, or folds",
            "The card you picked changes one of the names you used",
          ],
          explain:
            "If you can say who pays, you can say which card takes them away. That's most of planning a hand.",
        },
      ],
    },
  ],
};

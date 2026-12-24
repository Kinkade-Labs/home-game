import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";
import { BUTTON, CUTOFF } from "../preflop/ranges";

/** Your own $4, a raise, and nine-six. */
export const nineSix: Spot = {
  id: "our-game.96-own-straddle",
  hero: "UTG",
  cards: "9d 6c",
  villains: {
    BTN: { type: "rec", notes: "Raises the hands you'd expect, and a few you wouldn't." },
  },
  line: { pre: "UTG straddle, HJ fold, CO fold, BTN raise 14, SB fold, BB fold" },
};
const nineSixCheap = vary(nineSix, {
  id: "our-game.96-own-straddle-small",
  line: { pre: "UTG straddle, HJ fold, CO fold, BTN raise 8, SB fold, BB fold" },
});
const kingJack = vary(nineSix, { id: "our-game.kj-own-straddle", cards: "Kh Jd" });
const nineSixFree = vary(nineSix, {
  id: "our-game.96-own-straddle-limped",
  line: { pre: "UTG straddle, HJ fold, CO fold, BTN call, SB fold, BB call" },
});

/** It limps round to your straddle and you've got ace-queen. */
export const aceQueen: Spot = {
  id: "our-game.aq-own-straddle",
  hero: "UTG",
  cards: "Ah Qc",
  villains: {
    HJ: { type: "rec" },
    BTN: { type: "rec" },
    BB: { type: "station", notes: "“I'm already in for two.”" },
  },
  line: { pre: "UTG straddle, HJ call, CO fold, BTN call, SB fold, BB call" },
};
const aceQueenFlop = vary(aceQueen, {
  id: "our-game.aq-own-straddle-flop",
  line: {
    pre: "UTG straddle, HJ call, CO fold, BTN call, SB fold, BB call, UTG raise 30, HJ call, BTN fold, BB call",
    flop: { cards: "Qs 8h 4d", acts: "BB check" },
  },
});

/** Somebody else's $4. */
export const aceJack: Spot = {
  id: "our-game.aj-their-straddle",
  hero: "CO",
  cards: "Ah Jd",
  villains: {
    UTG: { type: "rec", notes: "Straddled before sitting down properly." },
    HJ: { type: "station" },
    BTN: { type: "rec" },
  },
  line: { pre: "UTG straddle, HJ call" },
};
const kingSeven: Spot = {
  id: "our-game.k7-steal-straddle",
  hero: "BTN",
  cards: "Kc 7d",
  villains: {
    UTG: { type: "nit", notes: "First straddle ever. The whole table was chanting." },
    SB: { type: "rec" },
    BB: { type: "rec" },
  },
  line: { pre: "UTG straddle, HJ fold, CO fold" },
};
const fives: Spot = {
  id: "our-game.54s-two-straddles",
  hero: "BTN",
  cards: "5h 4h",
  villains: { UTG: { type: "rec" }, HJ: { type: "whale" }, CO: { type: "rec" } },
  line: { pre: "UTG straddle, HJ straddle, CO raise 28" },
};
const jackNineHit: Spot = {
  id: "our-game.j9-own-straddle-flop",
  hero: "UTG",
  cards: "Js 9s",
  villains: { BTN: { type: "rec" } },
  line: {
    pre: "UTG straddle, HJ fold, CO fold, BTN raise 14, SB fold, BB fold, UTG call",
    flop: { cards: "Jd 8c 3h", acts: "UTG check, BTN bet 18" },
  },
};
const jackNineMiss = vary(jackNineHit, {
  id: "our-game.j9-own-straddle-miss",
  line: { flop: { cards: "Kd 8c 3h", acts: "UTG check, BTN bet 18" } },
});

export const straddles: Lesson = {
  id: "our-game.straddles",
  title: "Four dollars, no cards yet",
  asks: "Should I straddle, and what do I do when somebody else does?",
  summary: "What $4 in the dark buys, what it costs, and how to play the pot it makes.",
  teaches: ["blinds", "straddle"],
  steps: [
    {
      id: "my-four-dollars",
      title: "My four dollars",
      table: { spot: nineSix },
      blocks: [
        {
          kind: "text",
          text: "You felt good about this one, so you put out a $4 {straddle}. Then you looked, and it was [9d 6c].\n\nTwo folds. The button makes it $14. The blinds get out of the way, and everybody turns to see what you'll do about your four dollars.",
        },
        {
          kind: "question",
          question: {
            id: "nine-six",
            think: "choose",
            concepts: ["straddle", "pot-odds", "realize-equity"],
            kind: "act",
            prompt: "$10 more, with $21 in the middle.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "best",
                why: "You need 32%, and 32% is exactly what nine-six has if you see all five cards. You won't. You're first to act.",
              },
              {
                id: "call",
                act: "call",
                verdict: "wrong",
                why: "“I'm already in for four.” So is the pot. It's thanked you and moved on.",
              },
              {
                id: "raise",
                act: "raise",
                to: 48,
                verdict: "wrong",
                why: "They fold about half the time, and the rest of the time you're playing a $100 pot with nine-high.",
              },
            ],
            explain:
              "The $4 isn't yours any more. It counts towards the price (that's why it's 32% and not 40%) and then it's done all it can for you. Ask it like this: would I call $10 with this hand, first to act, if the four dollars had been somebody else's?",
          },
        },
      ],
    },
    {
      id: "what-it-buys",
      title: "What did you buy?",
      blocks: [
        {
          kind: "text",
          text: "Not cards. You bought the last word, once. In our app, when the host has them on, the straddle goes out from the seat left of the big blind, and that seat now acts *last* before the flop. The next person can double it, and the next: $4, $8, $16.\n\nYou know what that does to the stacks. $200 is 100 blinds, then 50, then 25. Here's what it does to the seats.",
        },
        {
          kind: "question",
          question: {
            id: "who-is-last",
            think: "read",
            concepts: ["position", "straddle"],
            kind: "choice",
            prompt:
              "You straddle under the gun, six-handed. The hijack, the button and the big blind all call. When do you act on the flop?",
            options: [
              {
                id: "last",
                label: "Last, like before the flop",
                verdict: "wrong",
                why: "That's what it feels like you paid for. It ran out when the flop came.",
              },
              {
                id: "second",
                label: "Second, after the big blind and before the other two",
                verdict: "best",
                why: "After the flop it goes from the left of the button, as ever. The hijack and the button both act behind you.",
              },
              {
                id: "first",
                label: "First, because you put money in first",
                verdict: "wrong",
                why: "Close. The big blind's still here, so they've got that honor.",
              },
            ],
            explain:
              "One round of the best seat, then three rounds of one of the worst. That's the deal. A straddle on the *button* really is worth having: last before the flop and last after it. You can't choose that in our app, because it goes round from the big blind's left. But when there are few enough of you it gets there. Three-handed, the first $4 is the button's. Four-handed the button can make it $8, and five-handed, $16.",
          },
        },
      ],
    },
    {
      id: "comes-round",
      title: "The bit that's worth it",
      table: { spot: aceQueen },
      blocks: [
        {
          kind: "text",
          text: "Same seat, better cards. Three people have called your $4 and it's back to you with [Ah Qc]. All of them could have raised and none of them did, and now they've got $4 each in the pot and feel they've paid to get in.",
        },
        {
          kind: "question",
          question: {
            id: "ace-queen",
            think: "choose",
            concepts: ["straddle", "isolation", "value-bet"],
            kind: "act",
            prompt: "$17 in the middle. You can check.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "wrong",
                why: "You've got the best hand and the last word. This was the whole point of the $4.",
              },
              {
                id: "small",
                act: "raise",
                to: 12,
                verdict: "wrong",
                why: "$8 more to win $25. All three come, at a price that suits them.",
              },
              {
                id: "thirty",
                act: "raise",
                to: 30,
                verdict: "best",
                why: "Four straddles, and about one more for each of them. You'll still get callers, and they'll have paid properly.",
              },
              {
                id: "shove",
                act: "allin",
                verdict: "wrong",
                why: "$196 to win $17. You'd be thrilled to be called by the hands that won't.",
              },
            ],
            explain:
              "One on one, ace-queen has about 62% against the hands these people limp with. Even if all three call it wins a third of the time where a fair share is a quarter. When it's [9d 6c], knock the table and see the flop. Free look with junk, big raise with the goods: that's what the last word is good for.",
          },
        },
      ],
    },
    {
      id: "theirs",
      title: "Somebody else's four dollars",
      table: { spot: aceJack },
      blocks: [
        {
          kind: "text",
          text: "Now you're in the cutoff with [Ah Jd]. A rec straddled, a station called. The straddler has two random cards and thinks of them as an investment.",
        },
        {
          kind: "question",
          question: {
            id: "ace-jack",
            think: "choose",
            concepts: ["straddle", "isolation", "effective-stack"],
            kind: "act",
            prompt: "$11 in the middle, $4 to you.",
            options: [
              {
                id: "call",
                act: "call",
                verdict: "wrong",
                why: "Six people, $4 each, and nobody's paid for a bad hand yet.",
              },
              {
                id: "ten",
                act: "raise",
                to: 10,
                verdict: "wrong",
                why: "Your usual raise, for a game that's stopped being usual. It's two and a half blinds now.",
              },
              {
                id: "twenty-two",
                act: "raise",
                to: 22,
                verdict: "best",
                why: "Four straddles and a bit for the caller. You're 63% against two random cards.",
              },
              {
                id: "sixty",
                act: "raise",
                to: 60,
                verdict: "wrong",
                why: "It only gets called by the hands you didn't want to meet.",
              },
            ],
            explain:
              "Count in fours, and raise the hands that make one good pair, because at 50 blinds one good pair is often enough to finish the hand with.",
          },
        },
        {
          kind: "question",
          question: {
            id: "up-or-down",
            think: "goal",
            concepts: ["straddle", "effective-stack", "implied-odds"],
            kind: "sort",
            prompt:
              "The straddle's on and everyone started with $200. Compared with an ordinary $1/$2 hand, which way does each one go?",
            buckets: [
              { id: "up", label: "Worth more" },
              { id: "down", label: "Worth less" },
            ],
            items: [
              { id: "aj", label: "A-J offsuit", in: "up" },
              { id: "tt", label: "T-T", in: "up" },
              { id: "kq", label: "K-Q", in: "up" },
              {
                id: "threes",
                label: "3-3",
                in: "down",
                why: "You hit one flop in eight. At $18 a go, there isn't enough behind to pay for the other seven.",
              },
              { id: "sixfive", label: "6-5 suited", in: "down" },
              {
                id: "k3s",
                label: "K-3 suited",
                in: "down",
                why: "A small pair of kings and a flush twice a year.",
              },
            ],
            explain:
              "Half the depth, so the hands that miss a lot and win big when they hit lose half of the big. The ones that just make a decent pair gain.",
          },
        },
      ],
    },
    {
      id: "one-more-behind",
      title: "There's an extra person back there",
      blocks: [
        {
          kind: "text",
          text: "Here's the one nearly everyone misses. On the button with no straddle, two people can still wake up. With a straddle out, it's **three**, and the third one has $4 invested and gets the last word.\n\nSo your button isn't a button. It plays like the cutoff.",
        },
        {
          kind: "range",
          title: "Your button, before and after a straddle",
          layers: [
            { label: "Only without a straddle", range: BUTTON, tone: "gone" },
            { label: "Still a raise with one out", range: CUTOFF, tone: "value" },
          ],
          note: "38% of hands down to 28%. Trim the small suited cards a little further when everyone's at $200.",
        },
        {
          kind: "math",
          title: "Stealing it with a $14 raise",
          lines: [
            { say: "Blinds and straddle", sum: "1 + 2 + 4", is: 7, unit: "$" },
            { say: "Folds you need", sum: "14 / (14 + 7)", is: 67, unit: "%" },
            {
              say: "Say a rec in the small blind folds 70%, and the big blind and the straddler half the time each",
              sum: "0.7 * 0.5 * 0.5",
              is: 17.5,
              unit: "%",
            },
          ],
        },
        {
          kind: "text",
          text: "There's more in the middle, so it looks more worth stealing. But you've got to get through three people, and most straddlers don't enjoy folding. Steal less, and get paid more.",
        },
      ],
    },
    {
      id: "should-i",
      title: "So should I put one out?",
      blocks: [
        {
          kind: "text",
          text: "By itself, it's a bad bet. Money in blind, first or second to act for three streets, and folded about as often as any other junk you'd be dealt. What you're hoping for is what it does to everyone else.",
        },
        {
          kind: "compare",
          head: ["The table", "What your $4 changes", "Over a night"],
          rows: [
            ["Five people as good as you", "Bigger pots, nobody plays them worse", "It costs you"],
            ["Soft and loose", "Bigger pots, and bigger mistakes in them", "It can pay for itself"],
          ],
          note: "For somebody who plays well. If you're not sure which of these tables you're at, it's the first one.",
        },
        {
          kind: "question",
          question: {
            id: "why-both",
            think: "goal",
            concepts: ["straddle", "ev", "exploit"],
            kind: "choice",
            prompt:
              "It's the same $4 and the same bad seat. Why would it cost money in one game and make it in the other?",
            options: [
              {
                id: "random",
                label: "Your cards turn out better on average in the soft game",
                verdict: "wrong",
                why: "They're random in both. That's rather the point of a straddle.",
              },
              {
                id: "stakes",
                label: "It doubles the game, and that only helps the one who's winning it",
                verdict: "best",
                why: "Bigger pots against people who call too much are good for whoever plays them better.",
              },
              {
                id: "respect",
                label: "Loose players fold more to somebody who straddles",
                verdict: "wrong",
                why: "Loose players don't fold more to anybody. It's in the name.",
              },
            ],
            explain:
              "Posting blind is a bad bet by itself, and the $4 is gone every single time. For it to pay, the extra mistakes people make in the bigger pot have to be worth more than that to you, from a bad seat, at half the depth. Being up most weeks doesn't tell you they are. So when it'd be only you, the answer's usually no.\n\nWhat would change it is something you've watched: the loose ones calling *more* raises when there's $4 out, and you getting paid for it.",
          },
        },
        {
          kind: "callout",
          tone: "table",
          title: "And the third reason",
          text: "It's fun. If one $4 straddle gets everybody else doing it, nobody's really paying for it any more: you've all agreed to play a bigger game. If you're the only one who does it, all night, it's a nice thing you're doing for the rest of us.",
        },
      ],
    },
    {
      id: "what-if",
      title: "Your straddle, four ways",
      blocks: [
        {
          kind: "what-if",
          whatIf: {
            id: "own-straddle",
            title: "It's your $4",
            start: {
              table: { spot: nineSix },
              question: {
                id: "start",
                think: "choose",
                concepts: ["straddle", "pot-odds"],
                kind: "act",
                prompt: "Nine-six. The button made it $14.",
                options: [
                  {
                    id: "fold",
                    act: "fold",
                    verdict: "best",
                    why: "Even money on paper, worse at the table.",
                  },
                  {
                    id: "call",
                    act: "call",
                    verdict: "wrong",
                    why: "You need every bit of your 32%, from first to act.",
                  },
                ],
                explain:
                  "Close on the arithmetic, clear once you remember you have to play the flop.",
              },
            },
            twists: [
              {
                id: "eight",
                changes: "size",
                from: "start",
                say: "The button makes it **$8** instead.",
                table: { spot: nineSixCheap },
                question: {
                  id: "eight",
                  think: "choose",
                  concepts: ["pot-odds", "straddle"],
                  kind: "act",
                  prompt: "$4 more, $15 in the middle.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "wrong",
                      why: "21% needed and 32% on paper. There's room to lose a few flops.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "best",
                      why: "4 ÷ 19. At that price even nine-six gets to look.",
                    },
                    {
                      id: "raise",
                      act: "raise",
                      to: 28,
                      verdict: "wrong",
                      why: "They offered you a cheap flop. Say thank you.",
                    },
                  ],
                  explain:
                    "Plenty of people raise a straddled pot to their usual $8 out of habit. When they do it to you, defend a lot. When you catch yourself doing it, that's what you're giving away.",
                },
                shift:
                  "Same junk, same seat. The price went from 32% to 21%, which is the difference between needing all of your chances and needing two thirds of them.",
              },
              {
                id: "king-jack",
                changes: "cards",
                from: "start",
                say: "Back to $14. You look down at [Kh Jd].",
                table: { spot: kingJack },
                question: {
                  id: "king-jack",
                  think: "choose",
                  concepts: ["straddle", "realize-equity"],
                  kind: "act",
                  prompt: "$10 more.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "wrong",
                      why: "45% against a rec's button raises, and you need 32%.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "best",
                      why: "Plenty in hand, and it makes the kind of pair that's good at this depth.",
                    },
                    {
                      id: "raise",
                      act: "raise",
                      to: 48,
                      verdict: "fine",
                      why: "They fold about half. It gets awkward when they don't, with ace-king and ace-jack in there.",
                    },
                  ],
                  explain:
                    "This one you'd have called if the $4 had been someone else's. That's the test, and it passes.",
                },
                shift:
                  "The price never moved. Thirteen points of hand did, which covers being first to act with some left over.",
              },
              {
                id: "limped",
                changes: "action",
                from: "start",
                say: "Nine-six again. This time the button just calls the $4, and so does the big blind.",
                table: { spot: nineSixFree },
                question: {
                  id: "limped",
                  think: "choose",
                  concepts: ["straddle", "fold-equity"],
                  kind: "act",
                  prompt: "$13 in the middle, and you can check.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "best",
                      why: "A free flop with nine-six is worth more than any other flop with nine-six.",
                    },
                    {
                      id: "raise",
                      act: "raise",
                      to: 25,
                      verdict: "wrong",
                      why: "Two people who've already called. They came to see a flop, and they'll come along to see yours.",
                    },
                  ],
                  explain:
                    "If you had the button *and* two people who limp and fold, there'd be a case. Here they call, and you'd be first or second to speak for three streets.",
                },
                shift:
                  "The four dollars finally bought something: a flop for nothing, with cards that would never pay for one.",
              },
            ],
            lesson:
              "The $4 is a discount and a last word. It isn't a reason. Price, cards, seat, in that order, and then let it go.",
          },
        },
      ],
    },
  ],
  takeaways: [
    "Once it's posted, the $4 belongs to the pot. Fold your junk to a real raise.",
    "Straddling buys the last word before the flop, and one of the first ones after it.",
    "Over a straddle: fewer steals, bigger raises, hands that make one good pair.",
    "On your own, it's a round of drinks. It's worth it when everybody's doing it, or when you've seen this table play worse for more money.",
  ],
  drills: [
    {
      id: "pick-defenders",
      tags: { level: 2, street: "pre" },
      questions: [
        {
          id: "defend",
          think: "choose",
          concepts: ["straddle", "pot-odds", "realize-equity"],
          kind: "sort",
          prompt:
            "Your $4 straddle, $200 each. A rec raises the button to $14 and it's back to you. You need 32%, and a few points more than that for having to act first.",
          buckets: [
            { id: "play", label: "Play it" },
            { id: "fold", label: "Let it go" },
          ],
          items: [
            {
              id: "a5",
              label: "A-5 offsuit",
              in: ["play", "fold"],
              why: "42% on paper, but the ace gets you into trouble. Either's fine.",
            },
            { id: "fours", label: "4-4", in: "play", why: "45%. It's often just good." },
            { id: "qts", label: "Q-T suited", in: "play", why: "39%, and it flops draws." },
            {
              id: "t8",
              label: "T-8 offsuit",
              in: "fold",
              why: "33%. There's nothing left for the seat.",
            },
            { id: "kq", label: "K-Q", in: "play" },
            {
              id: "j4s",
              label: "J-4 suited",
              in: "fold",
              why: "Suited is a detail, not a personality.",
            },
            { id: "nine-six", label: "9-6 offsuit", in: "fold" },
          ],
          explain:
            "Compared with a big blind facing a $10 raise you're getting a slightly better price and you're half as deep. So: about the same hands, with a lean to big cards and pairs.",
        },
      ],
    },
    {
      id: "three-out",
      tags: { level: 1, street: "pre" },
      questions: [
        {
          id: "count",
          think: "read",
          concepts: ["straddle", "position"],
          kind: "number",
          prompt:
            "Six-handed, one straddle. You're in the hijack and nobody else has acted. How many people are still to act behind you?",
          hint: "The straddler hasn't had their turn yet.",
          answer: 5,
          within: 0,
          unit: "",
          explain:
            "Cutoff, button, two blinds, and the straddler at the end. So use the *middle* list, 19%, and the careful end of it. One seat later the same thing happens to the cutoff, and then to the button.",
        },
      ],
    },
    {
      id: "chanting",
      table: { spot: kingSeven },
      tags: { level: 2, players: ["nit", "rec"], street: "pre" },
      questions: [
        {
          id: "k7",
          think: "choose",
          concepts: ["fold-equity", "nit", "straddle"],
          kind: "act",
          prompt:
            "The tightest person here has straddled for the first time in their life. Folded to your button, with a rec in each blind.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "The nit will give it up. The other two won't, often enough: all three fold less than a third of the time and you need two thirds.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "$4 to play king-seven in a crowd of random hands.",
            },
            {
              id: "raise",
              act: "raise",
              to: 14,
              verdict: "wrong",
              why: "You looked at the person who straddled and forgot the two next to them.",
            },
          ],
          explain:
            "With two nits in the blinds instead, it goes through more often than not and king-seven wins some of the rest, so it's worth a try. More money in the middle doesn't help if more people are guarding it.",
        },
      ],
    },
    {
      id: "two-straddles",
      table: { spot: fives },
      tags: { level: 2, players: ["rec", "whale"], street: "pre", depth: "normal" },
      questions: [
        {
          id: "how-deep",
          think: "read",
          concepts: ["straddle", "effective-stack"],
          kind: "number",
          prompt: "Two straddles, $200 each. How deep are you, in the biggest one?",
          answer: 25,
          within: 0,
          unit: "bb",
          explain: "$200 ÷ $8. It took two people and four seconds.",
        },
        {
          id: "suited",
          think: "choose",
          concepts: ["implied-odds", "effective-stack"],
          kind: "act",
          prompt: "The cutoff makes it $28 over the top. You've got [5h 4h] and the button.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "14% of your stack for a hand that mostly misses, with $172 left to win if it doesn't.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "Lovely hand at $10 with $300 behind. This is neither.",
            },
            {
              id: "shove",
              act: "allin",
              verdict: "wrong",
              why: "A rec who raised over two straddles isn't folding enough to make five-high a good shove.",
            },
          ],
          explain:
            "Same five-four, same button, same $200. Two friends said “straddle” and it stopped being playable.",
        },
      ],
    },
    {
      id: "ace-queen-pays",
      table: { spot: aceQueenFlop },
      tags: {
        level: 2,
        players: ["rec", "station"],
        street: "flop",
        position: "middle",
        pot: "single",
        multiway: true,
      },
      questions: [
        {
          id: "behind",
          think: "goal",
          concepts: ["spr", "straddle"],
          kind: "choice",
          prompt:
            "You made it $30 and two of them came. A queen on the flop, $95 in the middle, $170 behind. How many bets are left?",
          options: [
            {
              id: "three",
              label: "Three, like in any hand",
              verdict: "wrong",
              why: "Only if you bet like you're sorry about it.",
            },
            {
              id: "two",
              label: "Two: a normal one now and the rest on the turn",
              verdict: "best",
              why: "Bet $48 and get called once, and it's $191 in the middle with $122 left.",
            },
            {
              id: "one",
              label: "None. Check, the pot's big enough",
              verdict: "wrong",
              why: "It's big, and three random-ish hands are about to get a free card at it.",
            },
          ],
          explain:
            "You started 50 blinds deep and put seven of them in before the flop. This is a short hand.",
        },
        {
          id: "bet",
          think: "choose",
          concepts: ["value-bet", "multiway"],
          kind: "act",
          prompt: "Top pair, top kicker. The station's checked, the rec is behind you.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "wrong",
              why: "They limped and called. They're not going to start betting for you now.",
            },
            {
              id: "half",
              act: "bet",
              size: 0.5,
              verdict: "best",
              why: "Eights, queens with worse kickers, straight draws, pocket sevens. They all want to see one more.",
            },
            {
              id: "shove",
              act: "allin",
              verdict: "wrong",
              why: "$170 into $95 asks the worse queens a question. You'd rather they didn't think.",
            },
          ],
          explain:
            "Then the rest goes in on the turn. Ace-queen at this depth isn't a pot-control hand, it's the hand you were waiting for.",
        },
      ],
    },
    {
      id: "jack-nine",
      tags: { level: 2, players: ["rec"], street: "flop", position: "out", pot: "single" },
      questions: [],
      whatIf: {
        id: "jack-nine-flops",
        title: "You defended the straddle. Now play it",
        start: {
          table: { spot: jackNineHit },
          question: {
            id: "hit",
            think: "choose",
            concepts: ["bluff-catcher", "pot-odds"],
            kind: "act",
            prompt: "[Js 9s] on jack-eight-trey. The rec bets $18 into $31.",
            options: [
              { id: "fold", act: "fold", verdict: "wrong", why: "This is what you called for." },
              {
                id: "call",
                act: "call",
                verdict: "best",
                why: "27% needed, about 56% in hand. Better jacks and overpairs are there, and so is a lot of ace-high.",
              },
              {
                id: "raise",
                act: "raise",
                to: 60,
                verdict: "wrong",
                why: "The ace-highs run away and ace-jack stays.",
              },
            ],
            explain:
              "Top pair with a middling kicker, 50 blinds deep: call, and see whether they do it again.",
          },
        },
        twists: [
          {
            id: "miss",
            changes: "board",
            from: "start",
            say: "The jack's a king instead: [Kd 8c 3h].",
            table: { spot: jackNineMiss },
            question: {
              id: "miss",
              think: "choose",
              concepts: ["realize-equity"],
              kind: "act",
              prompt: "Same $18.",
              options: [
                {
                  id: "fold",
                  act: "fold",
                  verdict: "best",
                  why: "About 15%, and most of that is hope.",
                },
                {
                  id: "call",
                  act: "call",
                  verdict: "wrong",
                  why: "$4 blind, $10 to call, and now $18 to protect the $14. You can see where this goes.",
                },
              ],
              explain:
                "Two flops in three look like this. It's why the hand needed more than 32% before the flop: a third of the time you play on, and the rest of the time you've bought them a coffee.",
            },
            shift: "One card. Your $14 is the same amount of gone in both.",
          },
        ],
        lesson: "Defending a straddle means folding most flops. Count that in before you call.",
      },
    },
    {
      id: "who-pays-for-it",
      tags: { level: 1, street: "pre" },
      questions: [
        {
          id: "sort-tables",
          think: "goal",
          concepts: ["straddle", "exploit"],
          kind: "sort",
          prompt: "You're thinking of straddling. Good idea, or a gift?",
          buckets: [
            { id: "good", label: "Decent idea" },
            { id: "gift", label: "A gift to the table" },
          ],
          items: [
            {
              id: "loose",
              label:
                "Two others straddle too, and the loose ones have been calling every raise when it's out",
              in: "good",
              why: "You're not paying for it alone, and you've seen what it does to them.",
            },
            {
              id: "up",
              label: "You're up most weeks and nobody else straddles",
              in: "gift",
              why: "You're up most weeks at the normal game, with a hand you got to look at first.",
            },
            {
              id: "regs",
              label: "The two friends who study are on your left",
              in: "gift",
              why: "They act behind you on all three streets of a pot you've paid double to be in.",
            },
            {
              id: "everyone",
              label: "Everyone's agreed to straddle one orbit",
              in: "good",
              why: "Then it's a bigger game, and you all pay the same for it.",
            },
            { id: "stuck", label: "You're down $300 and it might turn things around", in: "gift" },
            {
              id: "alone",
              label: "Nobody else ever does, and you like the feeling",
              in: "gift",
              why: "Which is allowed. Just put it under entertainment.",
            },
          ],
          explain:
            "It costs a little by itself. It pays when everyone's paying it, or when it makes other people looser for more money and you've watched that happen.",
        },
      ],
    },
    {
      id: "usual-raise",
      tags: { level: 1, street: "pre" },
      questions: [
        {
          id: "size",
          think: "choose",
          concepts: ["straddle", "open-raise"],
          kind: "number",
          prompt:
            "Your normal first raise at $1/$2 is $9. Tonight there's a $4 straddle and nobody else is in. What's the same raise in the new money?",
          answer: 18,
          within: 2,
          unit: "$",
          explain:
            "$9 is four and a half blinds. Four and a half fours is $18. A raise to $9 over a straddle is just over double: you'd never open a normal hand to $5 and expect anyone to fold.",
        },
      ],
    },
    {
      id: "last-word",
      tags: { level: 1, street: "pre" },
      questions: [
        {
          id: "gets",
          think: "read",
          concepts: ["straddle", "position"],
          kind: "pick",
          prompt: "Six-handed. What does the straddler get for their $4?",
          options: [
            { id: "last", label: "The last decision before the flop", right: true },
            { id: "price", label: "A better price if somebody raises", right: true },
            {
              id: "position",
              label: "Position after the flop",
              right: false,
              why: "The button still has that. With six of you the first straddle is under the gun, so only the blinds act before them.",
            },
            {
              id: "strength",
              label: "A stronger range than the others",
              right: false,
              why: "The weakest one possible: every hand in the deck, seven-deuce included.",
            },
            {
              id: "cap",
              label: "Protection from being raised",
              right: false,
              why: "It works the other way round. People raise bigger.",
            },
          ],
          explain:
            "Two small, real things. When it's somebody else's straddle, remember they paid before they looked: they can have any two cards.",
        },
      ],
    },
  ],
};

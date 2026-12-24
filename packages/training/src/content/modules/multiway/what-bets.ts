import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";

/**
 * A limper who calls the $40 raise here, 259 combos on 9c 8h 3c with your eights out: 22-TT,
 * A2s-ATs, K9s+, Q9s+, J9s+, T8s+, 97s+, 86s+, 76s, 65s, 54s, A9o-ATo, K9o+, Q9o+, J9o+, T9o, 98o.
 * The part that calls a bet (about half of it): TT, 99, 33, 98, every nine, A8s, T8s, 87s, 86s, JT,
 * T7s, 76s and the club draws.
 */
export const eightsFive: Spot = {
  id: "multiway.88-five-ways",
  blinds: [2, 5],
  stack: 1000,
  hero: "BTN",
  cards: "8s 8c",
  villains: {
    HJ: { type: "rec" },
    CO: { type: "station" },
    SB: { type: "rec" },
    BB: { type: "rec" },
  },
  line: {
    pre: "HJ call, CO call, BTN raise 40, SB call, BB call, HJ call, CO call",
    flop: { cards: "9c 8h 3c", acts: "SB check, BB check, HJ check, CO check" },
  },
};

const jackNineFive = vary(eightsFive, { id: "multiway.j9-five-ways", cards: "Js 9s" });
const jackNineOne = vary(jackNineFive, {
  id: "multiway.j9-heads-up",
  villains: { HJ: undefined, SB: undefined, BB: undefined },
  line: {
    pre: "CO call, BTN raise 40, CO call",
    flop: { cards: "9c 8h 3c", acts: "CO check" },
  },
});
const eightsWet = vary(eightsFive, {
  id: "multiway.88-wet-board",
  line: { flop: { cards: "Tc 9c 8h", acts: "SB check, BB check, HJ check, CO check" } },
});
const eightsDry = vary(eightsFive, {
  id: "multiway.88-dry-board",
  line: { flop: { cards: "Kc 8d 3s", acts: "SB check, BB check, HJ check, CO check" } },
});
const queensRaised = vary(eightsFive, {
  id: "multiway.qq-station-raises",
  cards: "Qs Qd",
  line: {
    flop: {
      cards: "9c 8h 3c",
      acts: "SB check, BB check, HJ check, CO check, BTN bet 70, SB fold, BB fold, HJ call, CO raise 240",
    },
  },
});
const eightsHand = vary(eightsFive, {
  id: "multiway.88-whole-hand",
  line: {
    flop: {
      cards: "9c 8h 3c",
      acts: "SB check, BB check, HJ check, CO check, BTN bet 80, SB fold, BB fold, HJ call, CO call",
    },
    turn: { card: "2h", acts: "HJ check, CO check, BTN bet 220, HJ fold, CO call" },
    river: { card: "Ks", acts: "CO check" },
  },
});

/** King-queen on Kd 9s 4s against two callers: 63%. */
const kingQueenLast: Spot = {
  id: "multiway.kq-last",
  stack: 300,
  hero: "BTN",
  cards: "Kh Qc",
  villains: { CO: { type: "rec" }, BB: { type: "rec" } },
  line: {
    pre: "CO call, BTN raise 12, BB call, CO call",
    flop: { cards: "Kd 9s 4s", acts: "BB check, CO check" },
  },
};
const kingQueenFirst = vary(kingQueenLast, {
  id: "multiway.kq-first",
  hero: "SB",
  villains: { BTN: { type: "rec" }, CO: { type: "rec" }, BB: undefined },
  line: {
    pre: "CO call, BTN call, SB raise 12, BB fold, CO call, BTN call",
    flop: { cards: "Kd 9s 4s", acts: "" },
  },
});

/** The limper hand from the preflop module, one street on. */
const kingQueenIso: Spot = {
  id: "multiway.kq-over-a-limper",
  blinds: [2, 5],
  stack: 1000,
  hero: "HJ",
  cards: "Kh Qc",
  villains: { UTG: { type: "rec" }, BTN: { type: "rec" }, BB: { type: "rec" } },
  line: {
    pre: "UTG call, HJ raise 40, BTN call, SB fold, BB call, UTG fold",
    flop: { cards: "Kc Jh 3s", acts: "BB check" },
  },
};

/** Ace-jack, five ways. */
const aceJackFive: Spot = {
  id: "multiway.aj-top-two-five-ways",
  players: 8,
  blinds: [2, 5],
  stack: 1500,
  hero: "UTG",
  cards: "As Jh",
  villains: { SB: { type: "rec", stack: 625 }, BTN: { type: "rec" } },
  line: {
    pre: "UTG raise 15, CO call, BTN call, SB call, BB call",
    flop: { cards: "Ah Jd 4s", acts: "SB check, BB check" },
  },
};

export const WHAT_BETS: Lesson = {
  id: "multiway.what-bets",
  title: "What's worth betting, and how much",
  asks: "What do I need to bet into a crowd, and how big?",
  summary: "Picture two calls. If you still like it, bet about a third, and more when it's wet.",
  teaches: ["thin-value", "value-target"],
  steps: [
    {
      id: "size-it-first",
      title: "A set, four customers, $200",
      table: { spot: eightsFive },
      blocks: [
        {
          kind: "text",
          text: "$2/$5. Two people limp, you make it $40 on the button with [8s 8c], and nobody folds. Nobody ever folds. Five of you see [9c 8h 3c] with $200 in the middle, and it's checked all the way round to you.\n\nYou're betting, obviously. Set the size before you read on, and have a reason.",
        },
        {
          kind: "question",
          question: {
            id: "eights-size",
            think: "choose",
            concepts: ["value-bet", "multiway"],
            kind: "size",
            prompt: "$200 in the middle, $960 behind.",
            from: 0.2,
            to: 1.5,
            bands: [
              {
                upTo: 0.29,
                verdict: "fine",
                why: "Everybody calls, which is fun. The draws are getting a present, though.",
              },
              {
                upTo: 0.55,
                verdict: "best",
                why: "$60 to $110. Nines, tens, clubs and straight draws all say yes, and that's real money to people who came in for $5.",
              },
              {
                upTo: 0.85,
                verdict: "fine",
                why: "Good nines and draws still pay. The weak nines and little pairs, who had nothing, get away.",
              },
              {
                upTo: 1.5,
                verdict: "wrong",
                why: "$200 is a different conversation. You keep the hands that could beat you and lose the ones that can't.",
              },
            ],
            explain:
              "About a third, up to half. Heads-up you'd have gone for half or more with this hand on this board. The pot's four times bigger than usual before anyone's done anything, so a third of it is already a proper bet.",
          },
        },
      ],
    },
    {
      id: "who-is-listening",
      title: "Who hears the difference?",
      table: { spot: eightsFive },
      blocks: [
        {
          kind: "text",
          text: "Take one of those limpers and go through what he can have. Some of it's never folding. Some of it's folding to anything. And some of it hears $70 as “sure” and $150 as “no thanks”.",
        },
        {
          kind: "question",
          question: {
            id: "seventy-or-one-fifty",
            think: "predict",
            concepts: ["elastic", "inelastic", "value-target"],
            kind: "sort",
            prompt: "Put each group where it goes. All of them are worse than your eights.",
            buckets: [
              { id: "either", label: "Calls $70 or $150" },
              { id: "small", label: "Calls $70, not $150" },
              { id: "neither", label: "Folds to both" },
            ],
            items: [
              {
                id: "straight-draws",
                label: "J-T, T-7 suited, 7-6 suited",
                hands: "JT, T7s, 76s",
                in: "either",
              },
              {
                id: "little-pairs",
                label: "7-7, 6-6, 5-5, and an eight",
                hands: "77-55, A8s, T8s, 87s, 86s",
                in: "small",
                why: "One curious call each.",
              },
              { id: "good-nines", label: "A-9 and K-9", hands: "A9, K9", in: "either" },
              {
                id: "weak-nines",
                label: "Q-9, J-9, T-9, 9-7 suited",
                hands: "Q9, J9, T9, 97s",
                in: "small",
                why: "Top pair, and they know their kicker's bad.",
              },
              {
                id: "club-draws",
                label: "Club draws",
                hands:
                  "AcKc, AcQc, AcJc, AcTc, Ac7c, Ac6c, Ac5c, Ac4c, Ac2c, KcQc, KcJc, KcTc, QcJc, QcTc, 7c5c, 6c5c, 5c4c",
                in: "either",
              },
              {
                id: "big-cards",
                label: "K-Q, K-J and Q-J, no clubs",
                hands: "KsQs, KhQh, KdQd, KsJs, KhJh, KdJd, QsJs, QhJh, QdJd",
                in: "neither",
                why: "Some of the Q-Js will chase a ten for $70. Don't build a bet around it.",
              },
            ],
            explain:
              "65 combos pay any price and 61 only pay the small one. Add in the junk he throws away and it comes out about level for one street: half of everything he has pays $70, or a quarter of it pays $150. What tips it is the rest of the hand. The 61 are the ones with almost no way to beat you, and you want them here for the turn.",
          },
        },
        {
          kind: "callout",
          tone: "table",
          title: "They're reading dollars",
          text: "Nobody at our table thinks “ah, 35% of pot”. They limped for $5, they called $40, and now it's $70. That's a bet. $200 is “what's he got?”",
        },
      ],
    },
    {
      id: "the-pot-grows-itself",
      title: "Small bets, big pot",
      table: { spot: eightsFive },
      blocks: [
        {
          kind: "text",
          text: "“But I want his whole stack, so I should bet more.” You do want it. You just don't need to do the lifting alone.\n\nTwo callers put in two bets. Watch what that does.",
        },
        {
          kind: "math",
          title: "A third with two callers, a half with one",
          lines: [
            { say: "A third of $200, called twice", sum: "200 + 3 * 67", is: 401, unit: "$" },
            { say: "Half of $200, called once", sum: "200 + 2 * 100", is: 400, unit: "$" },
          ],
        },
        {
          kind: "text",
          text: "The pot doubles either way. So a third into a crowd builds the same pot as a half against one person, and risks less when someone raises.\n\nCarry it on. $70 and two calls makes it $410. Bet $200 on the turn, one call, $810. You've $690 left for the river, which is a bet people make, not a shove out of the blue. All of it goes in, and no single bet looked odd.",
        },
        {
          kind: "question",
          question: {
            id: "pot-after-two",
            think: "predict",
            concepts: ["multiway", "spr"],
            kind: "number",
            prompt:
              "$120 in the middle, four of you. You bet $40 and two people call. What's the pot on the turn?",
            answer: 240,
            within: 0,
            unit: "$",
            explain:
              "Your $40 and two more makes $120 on top of the $120. Doubled, from a third-pot bet. When you're wondering if a small bet is “enough”, count the callers.",
          },
        },
      ],
    },
    {
      id: "the-bar",
      title: "Picture two calls",
      table: { spot: jackNineFive },
      blocks: [
        {
          kind: "text",
          text: "Now, same seat and same flop, but you've got [Js 9s]. Top pair. You're probably *ahead* of each of them.\n\nThat's the wrong test in a crowd. The right one: **if I bet and two people call, am I still happy?** The hands that fold were never going to hurt you. You're playing the pot against the ones that don't.",
        },
        {
          kind: "compare",
          head: ["You have", "All four", "Two who called"],
          rows: [
            ["An even share", "20%", "33%"],
            ["[8s 8c]", "71%", "73%"],
            ["[Qs Qd]", "35%", "47%"],
            ["[As 9s]", "28%", "35%"],
            ["[Js 9s]", "21%", "22%"],
          ],
          note: "Your share of the pot on [9c 8h 3c]. The last column is against two hands that would call a bet.",
        },
        {
          kind: "text",
          text: "Eights and queens are clearly over the line. Ace-nine is sitting on it. Jack-nine is miles under: the hands that call are better nines, bigger draws and the odd set.\n\nSo here's a rough bar. Move it with the people.",
        },
        {
          kind: "compare",
          head: ["Seeing the flop", "Thinnest value bet", "Draws that bet"],
          rows: [
            ["Two of you", "Most top pairs, some second pairs", "Nearly any"],
            ["Three", "Top pair, good kicker", "Any flush draw"],
            ["Four", "Top pair, best kicker", "Good flush draws"],
            [
              "Five or more",
              "A big {overpair} or two pair",
              "The best flush draw, or a flush draw with more",
            ],
          ],
          note: "For ordinary tables. Three {station|stations} in there? Come down a step. A quiet board like K-8-3? Also down a step.",
        },
        {
          kind: "question",
          question: {
            id: "jack-nine",
            think: "choose",
            concepts: ["showdown-value", "multiway"],
            kind: "act",
            prompt: "Checked to you with [Js 9s]. $200 in there.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "best",
                why: "A free card for them, yes. Also a cheap look for a hand that wants a small pot.",
              },
              {
                id: "third",
                act: "bet",
                size: 0.35,
                verdict: "wrong",
                why: "Somebody calls nearly always, usually two of them, and then you're worth 22% in the pot you built.",
              },
              {
                id: "big",
                act: "bet",
                size: 0.75,
                verdict: "wrong",
                why: "“Make them pay to draw.” They'll pay. So will ace-nine. You're the one paying.",
              },
            ],
            explain:
              "If the turn's a quiet card and it's checked to you again, a small bet's reasonable then. They've passed twice and it's a cheaper question.",
          },
        },
      ],
    },
    {
      id: "draws",
      title: "Which draw bets into four people?",
      blocks: [
        {
          kind: "text",
          text: "Draws bet for two reasons: they might fold, or you might get there. In a crowd the first one's nearly gone, so you're left with the second. Then it matters a lot *what* you're drawing to.",
        },
        {
          kind: "compare",
          head: ["On [9c 8h 3c]", "Two who called"],
          rows: [
            ["[Ac 5c]", "40%"],
            ["[7c 6c]", "41%"],
            ["[5c 4c]", "27%"],
          ],
          note: "An even share is 33%.",
        },
        {
          kind: "text",
          text: "Ace-five wins when a club comes, full stop (until the board pairs). Seven-six has a flush draw *and* a straight draw, fifteen cards. Both can bet into anybody.\n\nFive-four is a flush draw too. But with four opponents, about one time in five somebody's sitting there with two bigger clubs, and that's who puts the money in when the club lands. Check it, take the free card, and stay calm if it gets there.",
        },
        {
          kind: "question",
          question: {
            id: "draw-bets",
            think: "goal",
            concepts: ["flush-draw", "combo-draw", "reverse-implied-odds"],
            kind: "choice",
            prompt: "Why would you *want* callers with [Ac 5c] here?",
            options: [
              {
                id: "disguise",
                label: "It hides what I have for later",
                verdict: "wrong",
                why: "A little. It's not worth $70 on its own.",
              },
              {
                id: "dont",
                label: "I don't. I'm betting to make them fold",
                verdict: "wrong",
                why: "Four people on nine-eight-three? You'd need about 70% folds just to break even on that plan, from hands that love to call.",
              },
              {
                id: "smaller",
                label: "Some are smaller clubs, and they pay when one comes",
                verdict: "best",
                why: "Your best customer has [Kc Jc]. Bring him along.",
              },
            ],
            explain:
              "Heads-up, a draw bets and hopes. In a crowd, the good ones bet and *don't mind*. If a call would disappoint you, you've got the wrong draw for this.",
          },
        },
      ],
    },
    {
      id: "wet-board",
      title: "When a third isn't enough",
      table: { spot: eightsWet },
      blocks: [
        {
          kind: "text",
          text: "Same set of eights, same four people, but it comes [Tc 9c 8h].\n\nGo through them again. Who here is listening to the price? Hardly anybody. Ten-nine, jack-ten, queen-jack, any two clubs, any seven: they've all got a pair or a draw or both, and they're calling $70 and they're calling $150. The middle group's gone, and your set is worth a bit under half of a five-way pot.",
        },
        {
          kind: "math",
          title: "What the flush draw pays for one card",
          lines: [
            { say: "He gets there on the next card", sum: "9 / 47", is: 19, unit: "%" },
            {
              say: "You bet $70: the first caller needs",
              sum: "70 / (200 + 70 + 70)",
              is: 21,
              unit: "%",
            },
            { say: "The second caller needs", sum: "70 / (200 + 70 + 70 + 70)", is: 17, unit: "%" },
            {
              say: "You bet $150: the first needs",
              sum: "150 / (200 + 150 + 150)",
              is: 30,
              unit: "%",
            },
            {
              say: "The second needs",
              sum: "150 / (200 + 150 + 150 + 150)",
              is: 23,
              unit: "%",
            },
          ],
        },
        {
          kind: "text",
          text: "See what a crowd does to a small bet? The first caller makes it cheap for the second one. At $70 the second flush draw has a *good* call. At $150 it's paying too much in either seat, and it'll pay.",
        },
        {
          kind: "callout",
          tone: "key",
          title: "Small, unless the price doesn't matter",
          text: "A third is the normal size into a crowd. When the board's so wet that the callers don't care about the price, go to two-thirds or more. You're after hands that won't fold either way, so charge them.",
        },
        {
          kind: "question",
          question: {
            id: "wet-size",
            think: "choose",
            concepts: ["wet", "inelastic"],
            kind: "size",
            prompt: "Eights on [Tc 9c 8h], checked to you. $200 in the middle, $960 behind.",
            from: 0.25,
            to: 2,
            bands: [
              {
                upTo: 0.5,
                verdict: "fine",
                why: "It's a bet, at least. The draws are getting a fair price and they'll all take it.",
              },
              {
                upTo: 1,
                verdict: "best",
                why: "They call this with pairs, draws and both. When one of them raises, slow down: there's a straight out there already.",
              },
              {
                upTo: 2,
                verdict: "wrong",
                why: "Now you've found the number where ten-nine folds and queen-jack doesn't.",
              },
            ],
            explain:
              "$130 to $180 or so. You're betting more *and* worrying more, because queen-jack and seven-six have you beat today. If a tight player raises behind two callers, a set can go in the bin here without anyone calling the police.",
          },
        },
      ],
    },
    {
      id: "front-seat",
      title: "Same hand, worse chair",
      table: { spot: kingQueenFirst },
      blocks: [
        {
          kind: "text",
          text: "Everything so far was from the button, after everyone had checked. That's the easy version. Now you raised a couple of limpers from the small blind with [Kh Qc], they both called, and it comes [Kd 9s 4s]. You're first.\n\nTop pair, good kicker, three of you: it's over the bar. The trouble with this chair is that you're betting *before* they've told you anything, and either of them can raise.",
        },
        {
          kind: "compare",
          head: ["", "Last to act", "First to act"],
          rows: [
            ["You've already seen", "Two checks", "Nothing"],
            [
              "If someone raises",
              "You'd be last on the turn",
              "You're first for the rest of the hand",
            ],
            ["So the bar is", "Where the table put it", "A notch higher"],
            ["And the size", "A third to a half", "A third, or check if they'll bet"],
          ],
        },
        {
          kind: "question",
          question: {
            id: "kq-first",
            think: "choose",
            concepts: ["out-of-position", "multiway"],
            kind: "act",
            prompt:
              "$38 in the middle. Two {rec|recs} behind you, neither of whom has shown you a habit of betting.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "fine",
                why: "Reasonable if they bet a lot. These two might just take a free look at a spade.",
              },
              {
                id: "third",
                act: "bet",
                size: 0.4,
                verdict: "best",
                why: "$15. Worse kings, nines and spades pay it. If someone raises both of you, you can let it go for $15.",
              },
              {
                id: "pot",
                act: "bet",
                size: 1,
                verdict: "wrong",
                why: "$38 with one pair, from the front, with the whole field still to answer. You've made the next street a horror.",
              },
            ],
            explain:
              "Bet small, for the kings and nines, and have the ending ready: a raise is goodbye, and two calls means one more small bet at most. With [Kh Tc] from this seat you'd just check. On the button you'd bet that too.",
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
            id: "eights-what-if",
            title: "Five ways on 9-8-3",
            start: {
              table: { spot: eightsFive },
              question: {
                id: "start",
                think: "choose",
                concepts: ["value-bet"],
                kind: "act",
                prompt: "Checked to you with a set. $200.",
                options: [
                  {
                    id: "check",
                    act: "check",
                    verdict: "wrong",
                    why: "Nobody's left to bet for you, and four people take a free card.",
                  },
                  {
                    id: "third",
                    act: "bet",
                    size: 0.35,
                    verdict: "best",
                    why: "$70. Everyone who's worse and interested says yes.",
                  },
                  {
                    id: "pot",
                    act: "bet",
                    size: 1,
                    verdict: "wrong",
                    why: "Weak nines and little pairs go, and they were the safest money in the room.",
                  },
                ],
                explain: "A third to a half, and let the callers build it.",
              },
            },
            twists: [
              {
                id: "jack-nine",
                changes: "cards",
                from: "start",
                say: "You've got [Js 9s] now.",
                table: { spot: jackNineFive },
                question: {
                  id: "jack-nine-five",
                  think: "goal",
                  concepts: ["thin-value", "multiway"],
                  kind: "choice",
                  prompt: "Say you bet $70 and two of them call. What have you got?",
                  options: [
                    {
                      id: "trouble",
                      label: "Less than a fair share of a $410 pot",
                      verdict: "best",
                      why: "22% against two callers, when an even share is 33.",
                    },
                    {
                      id: "value",
                      label: "Value. They called with worse",
                      verdict: "wrong",
                      why: "Name it. An eight, a few little pairs... and then ace-nine, king-nine, sets, and draws that are nearly even with you.",
                    },
                    {
                      id: "info",
                      label: "Information. Now I know they've got something",
                      verdict: "wrong",
                      why: "$70 to learn that two people like cards.",
                    },
                  ],
                  explain:
                    "So you don't bet it. Top pair with a middling kicker is a check into four people.",
                },
                shift:
                  "The four of them have exactly what they had. The hands that were paying your set are the ones beating your jack-nine.",
              },
              {
                id: "one-left",
                changes: "players",
                from: "last",
                say: "Keep the jack-nine. Everyone but the cutoff folds before the flop. She checks.",
                table: { spot: jackNineOne },
                question: {
                  id: "jack-nine-one",
                  think: "choose",
                  concepts: ["value-bet", "heads-up", "station"],
                  kind: "act",
                  prompt: "Just you and the station. $87 in the middle.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "wrong",
                      why: "Against one person who calls with eights and threes and hope?",
                    },
                    {
                      id: "half",
                      act: "bet",
                      size: 0.6,
                      verdict: "best",
                      why: "$52. You're about 63% against one caller, and she'll pay with plenty worse.",
                    },
                    {
                      id: "overbet",
                      act: "bet",
                      size: 1.75,
                      verdict: "wrong",
                      why: "It's top pair with a jack. Even she needs a proper hand for $150.",
                    },
                  ],
                  explain:
                    "21% against four, 63% against one. It isn't a weak hand. It was in a bad crowd.",
                },
                shift:
                  "Not one of your cards moved, or the board's. Three people went home, and a check became a comfortable bet.",
              },
              {
                id: "wet",
                changes: "board",
                from: "start",
                say: "Back to the eights and all four of them. The flop is [Tc 9c 8h].",
                table: { spot: eightsWet },
                question: {
                  id: "wet-eights",
                  think: "choose",
                  concepts: ["wet", "value-bet"],
                  kind: "act",
                  prompt: "Checked to you again.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "wrong",
                      why: "Being scared of queen-jack doesn't mean giving all the other hands a free card.",
                    },
                    {
                      id: "third",
                      act: "bet",
                      size: 0.35,
                      verdict: "fine",
                      why: "Better than nothing. The second and third callers are getting the right price.",
                    },
                    {
                      id: "big",
                      act: "bet",
                      size: 0.75,
                      verdict: "best",
                      why: "$150. Everything that calls $70 calls this.",
                    },
                  ],
                  explain:
                    "Your hand's *worse* here and the bet's bigger. It's their hands that set the price.",
                },
                shift:
                  "You're still betting for worse hands to call. The group that cared about the number has gone, so the number goes up.",
              },
            ],
            lesson:
              "Whether to bet comes from picturing the callers. How much comes from asking which of them would mind.",
          },
        },
      ],
    },
  ],
  takeaways: [
    "Before you bet into a crowd, picture two calls. Still good? Bet. Not sure? Check.",
    "About a third of the pot. Two callers will do the rest of the building.",
    "Go bigger when the board's so wet that nobody cares about the price.",
    "Bet the draws that would be glad of a call.",
  ],
  drills: [
    {
      id: "over-the-bar",
      tags: { level: 1, multiway: true },
      questions: [
        {
          id: "over-the-bar",
          think: "goal",
          concepts: ["multiway", "thin-value"],
          kind: "sort",
          prompt:
            "The flop is [Kd 9d 4s] and it's checked to you on the button. For each hand: is it a bet into two people, into four, or neither?",
          buckets: [
            { id: "both", label: "Bet into two or four" },
            { id: "two", label: "Bet into two, check to four" },
            { id: "none", label: "Check to both" },
          ],
          items: [
            {
              id: "jacks",
              label: "[Jc Js]",
              in: "none",
              why: "Under the king. Kings call and nines mostly don't.",
            },
            { id: "set", label: "[4h 4c]", in: "both" },
            {
              id: "small-draw",
              label: "[6d 5d]",
              in: "two",
              why: "Fine when they might both fold. In a big crowd there's a bigger diamond draw too often.",
            },
            {
              id: "kj",
              label: "[Ks Jh]",
              in: "two",
              why: "Top pair, decent kicker. Two calls from a field of four is ace-king's kind of party.",
            },
            {
              id: "nine",
              label: "[Qs 9s]",
              in: "none",
              why: "Second pair wants to see a showdown for cheap.",
            },
            {
              id: "nut-draw",
              label: "[Ad 5d]",
              in: "both",
              why: "The best flush draw doesn't mind who comes.",
            },
            { id: "two-pair", label: "[Kc 9c]", in: "both" },
          ],
          explain:
            "Two pair, sets and the top draw don't care how many there are. The middle of your range does. That's the part the crowd squeezes out.",
        },
      ],
    },
    {
      id: "dry-board-size",
      table: { spot: eightsDry },
      tags: {
        level: 2,
        players: ["rec", "station"],
        street: "flop",
        depth: "deep",
        position: "in",
        pot: "single",
        multiway: true,
      },
      questions: [
        {
          id: "dry-board-size",
          think: "choose",
          concepts: ["elastic", "dry"],
          kind: "size",
          prompt: "Eights again, five ways, checked to you. This time it's [Kc 8d 3s]. How much?",
          from: 0.15,
          to: 1.5,
          bands: [
            {
              upTo: 0.24,
              verdict: "fine",
              why: "It'll be called. You can get a little more than that from a king.",
            },
            {
              upTo: 0.45,
              verdict: "best",
              why: "$50 to $90. A king calls, and so does a pocket pair that thinks you're at it.",
            },
            {
              upTo: 0.7,
              verdict: "fine",
              why: "The good kings pay. You've lost the nines and tens in the pocket.",
            },
            {
              upTo: 1.5,
              verdict: "wrong",
              why: "There's nothing to charge here. Nobody has a draw, so a big bet only thins out the people you're beating.",
            },
          ],
          explain:
            "Nothing can catch you, so there's no hurry and nobody to charge. You're worth about 90% of this pot. Your only worry is everyone going home.",
        },
      ],
    },
    {
      id: "second-draw-price",
      tags: { level: 2, multiway: true },
      questions: [
        {
          id: "second-draw-price",
          think: "predict",
          concepts: ["pot-odds"],
          kind: "number",
          prompt:
            "$90 in the middle. You bet $30 with a set and one person calls. The next one has a flush draw. What share does *his* call need?",
          hint: "His $30, over everything that'll be in there once he's put it in.",
          answer: 17,
          within: 2,
          unit: "%",
          explain:
            "$30 for a pot of 90 + 30 + 30 + 30 = $180, so 17%. He gets there about 19% of the time on the next card. The caller in front of him turned your bet into a fair price. If the board has draws and you've got two callers coming, start higher.",
        },
      ],
    },
    {
      id: "limper-kq-flop",
      table: { spot: kingQueenIso },
      tags: {
        level: 1,
        players: ["rec"],
        street: "flop",
        depth: "deep",
        position: "middle",
        pot: "single",
        multiway: true,
      },
      questions: [
        {
          id: "limper-kq-flop",
          think: "choose",
          concepts: ["value-bet", "multiway"],
          kind: "act",
          prompt:
            "You raised a limper with king-queen, the button and the big blind called instead, and you hit. The big blind checks. $127 in there.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "wrong",
              why: "Three of you, top pair, second-best kicker. That's over the bar, and the button isn't sure to bet it for you.",
            },
            {
              id: "half",
              act: "bet",
              size: 0.5,
              verdict: "best",
              why: "$64. King-ten, jacks and ten-nine-type straight draws call. With only two of them you can go nearer half.",
            },
            {
              id: "overbet",
              act: "bet",
              size: 1.5,
              verdict: "wrong",
              why: "$190 with one pair. Ace-king and king-jack say yes, a jack says no.",
            },
          ],
          explain:
            "Picture two calls: king-ten and jack-something, or a queen-ten. You're fine there. Now picture a raise from the big blind, and be ready to believe it.",
        },
      ],
    },
    {
      id: "which-draws",
      tags: { level: 2, multiway: true },
      questions: [
        {
          id: "which-draws",
          think: "goal",
          concepts: ["flush-draw", "combo-draw"],
          kind: "pick",
          prompt: "Four opponents, [Qh 8h 4c], checked to you. Which of these are happy to bet?",
          options: [
            {
              id: "backdoor",
              label: "[As Kd]",
              right: false,
              why: "No draw at all yet. You're hoping, and hoping's free if you check.",
            },
            {
              id: "gutshot",
              label: "[Js Ts]",
              right: false,
              why: "Four outs and four opponents. You'd need them all to fold, and they won't.",
            },
            {
              id: "combo",
              label: "[Jh Th]",
              right: true,
              why: "A flush draw and a gutshot: twelve cards, and a nine of hearts would be something.",
            },
            {
              id: "small",
              label: "[6h 3h]",
              right: false,
              why: "Nine cards, and too often someone else wants the same ones with a bigger heart.",
            },
            {
              id: "nut",
              label: "[Ah Th]",
              right: true,
              why: "Best flush draw, and an ace might be good too.",
            },
          ],
          explain:
            "Ask what happens when two people call. Ace-ten of hearts is pleased. Six-three of hearts has just built a pot for ace-ten of hearts.",
        },
      ],
    },
    {
      id: "aj-five-ways",
      table: { spot: aceJackFive },
      tags: {
        level: 2,
        players: ["rec"],
        street: "flop",
        depth: "deep",
        position: "middle",
        pot: "single",
        multiway: true,
      },
      questions: [
        {
          id: "will-it-be-bet",
          think: "predict",
          concepts: ["stab"],
          kind: "choice",
          prompt:
            "Top two, five ways, two people still behind you on [Ah Jd 4s]. If you check, what happens?",
          options: [
            {
              id: "raise",
              label: "Somebody bets an ace and you get to raise",
              verdict: "wrong",
              why: "It can happen. Two aces are gone, though, and only two people are left to do it.",
            },
            {
              id: "steal",
              label: "One of the two behind you tries to steal it",
              verdict: "wrong",
              why: "Into four people, with an ace out there? Not many do.",
            },
            {
              id: "through",
              label: "Most of the time it gets checked round",
              verdict: "best",
              why: "You hold an ace and a jack, so there aren't many left to bet with, and a weak ace gets shy in a five-way pot.",
            },
          ],
          explain:
            "Two seats behind, a calm board, and you're holding their cards. Three small reasons to bet it yourself.",
        },
        {
          id: "aj-size",
          think: "choose",
          concepts: ["value-bet", "value-target"],
          kind: "act",
          prompt: "$75 in the middle.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "wrong",
              why: "Weak aces call. Weak aces don't bet.",
            },
            {
              id: "half",
              act: "bet",
              size: 0.45,
              verdict: "best",
              why: "$34. Ace-nine calls, a jack calls once, and king-queen and queen-ten chase.",
            },
            {
              id: "pot",
              act: "bet",
              size: 1.33,
              verdict: "wrong",
              why: "$100 at five people. Ace-six was going to pay you twice and now it isn't paying once.",
            },
          ],
          explain:
            "Two pair clears the bar with anyone. The targets are weak aces, and weak aces have a number. Find it and stay under it.",
        },
      ],
    },
    {
      id: "queens-get-raised",
      table: { spot: queensRaised },
      tags: {
        level: 2,
        players: ["station", "rec"],
        street: "flop",
        depth: "deep",
        position: "in",
        pot: "single",
        multiway: true,
      },
      questions: [
        {
          id: "raise-means",
          think: "read",
          concepts: ["station"],
          kind: "choice",
          prompt:
            "You bet $70 with queens, one rec calls, and the station raises to $240. What's she got?",
          options: [
            {
              id: "nine",
              label: "A nine she's proud of",
              verdict: "wrong",
              why: "Then she'd have called. That's what she does with a nine.",
            },
            {
              id: "strong",
              label: "Two pair or a set",
              verdict: "best",
              why: "Nine-eight, threes, nines. She raises about once a night, and it's this.",
            },
            {
              id: "clubs",
              label: "A big club draw, trying to end it now",
              verdict: "wrong",
              why: "From the maniac, maybe. She calls with draws.",
            },
          ],
          explain: "She put a raise into a bettor and a caller, and she isn't a raiser.",
        },
        {
          id: "queens-act",
          think: "choose",
          concepts: ["overpair", "multiway"],
          kind: "act",
          prompt: "$170 more, with the rec still to act behind you.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "Betting them was right. This is why you bet a third.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "Two queens and not much else help you, and there's another bet coming on the turn.",
            },
            {
              id: "shove",
              act: "allin",
              verdict: "wrong",
              why: "It folds out nothing that beats you.",
            },
          ],
          explain:
            "You bet a hand that was over the bar and found the one person who had more. It cost $70. Bet the pot there and it's $200 for the same news.",
        },
      ],
    },
    {
      id: "why-a-third",
      tags: { level: 1, multiway: true },
      questions: [
        {
          id: "why-a-third",
          think: "goal",
          concepts: ["multiway", "elastic"],
          kind: "choice",
          prompt:
            "A friend asks why you bet $25 into $75 with a set, when last week you bet $15 into $25 with the same hand. Best answer?",
          options: [
            {
              id: "dollars",
              label: "$25 is what a middling hand will pay, and there were three of them to pay it",
              verdict: "best",
              why: "It was a bigger bet, in the money they were looking at.",
            },
            {
              id: "scared",
              label: "With more people in I'm more likely to be beaten, so I bet less",
              verdict: "wrong",
              why: "With a set? If you were worried, that isn't a size, it's a flinch.",
            },
            {
              id: "disguise",
              label: "To mix it up, so nobody can read my bets",
              verdict: "wrong",
              why: "They aren't taking notes. Bet what the hand's worth.",
            },
          ],
          explain:
            "The fraction went down and the dollars went up. And with two callers at $25 the pot doubles, near enough what your $15 did with one.",
        },
      ],
    },
    {
      id: "eights-to-the-river",
      tags: {
        level: 3,
        players: ["rec", "station"],
        street: "flop",
        depth: "deep",
        position: "in",
        pot: "single",
        multiway: true,
      },
      questions: [],
      whatIf: {
        id: "eights-hand",
        title: "Eights, all the way down",
        start: {
          table: { spot: eightsHand, at: { street: "flop", acts: 4 } },
          question: {
            id: "flop",
            think: "predict",
            concepts: ["value-target"],
            kind: "choice",
            prompt: "You're about to bet $80 into $200. How many callers are you planning for?",
            options: [
              {
                id: "none",
                label: "None. It'll probably get through",
                verdict: "wrong",
                why: "Four people who limped or called $40. It gets through about one time in fifteen.",
              },
              {
                id: "two",
                label: "Two, give or take",
                verdict: "best",
                why: "About half of each person's hands can stand $80, and there are four of them.",
              },
              {
                id: "all",
                label: "All four, if I'm lucky",
                verdict: "wrong",
                why: "That'd be lucky. Plan for what's likely.",
              },
            ],
            explain:
              "Half of four is two. Plan the turn for two of them being there, and you won't be surprised by the size of the pot.",
          },
        },
        twists: [
          {
            id: "turn",
            changes: "action",
            from: "last",
            say: "Two it is: the first limper and the station call $80. The turn's the [2h] and they both check. $440.",
            table: { spot: eightsHand, at: { street: "turn", acts: 2 } },
            question: {
              id: "turn",
              think: "choose",
              concepts: ["value-bet", "barrel"],
              kind: "act",
              prompt: "$880 behind.",
              options: [
                {
                  id: "check",
                  act: "check",
                  verdict: "wrong",
                  why: "They've paid for draws and nines and the deuce missed all of them. Charge again.",
                },
                {
                  id: "small",
                  act: "bet",
                  size: 0.25,
                  verdict: "fine",
                  why: "They'll call. You'll arrive at the river with three quarters of your chips and one street to use them.",
                },
                {
                  id: "half",
                  act: "bet",
                  size: 0.5,
                  verdict: "best",
                  why: "$220. Draws and good nines call. The river bet's about a pot, which is where you wanted it.",
                },
              ],
              explain:
                "Two opponents now, so half the pot is back. Weak nines are starting to feel it. The draws aren't.",
            },
            shift:
              "Your targets thinned from any nine to good nines and draws. Two people means you can charge more like it's heads-up.",
          },
          {
            id: "river",
            changes: "action",
            from: "last",
            say: "The limper folds, the station calls $220. The river's the [Ks]. Clubs missed, straights missed. She checks.",
            table: { spot: eightsHand },
            question: {
              id: "river",
              think: "choose",
              concepts: ["value-bet", "station"],
              kind: "act",
              prompt: "$880 in the middle, $660 behind. One station left.",
              options: [
                {
                  id: "check",
                  act: "check",
                  verdict: "wrong",
                  why: "She has a nine, or king-something that just got there, and she'd like to be asked.",
                },
                {
                  id: "third",
                  act: "bet",
                  size: 0.35,
                  verdict: "fine",
                  why: "She pays it. She'd have paid more, and you knew that when you sat down.",
                },
                {
                  id: "shove",
                  act: "allin",
                  verdict: "best",
                  why: "Three-quarters of the pot to someone who doesn't fold pairs. A king with a club draw behind it can't believe its luck.",
                },
              ],
              explain:
                "It's not a crowd any more, it's one person who calls. All the crowd rules are done with. Bet what she'll pay.",
            },
            shift:
              "Five people became one. On the flop you kept it small so weak hands would stay. She stayed, so now you can ask for the lot.",
          },
        ],
        lesson:
          "$80, $220, $660. No bet was odd for the pot it went into, and everything went in with a set against one pair.",
      },
    },
  ],
};

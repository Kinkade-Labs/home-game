import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";

/**
 * What a limper here calls the $16 raise with, on 9c 8h 3c: 22-TT, A2s-ATs, K9s+, Q9s+, J9s+, T8s+,
 * 97s+, 86s+, 76s, 65s, 54s, A9o-ATo, K9o+, Q9o+, J9o+, T9o, 98o. About half of it (126 combos of 237
 * when you hold ace-nine) calls $30: TT, 99, 33, 98, every nine, 77-55, A8s, T8s, 87s, 86s, JT, T7s,
 * 76s and the club draws. Every "share" and "worth" in the lesson is counted against those two lists.
 * "Worth" is one bet and then the cards turned up: C(4, k) callers, no more betting.
 */
export const aceNineFive: Spot = {
  id: "multiway.a9-five-ways",
  stack: 300,
  hero: "BTN",
  cards: "As 9d",
  villains: {
    HJ: { type: "rec" },
    CO: { type: "station" },
    SB: { type: "rec" },
    BB: { type: "rec" },
  },
  line: {
    pre: "HJ call, CO call, BTN raise 16, SB call, BB call, HJ call, CO call",
    flop: { cards: "9c 8h 3c", acts: "SB check, BB check, HJ check, CO check" },
  },
};

const aceNineFront = vary(aceNineFive, {
  id: "multiway.a9-out-front",
  hero: "SB",
  villains: { BTN: { type: "rec" }, SB: undefined },
  line: {
    pre: "HJ call, CO call, BTN call, SB raise 16, BB call, HJ call, CO call, BTN call",
    flop: { cards: "9c 8h 3c", acts: "" },
  },
});
const jackNineFive = vary(aceNineFive, { id: "multiway.j9-five-ways", cards: "Js 9s" });
const jackNineOne = vary(jackNineFive, {
  id: "multiway.j9-heads-up",
  villains: { HJ: undefined, SB: undefined, BB: undefined },
  line: {
    pre: "CO call, BTN raise 16, CO call",
    flop: { cards: "9c 8h 3c", acts: "CO check" },
  },
});
const aceNineStraighty = vary(aceNineFive, {
  id: "multiway.a9-nine-eight-seven",
  line: { flop: { cards: "9c 8h 7c", acts: "SB check, BB check, HJ check, CO check" } },
});
const queensRaised = vary(aceNineFive, {
  id: "multiway.qq-station-raises",
  cards: "Qs Qd",
  line: {
    flop: {
      cards: "9c 8h 3c",
      acts: "SB check, BB check, HJ check, CO check, BTN bet 30, SB fold, BB fold, HJ call, CO raise 100",
    },
  },
});

/** King-queen on Kd 9s 4s against two callers: 63%. */
const kingQueenFirst: Spot = {
  id: "multiway.kq-first",
  stack: 300,
  hero: "SB",
  cards: "Kh Qc",
  villains: { BTN: { type: "rec" }, CO: { type: "rec" } },
  line: {
    pre: "CO call, BTN call, SB raise 12, BB fold, CO call, BTN call",
    flop: { cards: "Kd 9s 4s", acts: "" },
  },
};

const tensFive: Spot = {
  id: "multiway.tt-low-board",
  hero: "BTN",
  cards: "Tc Td",
  villains: {
    UTG: { type: "rec" },
    HJ: { type: "station" },
    SB: { type: "rec" },
    BB: { type: "rec" },
  },
  line: {
    pre: "UTG call, HJ call, BTN raise 12, SB call, BB call, UTG call, HJ call",
    flop: { cards: "7s 5d 2s", acts: "SB check, BB check, UTG check, HJ check" },
  },
};

const kingQueenDown: Spot = {
  id: "multiway.kq-three-streets",
  stack: 300,
  hero: "BTN",
  cards: "Kd Qs",
  villains: { UTG: { type: "rec" }, CO: { type: "station" }, BB: { type: "rec" } },
  line: {
    pre: "UTG call, CO call, BTN raise 14, BB call, UTG call, CO call",
    flop: {
      cards: "Kh 8d 4c",
      acts: "BB check, UTG check, CO check, BTN bet 25, BB fold, UTG call, CO call",
    },
    turn: { card: "Ts", acts: "UTG check, CO check, BTN bet 55, UTG call, CO call" },
    river: { card: "8s", acts: "UTG check, CO check" },
  },
};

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
  title: "What's worth betting into a crowd",
  asks: "I've got top pair and four people have checked. Is that a bet?",
  summary: "Picture two calls, then look at who's still to act. The bar moves with both.",
  teaches: ["thin-value"],
  steps: [
    {
      id: "ace-nine-last",
      title: "Top pair, four checks, your turn",
      table: { spot: aceNineFive },
      blocks: [
        {
          kind: "text",
          text: "Two people limp, you make it $16 on the button with [As 9d], and nobody folds. Nobody ever folds. Five of you see [9c 8h 3c] with $80 in the middle, and it's checked all the way round.\n\nYou've got the best top pair there is. You've also got four opponents and a board with draws all over it.",
        },
        {
          kind: "question",
          question: {
            id: "ace-nine-act",
            think: "choose",
            concepts: ["thin-value", "multiway"],
            kind: "act",
            prompt: "$80 in the middle, $284 behind. Nobody acts after you.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "wrong",
                why: "“One pair, five ways, keep it small.” It sounds wise. It also deals four people a free card on a board where half the deck helps one of them.",
              },
              {
                id: "thirty",
                act: "bet",
                size: 0.35,
                verdict: "best",
                why: "Worse nines, eights, pocket pairs and draws all pay $30, and all four have just told you they weren't excited.",
              },
              {
                id: "sixty",
                act: "bet",
                size: 0.75,
                verdict: "fine",
                why: "Still better than checking. You lose the eights and the weak nines, though, and they were the ones you had beaten.",
              },
              {
                id: "huge",
                act: "bet",
                size: 2,
                verdict: "wrong",
                why: "$160 is called by sets, two pair and the monster draws. The rest goes home.",
              },
            ],
            explain:
              "Bet about $30, and if somebody raises, let it go. You may have heard that one pair isn't worth betting into a crowd. That's a good rule in some chairs, on some boards. This lesson's about which.",
          },
        },
      ],
    },
    {
      id: "picture-two-calls",
      title: "Picture two calls",
      table: { spot: jackNineFive },
      blocks: [
        {
          kind: "text",
          text: "Same seat, same flop, but now it's [Js 9s]. Still top pair. You're a big favourite against each of them, one at a time.\n\nThat's the wrong test here. You aren't playing the pot against the hands that fold. So ask this one: **if I bet and two people call, am I still happy?**",
        },
        {
          kind: "compare",
          head: ["You have", "Against all four", "Against two who call $30"],
          rows: [
            ["An even share", "20%", "33%"],
            ["[8s 8d]", "69%", "74%"],
            ["[Qs Qd]", "35%", "50%"],
            ["[As 9d]", "28%", "40%"],
            ["[Ks 9d]", "25%", "35%"],
            ["[Js 9s]", "21%", "28%"],
          ],
          note: "Your share of the pot on [9c 8h 3c] if the rest of the cards came down, against what limpers call a raise with: pairs, suited cards, big cards.",
        },
        {
          kind: "question",
          question: {
            id: "jack-nine-called",
            think: "predict",
            concepts: ["thin-value", "multiway"],
            kind: "choice",
            prompt: "You bet $30 with the jack-nine and two of them call. What have you got?",
            options: [
              {
                id: "value",
                label: "Value. I have top pair and they called with worse",
                verdict: "wrong",
                why: "Name it. An eight, a few little pairs... and then ace-nine, king-nine, a set or two, and draws that are nearly even with you.",
              },
              {
                id: "less",
                label: "Less than a fair share of a pot I just made bigger",
                verdict: "best",
                why: "28% three-handed, when an even share is 33.",
              },
              {
                id: "info",
                label: "Information. Now I know who likes this flop",
                verdict: "wrong",
                why: "$30 to learn that two people like cards.",
              },
            ],
            explain:
              "Go down the last column. The set and the queens are miles over an even share. Ace-nine clears it. King-nine is standing right on the line, and jack-nine's under. All three are top pair. The *kicker* decides, because in a crowd the hands that call you are so often the same pair.",
          },
        },
      ],
    },
    {
      id: "checking-costs",
      title: "Checking isn't free either",
      table: { spot: jackNineFive },
      blocks: [
        {
          kind: "text",
          text: "So check anything under the line? Not so fast. When you're last and you check, the hand doesn't stop. Four people get a card they'd have paid for, and some of them would have folded a hand that was about to beat you.\n\nHere's what each choice is worth in dollars. One bet of $30, or none, and then all the cards face up.",
        },
        {
          kind: "compare",
          head: ["You have", "Check", "Bet $30", "Betting makes"],
          rows: [
            ["[8s 8d]", "$55", "$96", "$41 more"],
            ["[Qs Qd]", "$28", "$51", "$23 more"],
            ["[As 9d]", "$23", "$39", "$16 more"],
            ["[Ks 9d]", "$20", "$30", "$10 more"],
            ["[Js 9s]", "$16", "$21", "$5 more"],
          ],
          note: "Last to act, half of each person's hands calling. Real hands have two more streets in them, so take a few dollars either way as nothing.",
        },
        {
          kind: "question",
          question: {
            id: "jack-nine-act",
            think: "choose",
            concepts: ["showdown-value", "multiway"],
            kind: "act",
            prompt: "Checked to you with [Js 9s]. $80.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "best",
                why: "That $5 is gone the first time somebody raises, or bets a turn you hate. Take the quiet version.",
              },
              {
                id: "third",
                act: "bet",
                size: 0.35,
                verdict: "fine",
                why: "It folds some hands with live cards, and that's worth something. You just can't be delighted by a call.",
              },
              {
                id: "big",
                act: "bet",
                size: 0.75,
                verdict: "wrong",
                why: "“Make them pay to draw.” They'll pay. So will ace-nine. At this price you're the one paying.",
              },
            ],
            explain:
              "Close, and it's meant to be. Jack-nine is where the bar *is* from the button on this board. If the turn's quiet and they all check again, a small bet looks better then: they've passed twice.",
          },
        },
      ],
    },
    {
      id: "who-is-left",
      title: "Who's still to act?",
      table: { spot: aceNineFront },
      blocks: [
        {
          kind: "text",
          text: "Back to [As 9d], and everything so far came from the best chair in the house. Now you raised those limpers from the small blind instead. Same four callers, same flop. You're *first*.\n\nYour cards are worth what they were. What you know isn't.",
        },
        {
          kind: "compare",
          head: ["", "Last, after four checks", "First, four to come"],
          rows: [
            ["Sets and two pair", "Most would have bet by now", "All still out there"],
            ["If you check", "They get a free card", "Somebody may bet for you"],
            ["If you're raised", "Fold, and it cost $30", "Fold, and it cost $30"],
            ["If you're called twice", "You speak last on the turn", "You speak first on the turn"],
          ],
        },
        {
          kind: "question",
          question: {
            id: "ace-nine-front",
            think: "choose",
            concepts: ["out-of-position", "thin-value"],
            kind: "act",
            prompt: "$80 in the middle. Three {rec|recs} and a {station}, all behind you.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "fine",
                why: "Plenty of good players would. You're hoping to get to a showdown for one small bet.",
              },
              {
                id: "thirty",
                act: "bet",
                size: 0.35,
                verdict: "best",
                why: "These four call too much and bet too little, so charge them. Once. You need a very good reason to fire again.",
              },
              {
                id: "eighty",
                act: "bet",
                size: 1,
                verdict: "wrong",
                why: "$80 with one pair, before anybody's said a word. Now the turn's a horror whatever comes.",
              },
            ],
            explain:
              "Still a bet against *this* lot, and only just. The plan behind it is thinner: one bet, fold to a raise, and check most turns if two of them call. Drop to king-nine or jack-nine and from here you simply check. From the button you had a choice.",
          },
        },
      ],
    },
    {
      id: "the-bar",
      title: "A rough bar, and what moves it",
      blocks: [
        {
          kind: "text",
          text: "Put the two ideas together: how many of them there are, and how many haven't spoken. This is the thinnest hand I'd bet for value at an ordinary table.",
        },
        {
          kind: "compare",
          head: ["Opponents", "You're last", "People still to act"],
          rows: [
            ["One", "Any top pair, some second pairs", "Top pair"],
            ["Two", "Top pair, fair kicker", "Top pair, good kicker"],
            ["Three", "Top pair, good kicker", "Top pair, best kicker"],
            ["Four or more", "Top pair, best kicker", "A big {overpair} or two pair"],
          ],
          note: "Then slide it. A quiet board, K-8-3 with no draws: come down a step. A jumpy one, J-T-8: go up one.",
        },
        {
          kind: "text",
          text: "And people move it more than anything. The bar's made out of what *calls*. If the callers would call with anything, you can bet less. That's why the ace-nine up front was a bet: a station and three recs is a step below ordinary.",
        },
        {
          kind: "question",
          question: {
            id: "nits-move-it",
            think: "predict",
            concepts: ["nit", "thin-value"],
            kind: "choice",
            prompt:
              "Same button seat, same [As 9d], four checks. But the four are {nit|nits}. What happens to the bar?",
            options: [
              {
                id: "down",
                label: "It comes down. They fold a lot, so I can bet more hands",
                verdict: "wrong",
                why: "You can *bluff* more hands. For value you need someone worse to say yes.",
              },
              {
                id: "same",
                label: "It stays. Ace-nine is ace-nine",
                verdict: "wrong",
                why: "Ace-nine is as good as whatever calls it.",
              },
              {
                id: "up",
                label: "It goes up. What calls is better",
                verdict: "best",
                why: "Pocket tens, a set, ace-nine like yours, the ace-high draw. Your $30 finds the hands you didn't want to find.",
              },
            ],
            explain:
              "Fewer calls and better ones. You might still bet here, since four nits fold a lot and there's $80 lying about, but it's become a different bet. You'd be hoping they go, and you'd stop the moment one doesn't.",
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
          head: ["On [9c 8h 3c]", "Against two who call"],
          rows: [
            ["[Ac 5c]", "41%"],
            ["[7c 6c]", "42%"],
            ["[5c 4c]", "28%"],
          ],
          note: "An even share is 33%.",
        },
        {
          kind: "text",
          text: "Ace-five has the best flush whenever a club comes, unless the board pairs too. Seven-six has a flush draw *and* a straight draw, fifteen cards. Both can bet into anybody.\n\nFive-four is a flush draw too. But with four opponents, about one time in five somebody's sitting there with two bigger clubs, and that's who puts the money in when the club lands. Check it, take the free card, and stay calm if it gets there.",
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
                why: "A little. It's not worth $30 on its own.",
              },
              {
                id: "dont",
                label: "I don't. I'm betting to make them fold",
                verdict: "wrong",
                why: "Four people on nine-eight-three? You'd need about 70% folds from each just to break even on that plan, from hands that love to call.",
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
      id: "what-if",
      title: "Change one thing",
      blocks: [
        {
          kind: "what-if",
          whatIf: {
            id: "ace-nine-what-if",
            title: "Top pair on 9-8-3",
            start: {
              table: { spot: aceNineFive },
              question: {
                id: "start",
                think: "choose",
                concepts: ["thin-value"],
                kind: "act",
                prompt: "Ace-nine on the button. Four checks. $80.",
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
                    why: "$30. Two calls would still leave you with more than your share.",
                  },
                ],
                explain: "Best kicker, last to act, and nobody's shown a thing.",
              },
            },
            twists: [
              {
                id: "straighty",
                changes: "board",
                from: "start",
                say: "Same ace-nine, same four checks. The three turns into a seven: [9c 8h 7c].",
                table: { spot: aceNineStraighty },
                question: {
                  id: "straighty",
                  think: "choose",
                  concepts: ["wet", "multiway"],
                  kind: "act",
                  prompt: "Still top pair, still the best kicker. $80.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "best",
                      why: "Take the free card yourself. You're worth about a fifth of this pot, which is what you'd get for turning up.",
                    },
                    {
                      id: "third",
                      act: "bet",
                      size: 0.35,
                      verdict: "fine",
                      why: "It isn't losing much. Expect three calls, one raise in five, and no turn card you'd enjoy.",
                    },
                    {
                      id: "big",
                      act: "bet",
                      size: 1,
                      verdict: "wrong",
                      why: "Tens, sixes, jack-ten and clubs all call $80 as well. You're building it for somebody.",
                    },
                  ],
                  explain:
                    "Jack-ten, ten-six and six-five are straights already, and anyone holding a ten or a six has eight cards to make one. Two callers used to mean an eight and a worse nine. Here it means a straight and a pair with eight outs.",
                },
                shift:
                  "Your hand's name didn't change, or your seat. What calls you did, and the bar's made of what calls you.",
              },
              {
                id: "jack-nine",
                changes: "cards",
                from: "start",
                say: "Back to [9c 8h 3c]. You've got [Js 9s].",
                table: { spot: jackNineFive },
                question: {
                  id: "jack-nine-five",
                  think: "goal",
                  concepts: ["showdown-value", "multiway"],
                  kind: "choice",
                  prompt: "Four checks to you. What do you want from this hand?",
                  options: [
                    {
                      id: "big",
                      label: "A big pot. It's top pair and they're all weak",
                      verdict: "wrong",
                      why: "They're weak until they call.",
                    },
                    {
                      id: "cheap",
                      label: "To see a showdown without paying much for it",
                      verdict: "best",
                      why: "It wins its share of small pots and hardly any big ones.",
                    },
                    {
                      id: "fold",
                      label: "Nothing. Four-way it's a fold when anyone bets",
                      verdict: "wrong",
                      why: "One small bet on a quiet turn is fine to call. It's still top pair.",
                    },
                  ],
                  explain:
                    "So check, or bet small and not mind stopping. What you can't do is bet and be hoping for company.",
                },
                shift:
                  "The four of them have exactly what they had. The worse nines that paid your ace are tied up with your jack, and the better ones are beating it.",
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
                  prompt: "Just you and the station. $35 in the middle.",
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
                      why: "$20. She folds a third of the time and pays with plenty worse the rest.",
                    },
                    {
                      id: "overbet",
                      act: "bet",
                      size: 3,
                      verdict: "wrong",
                      why: "It's top pair with a jack. Even she needs a proper hand for $105.",
                    },
                  ],
                  explain:
                    "You win about seven times in ten when she calls. It isn't a weak hand. It was in a bad crowd.",
                },
                shift:
                  "Not one of your cards moved, or the board's. Three people went home, and a hand you were nursing became a comfortable bet.",
              },
            ],
            lesson:
              "Don't ask how good your hand is. Ask what two callers would have, and whether anybody's still waiting to speak.",
          },
        },
      ],
    },
  ],
  takeaways: [
    "Before you bet into a crowd, picture two calls. Still got more than your share? Bet.",
    "Last to act, a check hands out free cards. Best top pair is a bet from there, even five ways.",
    "People still to act push the bar up a step. So does a jumpy board. Callers who call anything pull it down.",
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
              id: "kt",
              label: "[Ks Th]",
              in: "two",
              why: "Top pair, fair kicker. Two calls from a field of four is ace-king's kind of party.",
            },
            {
              id: "ak",
              label: "[Ac Kh]",
              in: "both",
              why: "Best kicker, last to act. That's the bar with four in, and you're over it.",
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
          ],
          explain:
            "Sets, the top kicker and the top draw don't care how many there are. The middling hands do. That's the part a crowd squeezes out.",
        },
      ],
    },
    {
      id: "worth-of-a-check",
      tags: { level: 1, multiway: true },
      questions: [
        {
          id: "worth-of-a-check",
          think: "predict",
          concepts: ["equity", "multiway"],
          kind: "number",
          prompt:
            "$80 in the middle, five of you. Your ace-nine wins 28% of the time if it's checked down. About how many of those dollars are yours?",
          hint: "A bit over a quarter of $80.",
          answer: 22,
          within: 2,
          unit: "$",
          explain:
            "0.28 × $80 is about $22. That's what a check is worth, near enough, before anyone starts betting at you. It's a handy way to look at it: checking isn't “losing nothing”, it's settling for $22.",
        },
      ],
    },
    {
      id: "tens-on-seven-high",
      table: { spot: tensFive },
      tags: {
        level: 1,
        players: ["rec", "station"],
        street: "flop",
        depth: "normal",
        position: "in",
        pot: "single",
        multiway: true,
      },
      questions: [
        {
          id: "two-calls",
          think: "predict",
          concepts: ["value-target", "overpair"],
          kind: "choice",
          prompt:
            "Pocket tens, five ways, four checks. If you bet and two people call, what do they usually have?",
          options: [
            {
              id: "worse",
              label: "A seven, pocket eights or sixes, a spade draw",
              verdict: "best",
              why: "There are far more of those than there are sets and seven-fives, and big pairs would have raised.",
            },
            {
              id: "over",
              label: "Two overcards that aren't ready to leave",
              verdict: "wrong",
              why: "One of them may peel. It isn't what most calls are.",
            },
            {
              id: "sets",
              label: "Sets and two pair, now that it's five ways",
              verdict: "wrong",
              why: "It happens. Those mostly bet or raise, and they've all just checked.",
            },
          ],
          explain:
            "Picture the two calls and you like what you see: about half the pot is yours, three-handed.",
        },
        {
          id: "tens-act",
          think: "choose",
          concepts: ["overpair", "free-card"],
          kind: "act",
          prompt: "$60 in the middle, $188 behind, nobody left to act.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "wrong",
              why: "Any jack, queen, king or ace on the turn is a card you gave them.",
            },
            {
              id: "half",
              act: "bet",
              size: 0.5,
              verdict: "best",
              why: "$30. Each king-jack that folds had six cards to beat you, and with four people in there's usually one about.",
            },
            {
              id: "over",
              act: "bet",
              size: 2,
              verdict: "wrong",
              why: "$120 clears out the sevens and eights that were going to pay.",
            },
          ],
          explain:
            "Tens on seven-high look better now than they ever will again. Sixteen cards bigger than a ten are waiting, and with four opponents most of them hit someone.",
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
            "$2/$5. You raised a limper with king-queen, the button and the big blind called instead, and you hit. The big blind checks. $127 in there.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "wrong",
              why: "Two opponents, top pair, second-best kicker. That's over the bar, and the button isn't sure to bet it for you.",
            },
            {
              id: "half",
              act: "bet",
              size: 0.5,
              verdict: "best",
              why: "$65. King-ten, jacks and ten-nine-type straight draws call.",
            },
            {
              id: "overbet",
              act: "bet",
              size: 2,
              verdict: "wrong",
              why: "$255 with one pair. Ace-king and king-jack say yes, a jack says no.",
            },
          ],
          explain:
            "Picture two calls: king-ten and jack-something, or a queen-ten. You're fine there. Now picture a raise from the big blind, and be ready to believe it.",
        },
      ],
    },
    {
      id: "king-queen-first",
      table: { spot: kingQueenFirst },
      tags: {
        level: 2,
        players: ["rec"],
        street: "flop",
        depth: "deep",
        position: "out",
        pot: "single",
        multiway: true,
      },
      questions: [
        {
          id: "kq-first",
          think: "choose",
          concepts: ["out-of-position", "multiway"],
          kind: "act",
          prompt:
            "$38 in the middle. You raised two limpers from the small blind and they both came. Neither has shown you a habit of betting.",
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
              why: "$15. Worse kings, nines and spades pay it. If someone raises, you can let it go for $15.",
            },
            {
              id: "overbet",
              act: "bet",
              size: 2,
              verdict: "wrong",
              why: "$75 with one pair, from the front, with the whole field still to answer.",
            },
          ],
          explain:
            "Two opponents still to act wants a good kicker, and a queen's good. Have the ending ready: a raise is goodbye, and two calls means one more small bet at most. With [Kh 9h] you'd have two pair and a very different evening. With [Kh 8h] from this seat you'd just check.",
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
            "$2/$5. Top two, five ways, two people still behind you on [Ah Jd 4s]. If you check, what happens?",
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
              size: 0.47,
              verdict: "best",
              why: "$35. Ace-nine calls, a jack calls once, and king-queen and queen-ten chase.",
            },
            {
              id: "pot",
              act: "bet",
              size: 1,
              verdict: "fine",
              why: "Stubborn aces pay $75 and you've plenty behind. You lose the jacks and the shyest aces.",
            },
            {
              id: "huge",
              act: "bet",
              size: 2.5,
              verdict: "wrong",
              why: "$190 at four people. Ace-six was going to pay you twice and now it isn't paying once.",
            },
          ],
          explain:
            "Two pair clears the bar with anyone behind you. The targets are weak aces, and weak aces have a number. Find it and stay under it.",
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
            "You bet $30 with queens, one rec calls, and the station raises to $100. What's she got?",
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
          prompt: "$70 more, with the rec still to act behind you.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "Betting them was right. So is this.",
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
            "You bet a hand that was over the bar and found the one person who had more. That's a normal way to lose $30. The bet was made against everything four people could have. The fold's made against what one of them just showed you.",
        },
      ],
    },
    {
      id: "king-queen-to-the-river",
      table: { spot: kingQueenDown },
      tags: {
        level: 3,
        players: ["rec", "station"],
        street: "river",
        depth: "deep",
        position: "in",
        pot: "single",
        multiway: true,
      },
      questions: [
        {
          id: "flop",
          at: { street: "flop", acts: 3 },
          think: "choose",
          concepts: ["value-bet", "multiway"],
          kind: "act",
          prompt: "Four of you, king-eight-four, three checks. $57 in the middle.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "wrong",
              why: "Good kicker, nobody behind you, and three people who came to call.",
            },
            {
              id: "half",
              act: "bet",
              size: 0.45,
              verdict: "best",
              why: "$25. Any king, any eight, and pockets that don't believe you.",
            },
            {
              id: "huge",
              act: "bet",
              size: 2,
              verdict: "wrong",
              why: "$115 leaves you alone with ace-king and two pair.",
            },
          ],
          explain:
            "Three opponents, last to act, second-best kicker on a dry board. Comfortably a bet.",
        },
        {
          id: "turn",
          at: { street: "turn", acts: 2 },
          think: "choose",
          concepts: ["value-target", "barrel"],
          kind: "act",
          prompt: "The rec and the station called. The turn's the [Ts], and they check. $132.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "fine",
              why: "Safe with one pair and two in. You're letting eights and worse kings off, though, and queen-jack gets to draw for nothing.",
            },
            {
              id: "half",
              act: "bet",
              size: 0.4,
              verdict: "best",
              why: "$55. King-nine, king-seven, eights and tens. Nobody's raised you yet.",
            },
            {
              id: "pot",
              act: "bet",
              size: 1.25,
              verdict: "wrong",
              why: "$165 with one pair into two callers. The kings that fold were the ones you beat.",
            },
          ],
          explain:
            "Picture two calls again, with what's *left*. Still mostly worse kings, eights and a ten. The picture's a bit less pretty than on the flop, so the bet's a smaller slice.",
        },
        {
          id: "river",
          think: "choose",
          concepts: ["thin-value", "showdown-value"],
          kind: "act",
          prompt:
            "You bet $55 and they *both* called. The river's the [8s], and they check. $297 in there, $206 behind.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "fine",
              why: "You win a nice pot a bit over half the time. Every eight just became three of a kind.",
            },
            {
              id: "small",
              act: "bet",
              size: 0.25,
              verdict: "best",
              why: "$75. Both can still have a worse king, and the station isn't folding one. If either raises, you're gone.",
            },
            {
              id: "shove",
              act: "allin",
              verdict: "wrong",
              why: "$206 folds king-seven and gets called by everyone holding an eight.",
            },
          ],
          explain:
            "The kings that called twice are still there and so are the eights, which now beat you. A small bet still gets paid by more worse hands than better ones, by a little. If the station had been a nit you'd check without thinking.",
        },
      ],
    },
  ],
};

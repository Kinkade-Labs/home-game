import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";

/**
 * The eights are counted against what a limper calls the raise with (what-bets.ts): 259 combos with
 * your eights out, of which 141 call $30 and 80 call $60. One bet and then the cards turned up is
 * worth $96 at $30 and $99 at $60; checking is worth $55. Our own bots hardly care about the size:
 * four of them make 2.1 callers at $30, 2.0 at $60 and 1.9 at $80.
 */
export const eightsFive: Spot = {
  id: "multiway.88-five-ways",
  stack: 300,
  hero: "BTN",
  cards: "8s 8d",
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

const eightsTheyCall = vary(eightsFive, {
  id: "multiway.88-they-call-anything",
  villains: {
    HJ: { type: "station", notes: "Called $25 and then $70 with bottom pair, half an hour ago." },
    CO: { type: "station" },
    SB: { type: "station" },
    BB: { type: "station", notes: "Has never asked how much it is." },
  },
});
const eightsWet = vary(eightsFive, {
  id: "multiway.88-wet-board",
  line: { flop: { cards: "Tc 9c 8h", acts: "SB check, BB check, HJ check, CO check" } },
});
const eightsShort = vary(eightsFive, { id: "multiway.88-short-stacks", stack: 100 });
const eightsDry = vary(eightsFive, {
  id: "multiway.88-dry-board",
  line: { flop: { cards: "Kc 8c 3s", acts: "SB check, BB check, HJ check, CO check" } },
});
const eightsDown = vary(eightsFive, {
  id: "multiway.88-whole-hand",
  line: {
    flop: {
      cards: "9c 8h 3c",
      acts: "SB check, BB check, HJ check, CO check, BTN bet 35, SB fold, BB fold, HJ call, CO call",
    },
    turn: { card: "2h", acts: "HJ check, CO check, BTN bet 90, HJ fold, CO call" },
    river: { card: "Ks", acts: "CO check" },
  },
});

const aceKingRaise: Spot = {
  id: "multiway.ak-raise-over-a-call",
  stack: 300,
  hero: "BTN",
  cards: "Ac Kd",
  villains: { HJ: { type: "rec" }, CO: { type: "station" }, SB: { type: "rec" } },
  line: {
    pre: "HJ call, CO call, BTN raise 15, SB call, BB fold, HJ call, CO call",
    flop: { cards: "Kh Js 5s", acts: "SB check, HJ bet 20, CO call" },
  },
};
const fivesRaise = vary(aceKingRaise, { id: "multiway.55-raise-over-a-call", cards: "5h 5d" });

const kingJackLimped: Spot = {
  id: "multiway.kj-limped-size",
  hero: "BTN",
  cards: "Kd Jc",
  villains: { HJ: { type: "rec" }, CO: { type: "station" }, BB: { type: "rec" } },
  line: {
    pre: "HJ call, CO call, BTN call, SB fold",
    flop: { cards: "Kh 8s 3d", acts: "BB check, HJ check, CO check" },
  },
};

const aceKingReraised: Spot = {
  id: "multiway.ak-reraised-three-ways",
  hero: "BTN",
  cards: "Ac Ks",
  villains: { HJ: { type: "maniac" }, CO: { type: "station" } },
  line: {
    pre: "HJ raise 10, CO call, BTN raise 45, BB fold, HJ call, CO call",
    flop: { cards: "Kd 9s 6h", acts: "HJ check, CO check" },
  },
};

export const HOW_MUCH: Lesson = {
  id: "multiway.how-much",
  title: "How much into a crowd",
  asks: "I'm betting. There are four of them. What's the number?",
  summary: "Start around a third to a half. Go up when they aren't listening to the price.",
  teaches: ["value-target"],
  steps: [
    {
      id: "size-it-first",
      title: "A set, four customers, $80",
      table: { spot: eightsFive },
      blocks: [
        {
          kind: "text",
          text: "Two limpers, you made it $16 on the button with [8s 8d], and here come all four of them. [9c 8h 3c], $80 in the middle, checked round to you.\n\nYou're betting, obviously. The question's the number. Set it before you read on, and have a reason.",
        },
        {
          kind: "question",
          question: {
            id: "eights-size",
            think: "choose",
            concepts: ["value-bet", "multiway"],
            kind: "size",
            prompt: "$80 in the middle, $284 behind.",
            from: 0.1,
            to: 2,
            bands: [
              {
                upTo: 0.24,
                verdict: "fine",
                why: "Everybody calls, which is fun. The draws are getting a present, though.",
              },
              {
                upTo: 0.8,
                verdict: "best",
                why: "$20-odd to $60. Nines, tens, clubs and straight draws say yes all the way through that. Which end depends on the people, and that's where we're going.",
              },
              {
                upTo: 1.2,
                verdict: "fine",
                why: "Good nines and draws still pay. The weak nines and little pairs, who had nearly nothing, get away.",
              },
              {
                upTo: 2,
                verdict: "wrong",
                why: "$120 is a different conversation. You keep the hands that could beat you and lose the ones that can't.",
              },
            ],
            explain:
              "That's a wide target, and it's wide on purpose. Everything from $25 to $60 makes good money here. What you want is a reason to lean one way, so let's find one.",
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
          text: "Take one of those limpers and go through what he can have. Some of it's never folding. Some of it's folding to anything. And some of it hears $30 as “sure” and $60 as “no thanks”.",
        },
        {
          kind: "question",
          question: {
            id: "thirty-or-sixty",
            think: "predict",
            concepts: ["elastic", "inelastic", "value-target"],
            kind: "sort",
            prompt: "Put each group where it goes.",
            buckets: [
              { id: "either", label: "Calls $30 or $60" },
              { id: "small", label: "Calls $30, not $60" },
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
                why: "Some of the Q-Js will chase a ten for $30. Don't build a bet around it.",
              },
            ],
            explain:
              "The middle pile is the only one your size is talking to. It's about as big as the pile that doesn't care, so doubling the bet loses you nearly half your callers. You get twice as much, half as often.",
          },
        },
        {
          kind: "callout",
          tone: "table",
          title: "They're reading dollars",
          text: "Nobody at our table thinks “ah, 38% of pot”. They limped for $2, they called $16, and now it's $30. That's a bet. $120 is “what's he got?”",
        },
      ],
    },
    {
      id: "a-tie",
      title: "On paper it's a tie. So read the room",
      table: { spot: eightsFive },
      blocks: [
        {
          kind: "text",
          text: "Add in the sets and the junk, and out of 259 hands he can hold, 141 call $30 and 80 call $60. Here's what one bet is worth against four people like that.",
        },
        {
          kind: "compare",
          head: ["", "Callers, on average", "Worth"],
          rows: [
            ["Check", "None", "$55"],
            ["Bet $30", "2.2", "$96"],
            ["Bet $60", "1.2", "$99"],
          ],
          note: "One bet, then the cards face up. Three dollars either way is nothing.",
        },
        {
          kind: "text",
          text: "So the big mistake is checking, and the size hardly matters *against people who fold like that*. The number changes when the people do.\n\n**If they listen to the price**, the small bet pulls ahead. It keeps in the weak nines and the eights, who can barely beat you, and you get to charge them again on the turn.\n\n**If they don't**, the big one wins easily. Someone who calls $60 as fast as $30 has just handed you $30.\n\nGood players argue about this. Theory says bet small into a crowd. People who play in loose rooms say the room never read the theory. They're both describing their customers.",
        },
        {
          kind: "question",
          question: {
            id: "which-room",
            think: "predict",
            concepts: ["elastic", "read"],
            kind: "choice",
            prompt: "Which of these would push you towards $60?",
            options: [
              {
                id: "folded",
                label: "Two of them folded second pair to a $50 bet last orbit",
                verdict: "wrong",
                why: "Those two have a number, and you've seen it. Stay under it.",
              },
              {
                id: "strong",
                label: "Your hand's so strong that you want the most money in",
                verdict: "wrong",
                why: "True at any size. A bigger bet that loses a caller isn't more money.",
              },
              {
                id: "called",
                label:
                  "The two limpers both called $45 on a flop an hour ago and one of them had bottom pair",
                verdict: "best",
                why: "That's how they hear $45. They'll hear $60 the same way.",
              },
            ],
            explain:
              "Look for what they've *called*, more than how strong your hand is. And when you've got nothing to go on at a loose table, lean up a little. People like ours call too much far more often than they fold too much.",
          },
        },
      ],
    },
    {
      id: "the-pot-grows-itself",
      title: "Two callers do the lifting",
      table: { spot: eightsFive },
      blocks: [
        {
          kind: "text",
          text: "“But I want his whole stack, so I have to bet big.” You do want it. You just don't need to do the lifting alone.\n\nTwo callers put in two bets. Watch what that does.",
        },
        {
          kind: "math",
          title: "A third with two callers, a half with one",
          lines: [
            { say: "A third of $80, called twice", sum: "80 + 3 * 27", is: 161, unit: "$" },
            { say: "Half of $80, called once", sum: "80 + 2 * 40", is: 160, unit: "$" },
          ],
        },
        {
          kind: "text",
          text: "The pot doubles either way. So a third into a crowd builds the same pot as a half against one person, and risks less when someone raises.\n\nCarry it on. $30 and two calls makes it $170. Bet $85 on the turn, one call, $340. You've got $169 left for the river, half the pot, which is a bet people pay without a speech. All of it goes in, and no single bet looked odd.",
        },
        {
          kind: "question",
          question: {
            id: "pot-after-two",
            think: "predict",
            concepts: ["multiway", "spr"],
            kind: "number",
            prompt:
              "$60 in the middle, four of you. You bet $20 and two people call. What's the pot on the turn?",
            answer: 120,
            within: 0,
            unit: "$",
            explain:
              "Your $20 and two more makes $60 on top of the $60. Doubled, from a third-pot bet. When you're wondering if a small bet is “enough”, count the callers.",
          },
        },
      ],
    },
    {
      id: "second-caller",
      title: "The second caller gets a discount",
      table: { spot: eightsWet },
      blocks: [
        {
          kind: "text",
          text: "Now the thing that goes *against* you. Same eights, same four people, but it comes [Tc 9c 8h].\n\nGo through them again. Ten-nine, jack-ten, queen-ten, any two clubs, any seven: they've all got a pair or a draw or both, and they call $30 and they call $60. Hardly anyone's listening. Your set is worth about half of a five-way pot, and somebody's always coming along.\n\nHere's what a flush draw needs to call, depending on who's called before him.",
        },
        {
          kind: "math",
          title: "One card, if all nine clubs are good",
          lines: [
            { say: "He gets there on the turn", sum: "9 / 47", is: 19, unit: "%" },
            {
              say: "You bet $30: the first caller needs",
              sum: "30 / (80 + 60)",
              is: 21,
              unit: "%",
            },
            { say: "The second caller needs", sum: "30 / (80 + 90)", is: 18, unit: "%" },
            { say: "You bet $60: the first needs", sum: "60 / (80 + 120)", is: 30, unit: "%" },
            { say: "The second needs", sum: "60 / (80 + 180)", is: 23, unit: "%" },
          ],
        },
        {
          kind: "text",
          text: "Each call makes the next one cheaper. At $30, a flush draw who's second to call is getting a fair price for the turn. At $60 it's paying too much for that card in either seat, and it'll pay. (With the ace of clubs and your whole stack to win afterwards, it isn't even wrong to.)\n\nIn fact it's worse for him than he thinks. One of those nine clubs is the [8c], and that gives you four eights. And if *both* callers are on clubs, they're using up each other's cards. You'd much rather face two flush draws than a flush draw and a straight draw.",
        },
        {
          kind: "question",
          question: {
            id: "wet-size",
            think: "choose",
            concepts: ["wet", "inelastic"],
            kind: "size",
            prompt: "Eights on [Tc 9c 8h], checked to you. $80 in the middle, $284 behind.",
            from: 0.2,
            to: 2.5,
            bands: [
              {
                upTo: 0.5,
                verdict: "fine",
                why: "It's a bet, at least. The draws are getting a fair price and they'll all take it.",
              },
              {
                upTo: 1.2,
                verdict: "best",
                why: "$40 to $95. They call this with pairs, draws and both. When one of them raises, slow down: there's a straight out there already.",
              },
              {
                upTo: 2.5,
                verdict: "wrong",
                why: "Now you've found the number where ten-nine folds and queen-jack doesn't.",
              },
            ],
            explain:
              "Something like $60 or $70. You're betting more *and* worrying more, because queen-jack and seven-six have you beat today.\n\nSay it's $60, two people call, and a tight player moves in for $284. Do the sum before you do anything noble. It's $224 more for a pot that'll be $768, so you need 29%. Against nothing but straights you've got about 35%, because the board can still pair. Call. If they'd also do this with pocket tens and nines, you're down to 27, and it's a fold. So what matters is whether you've ever seen them raise a set.",
          },
        },
        {
          kind: "callout",
          tone: "key",
          title: "What moves the number",
          text: "Start between a third and a half. Go up when the callers don't care about the price, because of the board or because of who they are. Your own excitement doesn't move it at all.",
        },
      ],
    },
    {
      id: "raise-over-callers",
      title: "Raising a bet and a call",
      table: { spot: aceKingRaise },
      blocks: [
        {
          kind: "text",
          text: "Somebody else starts it. You've got [Ac Kd] on [Kh Js 5s], the hijack bets $20 into $62 and the {station} calls. You're raising. To what?\n\nThe usual three times his bet is $60, and it isn't enough. The call in the middle is money too, and it gives both of them a better price to stay.",
        },
        {
          kind: "math",
          title: "Three times the bet, and one more for each caller",
          lines: [
            { say: "Three times his bet", sum: "3 * 20", is: 60, unit: "$" },
            { say: "Plus one bet for the caller", sum: "60 + 20", is: 80, unit: "$" },
            {
              say: "At $80 he needs, with $60 more to call",
              sum: "60 / (62 + 20 + 80 + 80)",
              is: 25,
              unit: "%",
            },
            {
              say: "At $60 he'd have needed, for $40",
              sum: "40 / (62 + 20 + 60 + 60)",
              is: 20,
              unit: "%",
            },
          ],
        },
        {
          kind: "question",
          question: {
            id: "ak-raise-size",
            think: "choose",
            concepts: ["value-bet", "multiway"],
            kind: "size",
            prompt: "$20 to you, $102 in the middle. Slide to the raise you'd make.",
            from: 0.16,
            to: 2,
            bands: [
              {
                upTo: 0.36,
                verdict: "fine",
                why: "They'll both stay. So will every spade, at a price it likes.",
              },
              {
                upTo: 0.95,
                verdict: "best",
                why: "$70 to $130. King-ten, queen-ten and spades call, and you've charged them properly for it.",
              },
              {
                upTo: 2,
                verdict: "wrong",
                why: "Half your stack or more with one pair. King-ten starts to think, and the hands that don't have to are the ones you're losing to.",
              },
            ],
            explain:
              "$80 is the sum, and anything round $100 is fine with a station in there. Same rule before the flop, which is why you add a few dollars for every limper.",
          },
        },
      ],
    },
    {
      id: "when-a-third-is-silly",
      title: "When the pot's the wrong size to think in thirds",
      table: { spot: kingJackLimped },
      blocks: [
        {
          kind: "text",
          text: "One more thing about fractions. They're a shortcut, and they break at both ends.\n\nHere nobody raised. You've got [Kd Jc] on [Kh 8s 3d] and there's $9 in the middle. A third of that is $3. Nobody's hand has ever changed its mind about $3.",
        },
        {
          kind: "compare",
          head: ["The pot", "Say", "What it is"],
          rows: [
            ["$9, limped", "$9 or $10", "The whole pot"],
            ["$41, one raise, four in", "$15 to $20", "Around half"],
            ["$80, big raise, five in", "$30 to $60", "A third to three quarters"],
            ["$138, re-raised, three in", "$35 to $70", "A quarter to a half"],
          ],
          note: "Read down the dollars. They grow much more slowly than the pot does.",
        },
        {
          kind: "question",
          question: {
            id: "kj-limped",
            think: "choose",
            concepts: ["value-bet", "bet-sizing-tell"],
            kind: "act",
            prompt: "Three checks to you on the button. $9 in there, $198 behind.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "wrong",
                why: "King, good kicker, three people who limped with anything. Somebody pays.",
              },
              {
                id: "three",
                act: "bet",
                size: 0.33,
                verdict: "fine",
                why: "It gets called. It got called for $3.",
              },
              {
                id: "pot",
                act: "bet",
                size: 1,
                verdict: "best",
                why: "$9. An eight or a weak king calls that without putting its drink down.",
              },
              {
                id: "forty",
                act: "bet",
                size: 5,
                verdict: "wrong",
                why: "$45 into $9 and the whole table looks up.",
              },
            ],
            explain:
              "Pick the most that a middling hand pays without a meeting, *then* look at what fraction it came to. In a tiny pot that's the whole thing. In a re-raised one it might be a quarter.",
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
            title: "Eights, five ways, how much?",
            start: {
              table: { spot: eightsFive },
              question: {
                id: "start",
                think: "choose",
                concepts: ["value-bet"],
                kind: "act",
                prompt:
                  "Three recs and a station. You've seen nothing special from any of them. $80.",
                options: [
                  {
                    id: "check",
                    act: "check",
                    verdict: "wrong",
                    why: "Nobody's left to bet for you, and four people get a card for nothing.",
                  },
                  {
                    id: "forty",
                    act: "bet",
                    size: 0.5,
                    verdict: "best",
                    why: "$40. In the middle, and you don't know enough to go to either end.",
                  },
                  {
                    id: "over",
                    act: "bet",
                    size: 2,
                    verdict: "wrong",
                    why: "$160. The weak nines were the safest money in the room, and there they go.",
                  },
                ],
                explain: "Half the pot, give or take $10, and let the callers build it.",
              },
            },
            twists: [
              {
                id: "stations",
                changes: "player",
                from: "start",
                say: "Same flop. All four of them are stations, and you've watched them call $70 with bottom pair.",
                table: { spot: eightsTheyCall },
                question: {
                  id: "stations",
                  think: "choose",
                  concepts: ["station", "inelastic"],
                  kind: "act",
                  prompt: "Four checks. $80.",
                  options: [
                    {
                      id: "small",
                      act: "bet",
                      size: 0.35,
                      verdict: "fine",
                      why: "Two of them call. Two of them would have called double.",
                    },
                    {
                      id: "big",
                      act: "bet",
                      size: 0.9,
                      verdict: "best",
                      why: "$70. You've seen that exact number work.",
                    },
                    {
                      id: "check",
                      act: "check",
                      verdict: "wrong",
                      why: "They don't bet. They're waiting to be asked.",
                    },
                  ],
                  explain:
                    "The pile that calls $30 and folds to $60 is nearly empty with these four. When nobody's listening to the price, put it up.",
                },
                shift:
                  "Your hand, the board and the pot are what they were. The tie broke because the people did.",
              },
              {
                id: "wet",
                changes: "board",
                from: "start",
                say: "Back to the ordinary four. The flop is [Tc 9c 8h].",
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
                      why: "$60. Nearly everything that calls $30 calls this.",
                    },
                  ],
                  explain:
                    "Your hand's *worse* here and the bet's bigger. It's their hands that set the price.",
                },
                shift:
                  "Ordinary people again, and still nobody's listening. This time it's the board that made them deaf.",
              },
              {
                id: "short",
                changes: "depth",
                from: "start",
                say: "[9c 8h 3c] again, ordinary four. But everybody sat down with $100.",
                table: { spot: eightsShort },
                question: {
                  id: "short-eights",
                  think: "choose",
                  concepts: ["spr", "value-bet"],
                  kind: "act",
                  prompt: "$80 in the middle and $84 behind.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "wrong",
                      why: "One pot-sized bet left and you've let the draws have a look first.",
                    },
                    {
                      id: "forty",
                      act: "bet",
                      size: 0.5,
                      verdict: "best",
                      why: "$40 keeps the weak nines, and the last $44 goes in on the turn with nobody noticing.",
                    },
                    {
                      id: "shove",
                      act: "allin",
                      verdict: "fine",
                      why: "$84 gets called by the good nines and the draws, and it's no worse than $40 by more than a dollar or two. Nice and simple.",
                    },
                  ],
                  explain:
                    "With one bet left the exact size stops mattering much. It's all going in. The only way to get this wrong is to wait.",
                },
                shift:
                  "The flop bet's the same $40. What's gone is the turn and river plan: there's one more bet, and then you're looking at each other's cards.",
              },
            ],
            lesson:
              "The set never changed. The number went up for the people, up for the board, and stopped mattering when the stacks ran out.",
          },
        },
      ],
    },
  ],
  takeaways: [
    "Into a crowd, start between a third and a half. Two callers do the rest of the building.",
    "Go bigger when they aren't listening to the price: people who call anything, or a jumpy board, where each caller also gives the next one a discount.",
    "Raising over a bet: three times it, plus one for each caller.",
    "Think of a dollar number a middling hand pays, then check the fraction.",
  ],
  drills: [
    {
      id: "dry-board-size",
      table: { spot: eightsDry },
      tags: {
        level: 1,
        players: ["rec", "station"],
        street: "flop",
        depth: "deep",
        position: "in",
        pot: "single",
        multiway: true,
      },
      questions: [
        {
          id: "who-calls",
          think: "predict",
          concepts: ["value-target", "dry"],
          kind: "pick",
          prompt:
            "Eights again, five ways, checked to you. This time it's [Kc 8c 3s]. Which of these pay you $35 but not $80?",
          options: [
            {
              id: "tens",
              label: "[Th Td]",
              right: true,
              why: "One king out there. One call to see if you mean it.",
            },
            {
              id: "kq",
              label: "[Kd Qd]",
              right: false,
              why: "Top pair, good kicker. It pays both.",
            },
            {
              id: "k6",
              label: "[Kh 6h]",
              right: true,
              why: "A king, and it knows which king.",
            },
            {
              id: "nut",
              label: "[Ac 5c]",
              right: false,
              why: "The best draw is coming whatever you charge.",
            },
          ],
          explain:
            "There's a big listening pile on this board: weak kings and pairs in the pocket. There are only a few draws to hurry you.",
        },
        {
          id: "dry-board-size",
          think: "choose",
          concepts: ["elastic", "dry"],
          kind: "size",
          prompt: "How much? $80 in the middle.",
          from: 0.15,
          to: 2,
          bands: [
            {
              upTo: 0.24,
              verdict: "fine",
              why: "It'll be called. You can get a little more than that from a king.",
            },
            {
              upTo: 0.6,
              verdict: "best",
              why: "$20 to $50. A king calls, and so does a pocket pair that thinks you're at it.",
            },
            {
              upTo: 1.1,
              verdict: "fine",
              why: "The good kings and the clubs pay. You've lost the nines and tens in the pocket.",
            },
            {
              upTo: 2,
              verdict: "wrong",
              why: "Only the clubs and king-queen are left, and you had four people to sell to.",
            },
          ],
          explain:
            "Hardly anything catches you, so keep the customers. If you know these four and they don't fold kings, top of that range.",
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
            "$30 for a pot of 90 + 30 + 30 + 30 = $180, so 17%. He gets there about 19% of the time on the next card, if all nine are good and nobody else holds two of them. The caller in front of him turned your bet into a fair price. If the board has draws and you've got two callers coming, start higher.",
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
      id: "fives-raise",
      table: { spot: fivesRaise },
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
          id: "raise-math",
          think: "predict",
          concepts: ["multiway"],
          kind: "number",
          prompt:
            "A set of fives. $20 bet, one call, and you want to raise. Three times the bet and one more for the caller comes to…",
          answer: 80,
          within: 0,
          unit: "$",
          explain: "3 × $20 is $60, and $20 more for the station. $80.",
        },
        {
          id: "fives-act",
          think: "choose",
          concepts: ["value-bet", "wet"],
          kind: "act",
          prompt: "Spades, straights and kings about. $102 in the middle, $20 to you.",
          options: [
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "Two people like this flop and a third of the deck changes it. Charge them while it's $20.",
            },
            {
              id: "small",
              act: "raise",
              size: 0.18,
              verdict: "fine",
              why: "$40 is twice his bet. They all call it, the spades for a song.",
            },
            {
              id: "right",
              act: "raise",
              size: 0.6,
              verdict: "best",
              why: "$95. A bit over the sum, because the board's jumpy and the station's in.",
            },
          ],
          explain:
            "The sum gives you the floor. A wet board or a caller who doesn't look at the number is a reason to go over it. If it folds them both now and then, you've still won $102.",
        },
      ],
    },
    {
      id: "same-pot-new-people",
      tags: { level: 1, multiway: true },
      questions: [
        {
          id: "same-pot-new-people",
          think: "predict",
          concepts: ["elastic", "read"],
          kind: "sort",
          prompt:
            "You've got a big hand on a quiet flop, $60 in the middle, two or three callers likely. Bet $20 or $45?",
          buckets: [
            { id: "small", label: "Nearer $20" },
            { id: "big", label: "Nearer $45" },
          ],
          items: [
            {
              id: "sigh",
              label: "One of them always sighs and folds to anything over $30",
              in: "small",
              why: "He's told you his number. Out loud.",
            },
            {
              id: "third-pair",
              label: "Both blinds have called two streets with third pair tonight",
              in: "big",
            },
            {
              id: "stuck",
              label: "The two in the pot are both stuck and ordering another round",
              in: "big",
              why: "Not a night for folding.",
            },
            {
              id: "nits",
              label: "Two careful players who limped to see a cheap flop",
              in: "small",
              why: "They'll pay a little to find out. They won't pay a lot.",
            },
            {
              id: "friend",
              label: "Your oldest friend, who has never once let you have a pot",
              in: "big",
              why: "Every table has one. Bless them.",
            },
          ],
          explain:
            "Nothing in there about your hand. It's all about how they hear a number, and you find that out by watching pots you're not in.",
        },
      ],
    },
    {
      id: "reraised-three-ways",
      table: { spot: aceKingReraised },
      tags: {
        level: 2,
        players: ["maniac", "station"],
        street: "flop",
        depth: "normal",
        position: "in",
        pot: "3bet",
        multiway: true,
      },
      questions: [
        {
          id: "how-much-left",
          think: "goal",
          concepts: ["spr"],
          kind: "choice",
          prompt:
            "You re-raised with ace-king, they both came, and you've hit. $138 in the middle, $155 behind. What does the size have to do here?",
          options: [
            {
              id: "protect",
              label: "Push them off their draws while I'm ahead",
              verdict: "wrong",
              why: "King-nine-six, no flush draw. There's a straight draw or two. They aren't the reason to bet.",
            },
            {
              id: "leave",
              label: "Get the rest in over two easy bets, with worse hands still along",
              verdict: "best",
              why: "$155 into a $138 pot takes care of itself. Any two sensible bets and it's all in.",
            },
            {
              id: "now",
              label: "Get it all in now, before something bad comes",
              verdict: "wrong",
              why: "It folds the nines and the tens, and they were paying.",
            },
          ],
          explain:
            "The stacks are short next to the pot, so the size doesn't have to build anything. It only has to keep people in.",
        },
        {
          id: "ak-size",
          think: "choose",
          concepts: ["value-bet", "multiway"],
          kind: "act",
          prompt: "They both check. $138.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "wrong",
              why: "The maniac might bet. The station won't, and she's half your income here.",
            },
            {
              id: "small",
              act: "bet",
              size: 0.35,
              verdict: "best",
              why: "$50. King-ten, nines, tens and stubbornness all call, and there's $105 left for one more bet.",
            },
            {
              id: "shove",
              act: "allin",
              verdict: "fine",
              why: "Kings call $155 and so does she, now and then. You lose the hands with two outs, who were the best ones to have along.",
            },
          ],
          explain:
            "A third of a big pot is a big bet. $50 is the most anybody's put in on a flop all night, and it's still only a third.",
        },
      ],
    },
    {
      id: "eights-to-the-river",
      table: { spot: eightsDown },
      tags: {
        level: 3,
        players: ["rec", "station"],
        street: "river",
        depth: "deep",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "flop",
          at: { street: "flop", acts: 4 },
          think: "predict",
          concepts: ["value-target"],
          kind: "choice",
          prompt: "Say you bet $35 into $80. How many callers are you planning for?",
          options: [
            {
              id: "none",
              label: "None. It'll probably get through",
              verdict: "wrong",
              why: "Four people who came along for $16. It gets through about one time in twenty.",
            },
            {
              id: "two",
              label: "Two, give or take",
              verdict: "best",
              why: "About half of each person's hands can stand $35, and there are four of them.",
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
        {
          id: "turn",
          at: { street: "turn", acts: 2 },
          think: "choose",
          concepts: ["value-bet", "barrel"],
          kind: "act",
          prompt:
            "Two it is: the first limper and the station. The turn's the [2h] and they both check. $185, and you've $249 behind.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "wrong",
              why: "They've paid for draws and nines, and the deuce missed all of them. Charge again.",
            },
            {
              id: "small",
              act: "bet",
              size: 0.2,
              verdict: "fine",
              why: "They'll call. You'll reach the river with most of your chips and one street to use them.",
            },
            {
              id: "half",
              act: "bet",
              size: 0.5,
              verdict: "best",
              why: "$95 or so. Draws and good nines call, and the river bet comes out under half the pot.",
            },
          ],
          explain:
            "Two opponents now, so half the pot is back. Weak nines are starting to feel it. The draws aren't.",
        },
        {
          id: "river",
          think: "choose",
          concepts: ["value-bet", "station"],
          kind: "act",
          prompt:
            "You made it $90. The limper folded, the station called. The river's the [Ks]: clubs missed, straights missed. She checks. $365 in the middle, $159 behind.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "wrong",
              why: "She has a nine, or king-something that just got there, and she'd like to be asked.",
            },
            {
              id: "small",
              act: "bet",
              size: 0.2,
              verdict: "fine",
              why: "She pays it. She'd have paid the rest with nearly the same hands.",
            },
            {
              id: "shove",
              act: "allin",
              verdict: "best",
              why: "Less than half the pot, to someone who doesn't fold pairs. A king with a club draw behind it can't believe its luck.",
            },
          ],
          explain:
            "It's not a crowd any more, it's one person who calls. $35, $90, $159. No bet was odd for the pot it went into, and everything went in with a set against one pair.",
        },
      ],
    },
    {
      id: "say-your-number",
      table: { spot: eightsFive },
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
          id: "say-your-number",
          think: "choose",
          concepts: ["elastic", "value-target"],
          kind: "say",
          prompt:
            "Your eights, your four opponents. Talk yourself to a number out loud, as if somebody'd asked you why not $20 more.",
          model:
            "I want nines, eights and clubs in, and I'd like two of them. Forty dollars gets a yes from all of those. At sixty I start to lose jack-nine and pocket sixes, unless these are people who don't look. The hijack folded to a big bet earlier, so I'll stay at forty. If it had come ten-nine-eight I'd make it sixty and not care.",
          points: [
            "You named the hands you want to call",
            "You said which of them drop out if you go higher",
            "You used something you've seen one of these people do",
            "You said what would change the number",
          ],
          explain:
            "If the only reason you can find is “a third's standard”, you haven't looked at them yet.",
        },
      ],
    },
  ],
};

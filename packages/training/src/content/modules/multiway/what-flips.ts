import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";

/**
 * The ranges behind the numbers here. A rec's call of an early raise: 22-JJ, A2s+, K5s+, Q7s+, J7s+,
 * T7s+, 97s+, 86s+, 75s+, 65s, 54s, A7o+ (half of A6o-A2o), KTo+, QTo+, JTo, K9o. The big blind reg:
 * 22-99, A2s-AJs, K5s+, Q7s+, J7s+, T7s+, 96s+, 85s+, 75s+, 64s+, 53s+, A8o+, K9o+, Q9o+, J9o+, T9o.
 */
export const aceKingFour: Spot = {
  id: "multiway.ak-four-ways",
  stack: 300,
  hero: "UTG",
  cards: "As Kd",
  villains: {
    CO: { type: "rec" },
    BTN: { type: "rec" },
    BB: { type: "reg" },
  },
  line: {
    pre: "UTG raise 12, CO call, BTN call, BB call",
    flop: { cards: "9d 5s 2d", acts: "BB check" },
  },
};

const aceKingHeadsUp = vary(aceKingFour, {
  id: "multiway.ak-heads-up",
  villains: { CO: undefined, BTN: undefined },
  line: { pre: "UTG raise 12, BB call" },
});
const acesFour = vary(aceKingFour, { id: "multiway.aa-four-ways", cards: "Ah Ac" });
const aceKingLed = vary(aceKingFour, {
  id: "multiway.ak-bet-into",
  line: { flop: { cards: "9d 5s 2d", acts: "BB bet 17" } },
});

/**
 * A rec's bet here is mostly a king or a big pair, and sevens have 14% against it, 10% with one
 * caller and 9% with both (our bots' ranges).
 */
const sevensPrice: Spot = {
  id: "multiway.77-good-price",
  hero: "BB",
  cards: "7h 7c",
  villains: { HJ: { type: "rec" }, CO: { type: "rec" }, BTN: { type: "station" } },
  line: {
    pre: "HJ raise 10, CO call, BTN call, BB call",
    flop: { cards: "Ks 9d 4c", acts: "BB check, HJ bet 25, CO call, BTN call" },
  },
};

const smallLead: Spot = {
  id: "multiway.small-bet-into-three",
  stack: 300,
  hero: "BB",
  cards: "8s 7s",
  villains: { SB: { type: "rec" }, HJ: { type: "reg" }, BTN: { type: "rec" } },
  line: {
    pre: "HJ raise 10, BTN call, SB call, BB call",
    flop: { cards: "Qh 8d 4c", acts: "SB bet 12" },
  },
};

const queenJackOne: Spot = {
  id: "multiway.qj-ace-high-one",
  stack: 300,
  hero: "HJ",
  cards: "Qs Js",
  villains: { BB: { type: "rec" } },
  line: {
    pre: "HJ raise 10, BB call",
    flop: { cards: "Ah 7d 2c", acts: "BB check" },
  },
};
const queenJackThree = vary(queenJackOne, {
  id: "multiway.qj-ace-high-three",
  villains: { CO: { type: "rec" }, BTN: { type: "rec" } },
  line: { pre: "HJ raise 10, CO call, BTN call, BB call" },
});
const aceKingThree = vary(queenJackThree, { id: "multiway.ak-ace-high-three", cards: "As Kh" });

const aceTenField: Spot = {
  id: "multiway.at-field-of-five",
  stack: 300,
  hero: "CO",
  cards: "As Tc",
  villains: {
    UTG: { type: "rec" },
    HJ: { type: "rec" },
    BB: { type: "station" },
    SB: { type: "rec" },
  },
  line: {
    pre: "UTG call, HJ call, CO raise 14, SB call, BB call, UTG call, HJ call",
    flop: { cards: "Th 9h 8s", acts: "SB check, BB check, UTG bet 40, HJ call" },
  },
};

const aceQueenLed: Spot = {
  id: "multiway.aq-small-lead",
  stack: 300,
  hero: "BTN",
  cards: "Ad Qd",
  villains: { HJ: { type: "rec" }, CO: { type: "rec" }, BB: { type: "rec" } },
  line: {
    pre: "HJ call, CO call, BTN raise 16, BB call, HJ call, CO call",
    flop: { cards: "Qc 7s 4h", acts: "BB bet 20, HJ fold, CO fold" },
  },
};

const tenNineLast: Spot = {
  id: "multiway.t9-second-pair",
  stack: 300,
  hero: "BTN",
  cards: "Ts 9s",
  villains: { UTG: { type: "rec" }, HJ: { type: "station" }, BB: { type: "rec" } },
  line: {
    pre: "UTG raise 10, HJ call, BTN call, BB call",
    flop: { cards: "Kh Td 4c", acts: "BB check, UTG check, HJ check" },
  },
};

const aceQueenHand: Spot = {
  id: "multiway.aq-three-streets",
  stack: 300,
  hero: "HJ",
  cards: "As Qc",
  villains: {
    CO: { type: "station" },
    BB: {
      type: "rec",
      notes: "Plays every other hand. This would be his first raise after a flop.",
    },
  },
  line: {
    pre: "HJ raise 12, CO call, BB call",
    flop: { cards: "Ad 8h 3c", acts: "BB check, HJ bet 15, CO call, BB call" },
    turn: { card: "5s", acts: "BB check, HJ bet 45, CO call, BB raise 150" },
  },
};

export const WHAT_FLIPS: Lesson = {
  id: "multiway.what-flips",
  title: "What a third player changes",
  asks: "Does what I know still work with three of us?",
  summary: "Which reads survive a crowd, which turn over, and why top pair shrinks.",
  teaches: ["multiway"],
  steps: [
    {
      id: "four-of-you",
      title: "Ace-king, and three people who missed too",
      table: { spot: aceKingFour },
      blocks: [
        {
          kind: "text",
          text: "You raise [As Kd] to $12 from under the gun. Two {rec|recs} call, then the {reg} in the big blind. Four of you, $49 in the middle, and the flop is [9d 5s 2d].\n\nThe big blind checks. One on one you'd slide out a small bet here without thinking about it, and you'd be right to. So do that?",
        },
        {
          kind: "question",
          question: {
            id: "ak-first-move",
            think: "choose",
            concepts: ["multiway", "c-bet"],
            kind: "act",
            prompt: "Big blind checked. The two recs are still behind you.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "best",
                why: "You have ace-high in front of three people. If they all check too, you've got a free look at up to six cards that pair you.",
              },
              {
                id: "third",
                act: "bet",
                size: 0.33,
                verdict: "wrong",
                why: "This is the reflex. $16 has to get through all three, and the ones who call have a pair or a draw. You're building a pot for them.",
              },
              {
                id: "two-thirds",
                act: "bet",
                size: 0.67,
                verdict: "wrong",
                why: "A few more folds for twice the money, and when somebody does call you've paid $35 to find out you have ace-high.",
              },
            ],
            explain:
              "Check. Nobody worse is excited to call and too many people have to fold. For a bet to be right you'd need them gone about two times in three *each*, and nine-five-deuce doesn't miss people quite that often. The next screen has the sum.",
          },
        },
      ],
    },
    {
      id: "folds-multiply",
      title: "Everybody has to fold",
      table: { spot: aceKingFour },
      blocks: [
        {
          kind: "text",
          text: "Take the hands a rec calls $12 with: small pairs, suited cards, any two face cards, most aces. On [9d 5s 2d] about six in ten of those have no pair and no real draw. Say all of those fold to $16 and nothing else does.\n\nAgainst one of them that's a lovely bet. Now watch.",
        },
        {
          kind: "math",
          title: "$16 into $49 as a bluff",
          lines: [
            { say: "It breaks even if everyone folds", sum: "16 / (49 + 16)", is: 25, unit: "%" },
            { say: "One person: folds six in ten", sum: "0.6", is: 60, unit: "%" },
            { say: "Two people both fold", sum: "0.6 ^ 2", is: 36, unit: "%" },
            { say: "Three people all fold", sum: "0.6 ^ 3", is: 22, unit: "%" },
          ],
        },
        {
          kind: "text",
          text: "Sixty down to 22, and your cards didn't move. The bet that printed money against one person now loses a little against three. That's before anybody gets curious with ace-queen.\n\n“But I can still hit when they call.” You can, and you can hit the same ace or king by checking, without the $16.\n\nThis is the big one. Folds **multiply**, so they run out fast.",
        },
        {
          kind: "question",
          question: {
            id: "both-fold",
            think: "predict",
            concepts: ["multiway", "fold-equity"],
            kind: "number",
            prompt:
              "A different hand, two people in. You reckon each of them folds to your bet 70% of the time. How often do they both fold?",
            hint: "Seven-tenths of seven-tenths.",
            answer: 49,
            within: 2,
            unit: "%",
            explain:
              "0.7 × 0.7 = 49%. Two people who are each *likely* to fold are a coin flip together. A half-pot bluff needs 33%, so this one's still fine. Add a third person like them and you're down to 34%. That clears it by a hair, and only if you're right about all three.",
          },
        },
      ],
    },
    {
      id: "your-share",
      title: "What ace-king is worth now",
      table: { spot: aceKingFour },
      blocks: [
        {
          kind: "text",
          text: "Folding them out is hard. What if you just have the best hand? Here's your share of the pot if all the cards came down with no more betting, against one, two and three people with those calling hands.",
        },
        {
          kind: "compare",
          head: ["On 9-5-2", "vs one", "vs two", "vs three"],
          rows: [
            ["An even share", "50%", "33%", "25%"],
            ["[As Kd]", "58%", "36%", "24%"],
            ["[Ah Ac]", "85%", "72%", "60%"],
          ],
          note: "Counted against the hands people really call a raise with, not random cards.",
        },
        {
          kind: "text",
          text: "Against one, ace-king is a small favourite with nothing at all, because they missed too. Against three it's worth about a quarter of the pot, which is what you'd get for showing up. Somebody has a pair. You just don't know who.\n\nAces drop as well, but look where they land: still more than twice an even share. Big hands get *more* valuable in a crowd, since there's more money coming in behind them. Hands that win by everyone else missing are the ones that collapse.",
        },
        {
          kind: "question",
          question: {
            id: "checks-through",
            think: "goal",
            concepts: ["free-card", "multiway"],
            prompt:
              "You check, and it goes check, check. The turn's coming for free. How do you feel?",
            kind: "choice",
            options: [
              {
                id: "chance",
                label: "Annoyed. They were weak and I let them off",
                verdict: "wrong",
                why: "You find out they were weak by watching them check. Before that, three people had about a four in five chance of someone holding something.",
              },
              {
                id: "scared",
                label: "Worried. Now they can all catch up with me",
                verdict: "wrong",
                why: "Catch up with what? You have ace-high. You're the one who's catching up.",
              },
              {
                id: "good",
                label: "Pleased. I get to see a card with a hand that needs one",
                verdict: "best",
                why: "There are six aces and kings left. One of them usually gives you the best hand, and it cost nothing to look.",
              },
            ],
            explain:
              "A {free-card|free card} helps whoever's behind, and with ace-king in a crowd that's usually you. You also learned something for nothing: three people had a chance to bet and didn't. The turn is a better place to have a think.",
          },
        },
      ],
    },
    {
      id: "top-pair-shrinks",
      title: "Top pair isn't one hand",
      blocks: [
        {
          kind: "text",
          text: "So how about when you hit? Here's top pair in front of one to four callers. Same kinds of hands against you each time. All that changes is how many of them there are, and the board.",
        },
        {
          kind: "compare",
          head: ["You have", "1", "2", "3", "4"],
          rows: [
            ["[Ks Qs] on [Kh 8d 3c]", "84%", "72%", "62%", "54%"],
            ["[Ks Qs] on [Kh Jh 9c]", "74%", "56%", "44%", "34%"],
            ["[As Tc] on [Th 9h 8s]", "62%", "40%", "27%", "19%"],
          ],
          note: "Your share of the pot against 1 to 4 callers. An even share is 50, 33, 25 and 20.",
        },
        {
          kind: "text",
          text: "On king-eight-three, king-queen is still the boss of a five-way pot. On ten-nine-eight, ace-ten is worth a *little less than a fifth* against four people. It has the same name, top pair top kicker, and it's an ordinary seat at a raffle.\n\nThat's the bar moving. You aren't up against four {range|ranges} one at a time. You're up against the best hand in all of them put together, and a wet board gives four people a lot of ways to have it.",
        },
        {
          kind: "callout",
          tone: "key",
          title: "Drop it one notch per person",
          text: "A rough way to feel it: with each extra player, treat your hand as one step worse than its name. Top pair plays like second pair with a couple of extra people in, sooner if the board's wet. Sets and better keep their name.",
        },
        {
          kind: "question",
          question: {
            id: "which-shrinks",
            think: "read",
            concepts: ["multiway", "wet"],
            kind: "choice",
            prompt: "Four callers. Which of these lost the most from having company?",
            options: [
              {
                id: "ak",
                label: "[Ad Kc] on [Ah 7s 2c]",
                verdict: "wrong",
                why: "It loses some, but what beats it is a couple of sets and the odd ace-seven, and there's nothing to draw to.",
              },
              {
                id: "a9",
                label: "[As 9c] on [9h 8h 6d]",
                verdict: "best",
                why: "Straights, two pairs, pair-plus-draws and flush draws, and four people to be dealt them.",
              },
              {
                id: "set",
                label: "[7h 7d] on [Kc 7s 4d]",
                verdict: "wrong",
                why: "This one likes company. More people means more kings to pay it.",
              },
            ],
            explain:
              "Ask what a normal hand needs to beat you, and how many people get a go at having it. Ace-nine there can be beaten now and outdrawn by almost anything. The set just has more customers.",
          },
        },
      ],
    },
    {
      id: "good-price",
      title: "The price got better. So did their hands",
      table: { spot: sevensPrice },
      blocks: [
        {
          kind: "text",
          text: "Here's the one that gets everybody. You're in the big blind with [7h 7c] on [Ks 9d 4c]. The raiser bets $25 and two people call before it gets to you. You close the betting, and there's $116 out there for your $25.\n\n“I have to call, look at the pot.” Do you?",
        },
        {
          kind: "math",
          title: "What you need, and what you've got",
          lines: [
            { say: "The pot, with their three $25s in", sum: "41 + 75", is: 116, unit: "$" },
            { say: "So your $25 needs to win", sum: "25 / (116 + 25)", is: 18, unit: "%" },
            { say: "One card to hit one of two sevens", sum: "2 / 47", is: 4, unit: "%" },
          ],
        },
        {
          kind: "compare",
          head: ["$25 to call, against", "You need", "You have"],
          rows: [
            ["The bettor", "27%", "14%"],
            ["The bettor and one caller", "22%", "10%"],
            ["All three of them", "18%", "9%"],
          ],
          note: "Your share if the rest of the cards came down with no more betting.",
        },
        {
          kind: "question",
          question: {
            id: "sevens-price",
            think: "choose",
            concepts: ["pot-odds", "multiway"],
            kind: "act",
            prompt: "$25 to you. $116 in the middle.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "best",
                why: "A bet into three people and two calls. Somebody has a king, somebody else has a nine, and sevens aren't winning this without help.",
              },
              {
                id: "call",
                act: "call",
                verdict: "wrong",
                why: "You need 18% and you've got about half that. And you'd have to fold to the next bet anyway, unless the turn's a seven.",
              },
              {
                id: "raise",
                act: "raise",
                size: 0.8,
                verdict: "wrong",
                why: "Three people who've each just put in $25 aren't going to fold together so that you can have a pot with sevens.",
              },
            ],
            explain:
              "Read down the table. Each caller knocks a few points off what you need *and* off what you've got, so the gap never closes. It only looks better because the pot's bigger.\n\n“But if I hit the seven I get paid.” You hit it one time in 23. To make $25 back on that alone you'd have to win nearly $600 each time. If you had [4h 4d] here, you'd love every one of those calls.",
          },
        },
      ],
    },
    {
      id: "small-bet",
      title: "A small bet that isn't small",
      table: { spot: smallLead },
      blocks: [
        {
          kind: "text",
          text: "Four of you see [Qh 8d 4c]. The small blind, a rec, bets $12 into $40. There are three people still to act, and one of them raised before the flop.\n\nHeads-up you'd raise an eyebrow at $12 and probably raise the bet too.",
        },
        {
          kind: "question",
          question: {
            id: "what-is-twelve",
            think: "read",
            concepts: ["stab", "multiway"],
            kind: "choice",
            prompt: "What's this $12 most like?",
            options: [
              {
                id: "cheap-steal",
                label: "A cheap try at the pot with not much, like it usually is",
                verdict: "wrong",
                why: "It's a cheap try when one fold wins it. Here it needs three folds, and most people can feel that even if they've never done the sum.",
              },
              {
                id: "monster",
                label: "A set or two pair, sized to keep all three of you in",
                verdict: "wrong",
                why: "It happens. There are only a handful of {combo|combos} of those, though, and a lot more queens.",
              },
              {
                id: "pair",
                label: "A real pair, often the queen, that would like to know where it is",
                verdict: "best",
                why: "They're betting into the raiser and two others. People with nothing look at three opponents and check.",
              },
            ],
            explain:
              "Small is weak heads-up because it only has to beat one person's patience. Into three it has to get through everybody, so they usually have something. It's still a small bet from a rec, so think queen or a decent pair before you think set. Heads-up your [8s 7s] could raise this. Here it's a grumpy call at best, with two more people still to hear from.",
          },
        },
        {
          kind: "callout",
          tone: "table",
          title: "What it sounds like",
          text: "Heads-up, $12 says “you don't have it either, right?” Four-handed, $12 says “I have a queen. Does anyone mind?”",
        },
      ],
    },
    {
      id: "does-it-travel",
      title: "Which of your reads still work?",
      blocks: [
        {
          kind: "text",
          text: "You've got a head full of reads by now, and nearly all of them were learned one on one. Don't throw them out. Test each one with a single question: **did this depend on there being only one of them?**\n\n“She calls with any pair” is about her. Put six people in the pot and she still calls with any pair. “My call ends the betting” was about the seat behind you being empty, and now it isn't.",
        },
        {
          kind: "question",
          question: {
            id: "travels-or-flips",
            think: "read",
            concepts: ["multiway", "read"],
            kind: "sort",
            prompt: "Three of you in the pot. Which of these can you still lean on?",
            buckets: [
              { id: "travels", label: "Still true" },
              { id: "flips", label: "Needed one opponent" },
            ],
            items: [
              {
                id: "check-no-top-pair",
                label: "She checked, so she hasn't got top pair",
                in: "flips",
                why: "Weak top pairs bet into one person and check in front of two.",
              },
              {
                id: "no-river-bluffs",
                label: "He doesn't bluff rivers",
                in: "travels",
                why: "If anything he does it less with an audience.",
              },
              {
                id: "call-ends",
                label: "If I call, I see the next card",
                in: "flips",
                why: "Not with someone behind you who can raise.",
              },
              {
                id: "ace-high-good",
                label: "Ace-high is good here a lot",
                in: "flips",
                why: "Good against one missed hand. Three people rarely all miss.",
              },
              {
                id: "small-weak",
                label: "A small bet means they're weak",
                in: "flips",
                why: "It was cheap because one fold won it. Now it needs two.",
              },
              {
                id: "raise-two-pair",
                label: "His flop raise is two pair or better",
                in: "travels",
                why: "And a raise into several people is, if anything, a bit stronger.",
              },
              {
                id: "calls-pairs",
                label: "She calls with any pair",
                in: "travels",
                why: "That's her. It's still her with somebody else in the pot.",
              },
            ],
            explain:
              "The ones about a person came along. The ones that were quietly about *there being only one person* turned over. And even a read that travels isn't enough by itself now: knowing he folds too much is no help if she's sitting next to him.",
          },
        },
        {
          kind: "callout",
          tone: "trap",
          title: "“But the solver bets here”",
          text: "The charts and solver answers you've seen are nearly all for two people. People have made a rough start on three-way pots. Five ways with two stations in it, nobody at our table has solved, whatever they tell you. “That's the standard bet” is usually a heads-up answer to a question you weren't asked.",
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
            id: "ak-crowd",
            title: "Ace-king on 9-5-2",
            start: {
              table: { spot: aceKingFour },
              question: {
                id: "start",
                think: "choose",
                concepts: ["multiway"],
                kind: "act",
                prompt: "Back to where we started. Two recs behind you, $49 in the middle.",
                options: [
                  {
                    id: "check",
                    act: "check",
                    verdict: "best",
                    why: "Three people to get through, and a free card is worth a lot to you.",
                  },
                  {
                    id: "third",
                    act: "bet",
                    size: 0.33,
                    verdict: "wrong",
                    why: "It needs 25% and gets about 22, and it's worse than that when someone raises.",
                  },
                ],
                explain: "Same as before: check, and see what they do with it.",
              },
            },
            twists: [
              {
                id: "just-the-reg",
                changes: "players",
                from: "start",
                say: "The two recs fold before the flop. It's you and the big blind, and there's $25 in there.",
                table: { spot: aceKingHeadsUp },
                question: {
                  id: "heads-up",
                  think: "choose",
                  concepts: ["c-bet", "heads-up"],
                  kind: "act",
                  prompt: "He checks.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "fine",
                      why: "Not a mistake. You just leave behind all the times he'd have folded.",
                    },
                    {
                      id: "third",
                      act: "bet",
                      size: 0.33,
                      verdict: "best",
                      why: "$8 to win $25. About half his hands have nothing and go away, and you're behind most of the ones that don't.",
                    },
                    {
                      id: "pot",
                      act: "bet",
                      size: 1,
                      verdict: "wrong",
                      why: "The hands that fold to $25 mostly fold to $8 too. The nines call either one.",
                    },
                  ],
                  explain:
                    "A quarter of the time is all $8 needs, and about half his hands have no pair and no draw. One person has to fold, once.",
                },
                shift:
                  "His hands are the same as they were in the four-way pot. So are yours. What moved is how many people have to say no.",
              },
              {
                id: "aces",
                changes: "cards",
                from: "start",
                say: "Everyone's back in. This time you've got [Ah Ac].",
                table: { spot: acesFour },
                question: {
                  id: "aces",
                  think: "choose",
                  concepts: ["value-bet", "multiway"],
                  kind: "act",
                  prompt: "Big blind checks to you. $49, three opponents.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "fine",
                      why: "Good if you're sure someone bets. Two recs on a low board might just take the free card.",
                    },
                    {
                      id: "half",
                      act: "bet",
                      size: 0.5,
                      verdict: "best",
                      why: "Nines, small pairs that don't believe you, and diamonds all pay $25, and there are three people to have them.",
                    },
                    {
                      id: "double",
                      act: "bet",
                      size: 2,
                      verdict: "wrong",
                      why: "$100 folds most of the hands you were hoping would call and keeps the sets.",
                    },
                  ],
                  explain:
                    "The crowd that ruined ace-king is good for aces. You need *callers*, and now you've got three chances at one. You're worth about 60% of this pot against all three.",
                },
                shift:
                  "The number of people is exactly the same as at the start. Your goal flipped: ace-king needed everyone to fold, aces need someone not to.",
              },
              {
                id: "he-bets",
                changes: "action",
                from: "start",
                say: "Ace-king again. This time the big blind doesn't check. He bets $17 into the three of you.",
                table: { spot: aceKingLed },
                question: {
                  id: "he-bets",
                  think: "choose",
                  concepts: ["multiway", "pot-odds"],
                  kind: "act",
                  prompt: "$17 to call into $66. The recs still act after you.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "best",
                      why: "He bet into the raiser and two callers. That's a nine or better most of the time, and you may not be the last to pay.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "fine",
                      why: "Close, on the price alone: you need about 20% and have about 18. But there are two people left who can call and share your outs, or raise and take your $17.",
                    },
                    {
                      id: "raise",
                      act: "raise",
                      size: 0.8,
                      verdict: "wrong",
                      why: "Representing something, sure. He has a hand he liked enough to bet into three people.",
                    },
                  ],
                  explain:
                    "Heads-up against a small bet you'd call once with two {overcard|overcards} and a couple of backdoors. Here you're in the middle, and the bettor has more than usual. With both recs still in you're down to about 18%, a shade under the price before anyone raises.",
                },
                shift:
                  "You didn't put money in at the start and you still don't. The reason changed, though. Then it was “too many people to fold out”. Now it's “he told me he's got something, and two people haven't spoken”.",
              },
            ],
            lesson:
              "Count heads before you look at your hand. The count decides whether you're hoping for folds or for calls, and that decides nearly everything else.",
          },
        },
      ],
    },
  ],
  takeaways: [
    "Folds multiply. Two people at 70% is a coin flip; three is one in three.",
    "Before you use a read in a crowd, ask whether it depended on there being only one of them.",
    "Each caller improves your price and weakens your hand. The hand usually loses that race.",
    "Big hands want company. Hands that win when everyone misses want one opponent.",
  ],
  drills: [
    {
      id: "three-folds",
      tags: { level: 1, multiway: true },
      questions: [
        {
          id: "three-folds",
          think: "predict",
          concepts: ["fold-equity", "multiway"],
          kind: "number",
          prompt:
            "Three opponents, and each folds 70% of the time. You bet. How often does nobody call?",
          hint: "Two of them is 49%. Then take seven-tenths of that.",
          answer: 34,
          within: 2,
          unit: "%",
          explain:
            "0.7 × 0.7 × 0.7 = 34%. Each of them looks like someone you can bluff. The three of them together call you two times in three.",
        },
      ],
    },
    {
      id: "travels-again",
      tags: { level: 1, multiway: true },
      questions: [
        {
          id: "travels-again",
          think: "read",
          concepts: ["read", "multiway"],
          kind: "sort",
          prompt: "You learned these heads-up. Now four of you see the flop.",
          buckets: [
            { id: "keep", label: "Keep it" },
            { id: "drop", label: "Think again" },
          ],
          items: [
            { id: "nit-raise", label: "The nit's raise is a set", in: "keep" },
            {
              id: "size-same",
              label: "He'll call $60 as fast as $30",
              in: "keep",
              why: "It's how he hears a number. The extra people don't change his ears.",
            },
            {
              id: "one-stab",
              label: "One bet usually takes it",
              in: "drop",
              why: "One bet usually takes it *from one person*.",
            },
            {
              id: "check-weak",
              label: "They checked to me, so they're weak",
              in: "drop",
              why: "Good hands check in front of a crowd more than they do in front of you alone.",
            },
            {
              id: "maniac-bets",
              label: "The maniac bets when it's checked to him",
              in: "keep",
              why: "He might slow down a touch with five in. He'll still bet more than anybody else would.",
            },
            {
              id: "lead-junk",
              label: "That little lead is junk",
              in: "drop",
              why: "One on one, maybe. Into three people it's usually a pair.",
            },
          ],
          explain:
            "If the sentence is about what a person does with a hand, keep it. If it only worked because there was one fold to get, think again.",
        },
      ],
    },
    {
      id: "queen-jack-run",
      tags: { level: 2, players: ["rec"], street: "flop", position: "in", pot: "single" },
      questions: [],
      whatIf: {
        id: "queen-jack",
        title: "Queen-jack on A-7-2",
        start: {
          table: { spot: queenJackOne },
          question: {
            id: "one",
            think: "choose",
            concepts: ["c-bet", "break-even"],
            kind: "act",
            prompt: "$1/$2. You raised, one rec called, and he checks. $21 in the middle.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "fine",
                why: "Safe. You give up a pot you'd often have been handed.",
              },
              {
                id: "half",
                act: "bet",
                size: 0.5,
                verdict: "best",
                why: "Ace-high and dry. Over half of what he calls with has no pair here, and your queen-high isn't winning by checking.",
              },
              {
                id: "pot",
                act: "bet",
                size: 1.5,
                verdict: "wrong",
                why: "His aces call this and his nothing was already folding for half the pot.",
              },
            ],
            explain:
              "You need him gone about one time in three, and he has nothing about half the time. Queen-high can't win any other way.",
          },
        },
        twists: [
          {
            id: "two-more",
            changes: "players",
            from: "start",
            say: "The cutoff and the button came along too. $41 in the middle, and both of them act after you.",
            table: { spot: queenJackThree },
            question: {
              id: "three",
              think: "choose",
              concepts: ["multiway", "fold-equity"],
              kind: "act",
              prompt: "The big blind checks.",
              options: [
                {
                  id: "check",
                  act: "check",
                  verdict: "best",
                  why: "With three of them, somebody has at least a pair about nine times in ten.",
                },
                {
                  id: "half",
                  act: "bet",
                  size: 0.5,
                  verdict: "wrong",
                  why: "Half of a half of a half is about one in eight. It needed one in three.",
                },
                {
                  id: "pot",
                  act: "bet",
                  size: 1,
                  verdict: "wrong",
                  why: "An ace doesn't fold for $40 any more than it does for $20.",
                },
              ],
              explain:
                "Your story is as good as it was a minute ago. There are just three people reading it, and about seven times in ten one of them has the ace.",
            },
            shift:
              "The board, your hand and your story all stayed put. The number of folds you need went from one to three.",
          },
          {
            id: "ace-king",
            changes: "cards",
            from: "last",
            say: "Same three people. Now you've got [As Kh].",
            table: { spot: aceKingThree },
            question: {
              id: "ace-king",
              think: "choose",
              concepts: ["value-bet", "value-target"],
              kind: "act",
              prompt: "The big blind checks to you again.",
              options: [
                {
                  id: "check",
                  act: "check",
                  verdict: "wrong",
                  why: "The board's too quiet for anyone to bet for you, and all those worse aces were about to pay.",
                },
                {
                  id: "third",
                  act: "bet",
                  size: 0.4,
                  verdict: "best",
                  why: "Every worse ace calls. So does pocket nines, once, to be sure.",
                },
                {
                  id: "overbet",
                  act: "bet",
                  size: 1.5,
                  verdict: "wrong",
                  why: "$60 into $41 gets ace-jack thinking. You want it to call without thinking.",
                },
              ],
              explain:
                "The ace that made queen-jack hopeless is the ace that pays ace-king. In a crowd, bet the hands that want to be called.",
            },
            shift:
              "What they have is exactly what it was. You've gone from hoping nobody has an ace to hoping two people do.",
          },
        ],
        lesson:
          "One opponent: a bet can win because they missed. Three opponents: a bet wins because someone hit, and you hit better.",
      },
    },
    {
      id: "aq-hears-a-small-bet",
      table: { spot: aceQueenLed },
      tags: {
        level: 2,
        players: ["rec"],
        street: "flop",
        depth: "deep",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "whats-he-got",
          think: "read",
          concepts: ["donk-bet", "range"],
          kind: "choice",
          prompt:
            "Four of you saw the flop. The big blind bet $20 into $65, into three people, and the two in between folded. What's he most likely got?",
          options: [
            {
              id: "queen",
              label: "A queen, or a pair like 9-9 that hopes it's good",
              verdict: "best",
              why: "He bet when he had three people to worry about. That's a pair.",
            },
            {
              id: "nothing",
              label: "Not much. It's under a third of the pot",
              verdict: "wrong",
              why: "It was under a third of the pot *into three people*. Two of them folding since doesn't change what he had when he bet.",
            },
            {
              id: "set",
              label: "Sevens or fours, hoping for a raise",
              verdict: "wrong",
              why: "Six combos between them. There are far more queens and middle pairs.",
            },
          ],
          explain:
            "Judge a bet by how many people were in when it was made. He looked at three opponents and put chips in, so give him a pair. One that wanted a cheap answer.",
        },
        {
          id: "now-you",
          think: "choose",
          concepts: ["value-bet", "value-target"],
          kind: "act",
          prompt: "Now it's just you and him. $20 to call, $85 in the middle.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "wrong",
              why: "Top pair, top kicker, against a hand that's mostly worse queens and smaller pairs.",
            },
            {
              id: "call",
              act: "call",
              verdict: "fine",
              why: "Keeps in his nines and eights. You miss a street from K-Q and Q-J, who'd have called more.",
            },
            {
              id: "raise",
              act: "raise",
              size: 0.5,
              verdict: "best",
              why: "He's got a real pair and you've got the best one. Worse queens call this and it's only you two now.",
            },
          ],
          explain:
            "A stronger bet than usual is good news when your hand beats what it's strong *with*. He has queens; you have the best queen. With [Qs 9s] you'd just call.",
        },
      ],
    },
    {
      id: "best-pair-worst-board",
      table: { spot: aceTenField },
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
          id: "what-is-it-worth",
          think: "read",
          concepts: ["multiway", "wet"],
          kind: "choice",
          prompt:
            "Five of you on [Th 9h 8s]. A rec bets $40 into $70 and another one calls. How strong is your top pair, top kicker?",
          options: [
            {
              id: "strong",
              label: "Strong. They need two pair to be ahead",
              verdict: "wrong",
              why: "True, and queen-jack, seven-six, ten-nine, ten-eight and nine-eight are all sitting right there on this board.",
            },
            {
              id: "best-now",
              label: "Best right now, so make the draws pay",
              verdict: "wrong",
              why: "Two people have put $40 in on this flop. Assuming both of them are drawing is a hope, not a read.",
            },
            {
              id: "middling",
              label: "A middling hand that a lot of theirs beat or are about to",
              verdict: "best",
              why: "Straights, two pairs, sets, and tens with a draw attached. They've got hands you can beat too, just not enough.",
            },
          ],
          explain:
            "Against the hands people bet and call $40 with here, ace-ten is worth about 15% three-handed. On ten-six-two you'd be thrilled with it.",
        },
        {
          id: "at-act",
          think: "choose",
          concepts: ["multiway", "pot-odds"],
          kind: "act",
          prompt: "$40 to you. $150 in the middle, and the blinds have checked but aren't gone.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "You need 21% and have around 15, with a turn card coming that you'll mostly hate.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "Any heart, seven, jack or queen on the turn and you're guessing. You'd be paying for a worse version of this decision.",
            },
            {
              id: "raise",
              act: "allin",
              verdict: "wrong",
              why: "Straights and sets call. The draws that call aren't far behind you. Almost nobody worse gives you their stack.",
            },
          ],
          explain:
            "Folding top-top feels daft for about four seconds. If one maniac had bet and everyone else had gone home, you'd be calling.",
        },
      ],
    },
    {
      id: "second-pair-last",
      table: { spot: tenNineLast },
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
          id: "second-pair-last",
          think: "choose",
          concepts: ["showdown-value", "multiway"],
          kind: "act",
          prompt: "Four of you, king-high flop, and all three check to you on the button.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "best",
              why: "Second pair wants a cheap showdown. Take the card, and see who wakes up on the turn.",
            },
            {
              id: "half",
              act: "bet",
              size: 0.5,
              verdict: "wrong",
              why: "Heads-up this is a decent little bet. Here it folds the hands you beat, and the station calls with the king she was too shy to bet.",
            },
            {
              id: "big",
              act: "bet",
              size: 1,
              verdict: "wrong",
              why: "If all three fold, you've won $41 you were often going to win. When one doesn't, you're in a big pot with a pair of tens.",
            },
          ],
          explain:
            "Three checks in front of a crowd don't rule out a king. Weak kings check here all the time. With one opponent who'd have bet a king, a small bet for value makes sense.",
        },
      ],
    },
    {
      id: "each-of-them",
      tags: { level: 3, multiway: true },
      questions: [
        {
          id: "each-of-them",
          think: "predict",
          concepts: ["break-even", "multiway"],
          kind: "choice",
          prompt:
            "You bluff $50 into $100, so it has to work a third of the time. There are three opponents. Roughly how often does *each* of them have to fold?",
          options: [
            {
              id: "third",
              label: "About a third",
              verdict: "wrong",
              why: "That's how often they *all* have to. If each folds a third, all three fold about one time in 27.",
            },
            {
              id: "half",
              label: "About half",
              verdict: "wrong",
              why: "A half of a half of a half is one in eight.",
            },
            {
              id: "seventy",
              label: "About 70%",
              verdict: "best",
              why: "0.7 × 0.7 × 0.7 is 34%. That gets you there with nothing to spare.",
            },
            {
              id: "ninety",
              label: "About 90%",
              verdict: "wrong",
              why: "That'd be nice, but you don't need it. 90% each is 73% together.",
            },
          ],
          explain:
            "Seven in ten each is the shortcut when they're much alike. When they aren't, multiply what you've got: 90%, 90% and 50% comes to about 40%, and that still works.\n\nOne person sinks it alone when they fold less often than the whole bet needs. Here that's a third. If a station folds a quarter of the time, the other two can fold every hand and you're still losing.",
        },
      ],
    },
    {
      id: "aq-three-streets",
      tags: {
        level: 2,
        players: ["station", "rec"],
        street: "flop",
        depth: "deep",
        position: "middle",
        pot: "single",
        multiway: true,
      },
      questions: [],
      whatIf: {
        id: "aq-hand",
        title: "A good ace, street by street",
        start: {
          table: { spot: aceQueenHand, at: { street: "flop", acts: 1 } },
          question: {
            id: "flop",
            think: "choose",
            concepts: ["value-bet", "multiway"],
            kind: "act",
            prompt:
              "Three of you. The big blind checks. The station is behind you. $37 in the middle.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "wrong",
                why: "Nobody's betting this board for you, and both of them call with worse aces.",
              },
              {
                id: "smallish",
                act: "bet",
                size: 0.4,
                verdict: "best",
                why: "Worse aces and eights call, twice if you're lucky. Top pair, good kicker is a proper value bet three-handed.",
              },
              {
                id: "pot",
                act: "bet",
                size: 1.2,
                verdict: "fine",
                why: "The station might not notice the difference. The big blind's eights will.",
              },
            ],
            explain:
              "Two opponents, dry board, second-best kicker there is. It's above the bar. You want both of them along with worse.",
          },
        },
        twists: [
          {
            id: "turn",
            changes: "action",
            next: true,
            from: "last",
            say: "They both call your $15. The turn is the [5s] and the big blind checks again. $82 in there.",
            table: { spot: aceQueenHand, at: { street: "turn", acts: 1 } },
            question: {
              id: "turn",
              think: "choose",
              concepts: ["barrel", "value-target"],
              kind: "act",
              prompt: "Go again?",
              options: [
                {
                  id: "check",
                  act: "check",
                  verdict: "fine",
                  why: "Keeps the pot small with one pair. It also lets the station off, and she's the one who pays.",
                },
                {
                  id: "half",
                  act: "bet",
                  size: 0.55,
                  verdict: "best",
                  why: "Worse aces are still there and so are eights. $45 is a number they both know how to call.",
                },
                {
                  id: "shove",
                  act: "allin",
                  verdict: "wrong",
                  why: "$273 into $82. Whoever calls that has ace-eight.",
                },
              ],
              explain:
                "The five changed nothing you'd worry about. Two callers and no raise says worse aces, eights and stubbornness.",
            },
            shift:
              "One more street, same two people, same reason to bet: they still have worse aces.",
          },
          {
            id: "raised",
            changes: "action",
            from: "last",
            say: "You bet $45, the station calls, and the big blind makes it $150.",
            table: { spot: aceQueenHand },
            question: {
              id: "raised",
              think: "choose",
              concepts: ["multiway", "read"],
              kind: "act",
              prompt: "$105 more to you. The station still has cards.",
              options: [
                {
                  id: "fold",
                  act: "fold",
                  verdict: "best",
                  why: "He check-raised into a bettor *and* a caller. Nobody's hand gets better when two people are waiting for it.",
                },
                {
                  id: "call",
                  act: "call",
                  verdict: "wrong",
                  why: "You'd be calling to beat a bluff, from someone raising for the first time tonight, into a player who doesn't fold.",
                },
                {
                  id: "shove",
                  act: "allin",
                  verdict: "wrong",
                  why: "Ace-eight, eights, threes and fives say thank you.",
                },
              ],
              explain:
                "He knows the station's there. A bluff has to get through her, and he's watched her call all night. That leaves two pair and sets. Your hand went from a value bet to a fold in one action, and that's fine.",
            },
            shift:
              "Until now you were reading two people who called. This is one person raising *two* people, which is about as strong as a turn gets.",
          },
        ],
        lesson:
          "Bet top pair into a small crowd while they're calling. Let it go when somebody raises through everybody.",
      },
    },
    {
      id: "why-not-bet-ak",
      table: { spot: aceKingFour },
      tags: {
        level: 1,
        players: ["rec", "reg"],
        street: "flop",
        depth: "deep",
        position: "middle",
        pot: "single",
        multiway: true,
      },
      questions: [
        {
          id: "say-ak",
          think: "predict",
          concepts: ["multiway"],
          kind: "say",
          prompt:
            "A friend says, “I raised, so I have to bet that.” Talk them out of it, without using a percentage.",
          model:
            "You've got ace-high and there are three of them. For a bet to win it now, all three have to have missed and all three have to let go. The ones who call have a pair, so you've built a pot you're losing. Check. If they all check, you get a free go at an ace or a king, and that's usually the best hand.",
          points: [
            "All three have to fold, not just one",
            "The hands that call are ahead of ace-high",
            "Checking has a job: a free look at an ace or a king",
            "It'd be different with only the big blind in",
          ],
          explain:
            "If you can explain it to them you'll remember it next Friday when it's your chips and your habit.",
        },
      ],
    },
  ],
};

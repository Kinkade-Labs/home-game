import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";
import { jacks, jacksKing, jacksNit, jacksRed, jacksSeen, jacksSmall } from "./spots";

const tensRec: Spot = {
  id: "facing-bets.ace-ten-rec-river",
  hero: "BTN",
  cards: "Ah Th",
  villains: {
    HJ: {
      type: "rec",
      notes: "Bets when they've got it.",
    },
  },
  line: {
    pre: "HJ raise 10, BTN call",
    flop: { cards: "Tc 7s 3d", acts: "HJ bet 15, BTN call" },
    turn: { card: "8h", acts: "HJ bet 35, BTN call" },
    river: { card: "2s", acts: "HJ allin" },
  },
};
const jackTenReg: Spot = {
  id: "facing-bets.jack-ten-reg-river",
  hero: "BB",
  cards: "Jc Tc",
  villains: {
    BTN: {
      type: "reg",
      notes: "Bets draws on flops and turns. You haven't seen what happens when one misses.",
    },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Js 9s 4d", acts: "BB check, BTN bet 12, BB call" },
    turn: { card: "2h", acts: "BB check, BTN bet 30, BB call" },
    river: { card: "3c", acts: "BB check, BTN bet 45" },
  },
};
const threeBetReg: Spot = {
  id: "facing-bets.ace-queen-three-bet-pot",
  stack: 300,
  hero: "HJ",
  cards: "Ac Qc",
  villains: {
    BTN: {
      type: "reg",
      notes: "Happy to bluff a flop and a turn. The rivers you've seen were real.",
    },
  },
  line: {
    pre: "HJ raise 10, BTN raise 32, HJ call",
    flop: { cards: "Ad 9s 4c", acts: "HJ check, BTN bet 22, HJ call" },
    turn: { card: "6h", acts: "HJ check, BTN bet 55, HJ call" },
    river: { card: "2d", acts: "HJ check, BTN bet 145" },
  },
};
const acesStation: Spot = {
  id: "facing-bets.aces-station-forty",
  stack: 300,
  hero: "CO",
  cards: "Ah Ac",
  villains: {
    BB: {
      type: "station",
      notes: "Calls and calls. First bet they've made in an hour and a half.",
    },
  },
  line: {
    pre: "CO raise 10, BB call",
    flop: { cards: "Jd Td 9s", acts: "BB check, CO bet 20, BB call" },
    turn: { card: "8c", acts: "BB check, CO bet 45, BB call" },
    river: { card: "3h", acts: "BB bet 40" },
  },
};
const aceJackTwo: Spot = {
  id: "facing-bets.ace-jack-two-people",
  hero: "BTN",
  cards: "Ac Jd",
  villains: { CO: { type: "maniac", notes: "Bets all three streets with whatever they've got." } },
  line: {
    pre: "CO raise 10, BTN call",
    flop: { cards: "Jh 8h 4s", acts: "CO bet 15, BTN call" },
    turn: { card: "2d", acts: "CO bet 35, BTN call" },
    river: { card: "2c", acts: "CO bet 80" },
  },
};
const aceJackTwoNit = vary(aceJackTwo, {
  id: "facing-bets.ace-jack-two-people-nit",
  villains: {
    CO: { type: "nit", notes: "Checks one pair on the river." },
  },
});
const cheapLook: Spot = {
  id: "facing-bets.eights-cheap-look",
  hero: "BB",
  cards: "8c 8h",
  villains: {
    BTN: {
      type: "unknown",
      notes: "Regular face, new to you. You'll be playing with them every Thursday.",
    },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Kd 6d 3s", acts: "BB check, BTN bet 10, BB call" },
    turn: { card: "2c", acts: "BB check, BTN check" },
    river: { card: "9h", acts: "BB check, BTN bet 12" },
  },
};

export const priceAndTheGuess: Lesson = {
  id: "facing-bets.price-and-the-guess",
  title: "Price it, then find the guess",
  asks: "It's close. What decides it?",
  summary: "Count both sides, read the price, then name the one thing you're guessing.",
  teaches: ["pot-odds", "bluff-catcher"],
  steps: [
    {
      id: "two-columns",
      title: "Jacks, and $700",
      table: { spot: jacks },
      blocks: [
        {
          kind: "text",
          text: "$2/$5, nine-handed. You open jacks, a {reg} makes it $70, you call. The flop's [7d 6d 4h]. You've called $50 and then $150, because plenty of regs fire ace-king twice on a board like this. The river pairs the deuce. They push $700 into $547.\n\nStart with two columns: what beats you, and what doesn't. The answer can wait.",
        },
        {
          kind: "question",
          question: {
            id: "columns",
            think: "read",
            concepts: ["3-bet", "combo"],
            kind: "sort",
            prompt:
              "They re-raised an early opener, which they do with queens or better and ace-king. Which side is each on?",
            buckets: [
              { id: "theirs", label: "Beats jacks" },
              { id: "yours", label: "Loses to jacks" },
            ],
            items: [
              { id: "aces-kings", label: "A-A and K-K", hands: "AA, KK", in: "theirs" },
              { id: "queens", label: "Q-Q", hands: "QQ", in: "theirs" },
              {
                id: "aks",
                label: "A-K suited",
                hands: "AKs",
                in: "yours",
                why: "Four of them. One, the diamonds, had a draw.",
              },
              { id: "ako", label: "A-K offsuit", hands: "AKo", in: "yours" },
            ],
            explain:
              "18 beat you and 16 don't. That's the full list of what they *re-raised with*. It isn't yet a list of what they *shove* with, and the gap between those two is the whole hand.",
          },
        },
      ],
    },
    {
      id: "cards-move-hands",
      title: "Hands change sides",
      table: { spot: jacksKing },
      blocks: [
        {
          kind: "text",
          text: "Before the price, one thing people miss about those columns. They aren't fixed.\n\nSuppose the river had been the [Kh] and not the [2s]. Same person, same $700, same jacks. Nobody's done anything different. The card did it.",
        },
        {
          kind: "question",
          question: {
            id: "king-river",
            think: "read",
            concepts: ["scare-card", "combo"],
            kind: "choice",
            prompt: "What did the king do to your column of 16 ace-kings?",
            options: [
              {
                id: "fewer",
                label: "Took a few out: there's one less king to go round",
                verdict: "wrong",
                why: "It does that, to 12. Then look at what the 12 have now.",
              },
              {
                id: "moved",
                label: "Moved all of it to theirs",
                verdict: "best",
                why: "Every ace-king just made a pair of kings.",
              },
              {
                id: "nothing",
                label: "Nothing. They're still betting the same hands",
                verdict: "wrong",
                why: "They may be. You're no longer beating them.",
              },
            ],
            explain:
              "A river card doesn't only add hands that beat you. It takes the same hands *off your side*. That's why a card that finishes a draw hurts twice: the bluffs you were counting on are the hands that just got there. Count after the card, not before.",
          },
        },
      ],
    },
    {
      id: "the-bar",
      title: "What the price asks for",
      table: { spot: jacks },
      blocks: [
        {
          kind: "math",
          title: "$700 to win $1,247",
          lines: [
            { say: "The pot once you've called", sum: "1247 + 700", is: 1947, unit: "$" },
            { say: "So you have to be good", sum: "700 / 1947", is: 36, unit: "%" },
            { say: "Hands you beat, for each one that beats you", sum: "36 / 64", is: 0.56 },
          ],
        },
        {
          kind: "text",
          text: "Read the last line like this: a bit more than one hand you beat for every two that beat you. It's easier to use than a percentage, since you've just been counting hands.",
        },
        {
          kind: "question",
          question: {
            id: "how-many-needed",
            think: "predict",
            concepts: ["pot-odds", "combo"],
            kind: "number",
            prompt:
              "Aces, kings and queens are 18 combos. About how many ace-kings does this person have to be shoving for a call to break even?",
            hint: "A bit more than half of 18.",
            answer: 10,
            within: 1,
            unit: "combos",
            explain:
              "10 against 18 is 10 ÷ 28, about 36%. There are 16 ace-kings in the deck for them. So ten is level and eleven makes money: they have to shove roughly **two in three** of their ace-kings.",
          },
        },
        {
          kind: "callout",
          tone: "table",
          title: "Three to remember",
          text: "Half the pot: one hand you beat for every three that beat you. Full pot: one for every two. Twice the pot: two for every three. In between, guess in between.",
        },
      ],
    },
    {
      id: "how-many-ace-kings",
      title: "“They could have ace-king”",
      table: { spot: jacks },
      blocks: [
        {
          kind: "text",
          text: "They could. The question is how many of the sixteen are still betting, and it takes more than people think.",
        },
        {
          kind: "compare",
          head: ["Ace-kings they shove", "Hands you beat", "You win"],
          rows: [
            ["None", "0 against 18", "0%"],
            ["Only the diamonds", "1 against 18", "5%"],
            ["The suited ones", "4 against 18", "18%"],
            ["Half", "8 against 18", "31%"],
            ["All of them", "16 against 18", "47%"],
          ],
          note: "You need 36%.",
        },
        {
          kind: "text",
          text: "Look at the second row. “They might have had the diamond draw” is true, and it's worth five points. Being able to name *a* bluff doesn't get you there. You need somebody who fires ace-king whatever the suits, more often than not.",
        },
      ],
    },
    {
      id: "not-reasons",
      title: "Two things that aren't reasons",
      blocks: [
        {
          kind: "text",
          text: "This is about where people stop counting and start talking.\n\n**“I'm getting a good price.”** The price says how high the bar is. It has no idea whether you clear it. Three to one against somebody who has it every time is three to one on losing.\n\n**“I don't believe them.”** Fine. How much don't you believe them? You need 36%. If the feeling can't be turned into a number of ace-kings, it's a feeling.",
        },
        {
          kind: "question",
          question: {
            id: "useful-sentences",
            think: "read",
            concepts: ["pot-odds", "read"],
            kind: "sort",
            prompt: "You're facing the $700. Which of these could actually move the answer?",
            buckets: [
              { id: "moves", label: "Changes a column" },
              { id: "noise", label: "Changes nothing" },
            ],
            items: [
              {
                id: "ak-turn",
                label: "“They check ace-king on the turn”",
                in: "moves",
                why: "That empties your side.",
              },
              {
                id: "in-deep",
                label: "“I've already put in $270”",
                in: "noise",
                why: "It's in the pot. It's in the $1,247 already.",
              },
              {
                id: "queens",
                label: "“They only call with queens before the flop”",
                in: "moves",
                why: "Now it's 12 against you, and you need seven, not ten.",
              },
              {
                id: "overpair",
                label: "“It's an overpair on a low board”",
                in: "noise",
                why: "So is every hand that beats you.",
              },
              {
                id: "fast",
                label: "“They shoved really fast”",
                in: "noise",
                why: "Unless you've seen them do it before and know which hand it was.",
              },
              {
                id: "seen-ak",
                label: "“They checked ace-king on the river last week”",
                in: "moves",
              },
            ],
            explain:
              "The useful ones are all about which hands they'd do this with. The rest are about you, your cards or the mood.",
          },
        },
      ],
    },
    {
      id: "turn-it-round",
      title: "Turn each piece round",
      table: { spot: jacks },
      blocks: [
        {
          kind: "text",
          text: "When it comes out close, people go looking for a tiebreaker: a blocker, a twitch, a coin. Don't. Go back over the pieces and ask of each one, *what if I've got this wrong?* Usually only one of them would change your answer.",
        },
        {
          kind: "compare",
          head: ["The piece", "How sure are you?", "If it's wrong…"],
          rows: [
            ["The price is 36%", "It's arithmetic", "It isn't"],
            ["Aces, kings, queens: 18", "Nearly certain", "Take out queens: you need 7, not 10"],
            ["They have 16 ace-kings", "Nearly certain", "Even with 12, you'd need most of them"],
            ["They'd **shove** ace-king here", "A guess about a person", "Yes: call. No: fold"],
          ],
        },
        {
          kind: "question",
          question: {
            id: "load-bearing",
            think: "read",
            concepts: ["read", "underbluff"],
            kind: "choice",
            prompt: "So what's this whole $700 resting on?",
            options: [
              {
                id: "queens",
                label: "Whether they re-raise queens before the flop",
                verdict: "wrong",
                why: "It moves the bar a little. If they never shove ace-king it doesn't matter either way.",
              },
              {
                id: "ak",
                label: "Whether this person shoves ace-king after missing twice",
                verdict: "best",
                why: "Turn that one round and the answer turns with it.",
              },
              {
                id: "diamonds",
                label: "Whether the diamond draw missed",
                verdict: "wrong",
                why: "It did. You can see it. And it's one combo.",
              },
            ],
            explain:
              "The cards are face up, and the price is a sum. Queens can matter at the edge: eight ace-kings is a call against 12 and a fold against 18. But first you need the eight. That nearly always leaves one sentence about a person holding up the decision. Find it, and the hand isn't close any more. It's a yes or a no you happen not to know yet.",
          },
        },
      ],
    },
    {
      id: "say-the-sentence",
      title: "Say the sentence",
      table: { spot: jacks },
      blocks: [
        {
          kind: "thinking",
          lines: [
            { think: "read", text: "18 big pairs. Up to 16 ace-kings, if they're still going." },
            { think: "goal", text: "I win this when they have ace-king, and at no other time." },
            {
              think: "predict",
              text: "If I call I need ten or eleven of those ace-kings to be shoving. Or, the same thing from the other end: more than one in three of these shoves has to be ace-king.",
            },
            {
              think: "choose",
              text: "“More than one in three of this person's shoves here is ace-king.” Do I believe it? I've never seen one, and most people have given up on ace-king by now. Fold.",
            },
          ],
        },
        {
          kind: "question",
          question: {
            id: "jacks-move",
            think: "choose",
            concepts: ["reg", "bluff-catcher"],
            kind: "act",
            prompt: "You've never seen this reg shove a river. $700 to call.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "best",
                why: "You need two ace-kings in three to still be going, and nothing you know about this person says so.",
              },
              {
                id: "call",
                act: "call",
                verdict: "fine",
                why: "Some regs really do shove this much ace-king. You'd be paying $700 to find out whether you've met one.",
              },
            ],
            explain:
              "Sixteen ace-kings *exist* for anybody who re-raises. That's a fact about the deck. How many get shoved is a fact about a person, and when you don't have it you borrow the room's. The room mostly checks ace-king here.\n\nSo now you know what to watch for. Each time this shove gets called, see what it was. If it's ace-king more than a third of the time, the $700 is a call. And if they check ace-king down instead, that counts the other way. “I felt like they were bluffing” never gets any better. This sentence does.",
          },
        },
      ],
    },
    {
      id: "cost-of-wrong",
      title: "How sure do you have to be?",
      table: { spot: cheapLook },
      blocks: [
        {
          kind: "text",
          text: "Sometimes you name the sentence and honestly don't know. Then ask what being wrong costs.\n\nHere's a $1/$2 hand. You have [8c 8h]. They bet the flop, checked the turn, and bet $12 into $41 on a [Kd 6d 3s 2c 9h] board. The sentence is “this person takes a small stab at rivers when I look weak”. You've never played with them. You're about to play with them every Thursday.",
        },
        {
          kind: "question",
          question: {
            id: "cheap-look",
            think: "choose",
            concepts: ["pot-odds", "read"],
            kind: "act",
            prompt: "$12 to call.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "fine",
                why: "Nobody could blame you. You'd just know exactly as much about them as you did before.",
              },
              {
                id: "call",
                act: "call",
                verdict: "best",
                why: "You only need 18%, and win or lose you see a hand they bet this way.",
              },
              {
                id: "raise",
                act: "raise",
                size: 0.8,
                verdict: "wrong",
                why: "Folds what you beat, and you don't find anything out.",
              },
            ],
            explain:
              "You're probably good often enough anyway: missed diamonds, ace-queen, and a check on the turn. And the answer to the sentence comes free with the call. At $12, not being sure is fine. With $700 in front of you, you want to have seen it.",
          },
        },
        {
          kind: "callout",
          tone: "key",
          title: "What a mistake costs",
          text: "Two calls can both be close. One costs a fifth of the pot and one costs your evening. Use the cheap ones to learn about people. For the expensive ones, wait until you've seen the sentence come true.",
        },
      ],
    },
    {
      id: "what-if",
      title: "Same jacks",
      blocks: [
        {
          kind: "what-if",
          whatIf: {
            id: "jacks",
            title: "Jacks on seven-high",
            start: {
              table: { spot: jacks },
              question: {
                id: "start",
                think: "choose",
                concepts: ["reg", "bluff-catcher"],
                kind: "act",
                prompt: "The reg shoves $700. You've never seen them on a river.",
                options: [
                  {
                    id: "fold",
                    act: "fold",
                    verdict: "best",
                    why: "Eighteen hands beat you, and you'd be guessing about the other sixteen.",
                  },
                  {
                    id: "call",
                    act: "call",
                    verdict: "fine",
                    why: "Right against somebody who shoves two ace-kings in three. You don't know that you've got one.",
                  },
                ],
                explain:
                  "18 against you, up to 16 on your side, and a sentence nobody's checked yet.",
              },
            },
            twists: [
              {
                id: "seen",
                changes: "player",
                from: "start",
                say: "Same reg, a year later. You've seen this shove called often enough to know that it's ace-king about as often as it's a big pair.",
                table: { spot: jacksSeen },
                question: {
                  id: "seen",
                  think: "choose",
                  concepts: ["reg", "bluff-catcher"],
                  kind: "act",
                  prompt: "$700 to call, with the same jacks.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "wrong",
                      why: "You'd be good about half the time, and you need 36%. This is what the year of watching was for.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "best",
                      why: "More than one shove in three has to be ace-king. From this one it's nearer one in two.",
                    },
                  ],
                  explain:
                    "Your jacks still lose about half the time, for $700, and it's still a clear call. The sentence went from a guess to something you've seen.",
                },
                shift:
                  "The cards, the price and both columns are where they were. All you've added is what this person does with the second one.",
              },
              {
                id: "nit",
                changes: "player",
                from: "last",
                say: "Same line, same $700. The seat belongs to a **nit** now.",
                table: { spot: jacksNit },
                question: {
                  id: "nit",
                  think: "choose",
                  concepts: ["nit", "bluff-catcher"],
                  kind: "act",
                  prompt: "$700 to call.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "best",
                      why: "“This nit shoves ace-king for a stack.” Try saying it with a straight face.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "wrong",
                      why: "You need ten ace-kings. You might get the one with the diamonds, on a brave night.",
                    },
                  ],
                  explain:
                    "They re-raise about the same 34 hands as the reg. Then ace-king gives up, and what's left is the 18. Against this person you'd have been better off letting go when the second bet came, for the same reason.",
                },
                shift:
                  "The price is 36% both times, and so is the count before the flop. One sentence went from true to false and took sixteen hands off your side with it.",
              },
              {
                id: "one-twenty",
                changes: "size",
                from: "last",
                say: "Still the nit. They bet **$120** instead of $700.",
                table: { spot: jacksSmall },
                question: {
                  id: "one-twenty",
                  think: "predict",
                  concepts: ["pot-odds"],
                  kind: "number",
                  prompt:
                    "$120 into $547 needs about 15%. With 18 hands ahead of you, how many ace-kings do you need now?",
                  hint: "Something against 18 that comes to 15% of the total.",
                  answer: 3,
                  within: 1,
                  unit: "combos",
                  explain:
                    "3 ÷ 21 is 14%, just short, and 4 makes money. So the sentence only has to be true about one time in four: “this nit sometimes takes a cheap swing with ace-king”. That's a much easier claim to believe than the last one. You can fold to $700 and call $120 on the same night, against the same person, without contradicting yourself. And if you don't believe even the small one, fold again.",
                },
                shift:
                  "The columns are the same as they were for $700. The price moved the bar from ten ace-kings to three, and that's all it did.",
              },
              {
                id: "red-jacks",
                changes: "cards",
                from: "start",
                say: "$700 again, from the reg you'd never seen on a river. Your jacks are [Jd Jh], so you've got a diamond.",
                table: { spot: jacksRed },
                question: {
                  id: "red-jacks",
                  think: "read",
                  concepts: ["blocker", "reg"],
                  kind: "choice",
                  prompt: "Which way does the [Jd] push you?",
                  options: [
                    {
                      id: "call",
                      label: "Towards a call: they're less likely to have a flush",
                      verdict: "wrong",
                      why: "There isn't a flush. Two diamonds on the flop, and none since.",
                    },
                    {
                      id: "fold-lots",
                      label: "Towards a fold, by a lot: you hold their bluff",
                      verdict: "wrong",
                      why: "Right direction against someone with lots of diamond draws. How many of those does this one re-raise?",
                    },
                    {
                      id: "nowhere",
                      label: "Hardly anywhere",
                      verdict: "best",
                      why: "The one diamond draw on their list is [Ad Kd], and your jack doesn't touch it.",
                    },
                  ],
                  explain:
                    "In general, holding a card from the draw that missed is bad for a call: those were the bluffs. Here it takes away king-jack and queen-jack of diamonds, which this person doesn't re-raise with. Check the {blocker} against *their* list and it often does nothing at all.",
                },
                shift:
                  "Nothing moved. The bar, both columns and the sentence are the ones you started with. Clever-looking detail, no effect.",
              },
            ],
            lesson:
              "A year of watching filled a column and a nit emptied it. The size moved the bar from ten hands to three. The diamond did nothing at all, and it's the one people would have talked about in the car.",
          },
        },
      ],
    },
  ],
  takeaways: [
    "Count their side, turn the price into a number of hands you need, then ask if this person has them.",
    "A good price can't fill an empty column.",
    "When it's close, turn each piece round. The one that flips the answer is nearly always a sentence about a person.",
    "Unsure and cheap: call and learn. Unsure and expensive: wait for a better sentence.",
  ],
  drills: [
    {
      id: "ace-ten-shove",
      table: { spot: tensRec },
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
          id: "price",
          think: "predict",
          concepts: ["pot-odds"],
          kind: "number",
          prompt:
            "The rec has bet all three streets, and the last one is $140 into $123, all in. What do you need?",
          answer: 35,
          within: 2,
          unit: "%",
          explain:
            "140 ÷ (123 + 140 + 140) is 35%. Call it one you beat for every two that beat you, or slightly more.",
        },
        {
          id: "columns",
          think: "read",
          concepts: ["combo", "bluff-catcher"],
          kind: "sort",
          prompt: "Which of these does this rec put a stack in with?",
          buckets: [
            { id: "shoves", label: "Shoves it" },
            { id: "doesnt", label: "Doesn't" },
          ],
          items: [
            { id: "overs", label: "J-J, Q-Q, K-K, A-A", hands: "JJ+", in: "shoves" },
            { id: "sets", label: "T-T, 8-8, 7-7, 3-3", hands: "TT, 88, 77, 33", in: "shoves" },
            {
              id: "straight",
              label: "J-9 suited",
              hands: "J9s",
              in: "shoves",
              why: "Seven to jack.",
            },
            { id: "tens", label: "K-T, Q-T, J-T suited", hands: "KTs, QTs, JTs", in: "doesnt" },
            {
              id: "missed",
              label: "A-K, A-Q",
              hands: "AK, AQ",
              in: "doesnt",
              why: "It bet the flop, maybe the turn. A rec who's still got nothing mostly checks here.",
            },
          ],
          explain:
            "35 on one side. On the other, whatever they've suddenly decided to do differently tonight.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["bluff-catcher"],
          kind: "act",
          prompt: "Top pair, ace kicker. Your move.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "You need about 19 hands on your side. You can't name five.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "“They could have ace-king.” They do have ace-king. They check it.",
            },
          ],
          explain:
            "All three steps point the same way, so you can do this one quickly. Save the long think for when they don't.",
        },
      ],
    },
    {
      id: "jack-ten-forty-five",
      table: { spot: jackTenReg },
      tags: {
        level: 2,
        players: ["reg"],
        street: "river",
        depth: "normal",
        position: "out",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "price",
          think: "predict",
          concepts: ["pot-odds"],
          kind: "number",
          prompt: "$45 into $105. What do you need?",
          answer: 23,
          within: 2,
          unit: "%",
          explain: "45 ÷ 195 is 23%. A bit less than one you beat for every three that beat you.",
        },
        {
          id: "columns",
          think: "read",
          concepts: ["combo", "flush-draw"],
          kind: "sort",
          prompt:
            "You have [Jc Tc] on [Js 9s 4d 2h 3c]. Sort what this reg could have after betting twice.",
          buckets: [
            { id: "theirs", label: "Beats you" },
            { id: "yours", label: "Missed" },
          ],
          items: [
            { id: "jacks", label: "A-J, K-J, Q-J", hands: "AJ, KJ, QJ", in: "theirs" },
            { id: "overs", label: "Q-Q or better", hands: "QQ+", in: "theirs" },
            { id: "sets", label: "J-J, 9-9, 4-4, and J-9", hands: "JJ, 99, 44, J9", in: "theirs" },
            {
              id: "wheel",
              label: "[6s 5s]",
              hands: "6s5s",
              in: "theirs",
              why: "Two, three, four, five, six. The river gave it a straight.",
            },
            { id: "straighty", label: "Q-T, K-T, 8-7 suited", hands: "QT, KT, 87s", in: "yours" },
            {
              id: "spades",
              label: "Spades: A-K, A-Q, A-T, A-8, A-7, A-6, K-Q, 7-6",
              hands: "AsKs, AsQs, AsTs, As8s, As7s, As6s, KsQs, 7s6s",
              in: "yours",
            },
          ],
          explain:
            "56 beat you and 36 missed. You need about 17 of those 36 to be betting, so nearly half.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["read", "bluff-catcher"],
          kind: "act",
          prompt: "You haven't seen what this reg does when a draw misses. $45 to call.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "fine",
              why: "You'd be saying they fire fewer than half of what missed. Plenty of regs do. King-ten and eight-seven only had a gutshot, too, so some of those stopped on the turn.",
            },
            {
              id: "call",
              act: "call",
              verdict: "best",
              why: "The bar's low, and $45 is the size a reg can bring himself to bet with nothing. You need about half of what missed.",
            },
            {
              id: "raise",
              act: "allin",
              verdict: "wrong",
              why: "Queen-ten goes away. A-J doesn't.",
            },
          ],
          explain:
            "Sentence: “this reg bets about half of the draws that miss”. You're guessing, it's close, and at $45 you can afford to be wrong and get told. For $140, or against the kind who's brave for two streets and then remembers rent, the same count is a fold.",
        },
      ],
    },
    {
      id: "ace-queen-three-bet-pot",
      table: { spot: threeBetReg },
      tags: {
        level: 3,
        players: ["reg"],
        street: "river",
        depth: "deep",
        position: "out",
        pot: "3bet",
        multiway: false,
      },
      questions: [
        {
          id: "bluffs",
          think: "read",
          concepts: ["3-bet-pot", "dry"],
          kind: "choice",
          prompt:
            "Re-raised pot, [Ad 9s 4c 6h 2d], and they've bet all three streets. Which hands would have to be bluffing for you to be good?",
          options: [
            {
              id: "draws",
              label: "Flush draws and open-enders that missed",
              verdict: "wrong",
              why: "Look at the flop. There weren't any.",
            },
            {
              id: "broadways",
              label: "K-Q, K-J, Q-J, with nothing since the flop",
              verdict: "best",
              why: "They exist, about ten suited ones. They'd have had nothing the whole way.",
            },
            {
              id: "kings",
              label: "Kings and queens turned into a bluff",
              verdict: "wrong",
              why: "Those can check and win. Hardly anybody bets them three times with an ace out.",
            },
          ],
          explain:
            "Bluffing three streets with a missed flush draw is common enough. Doing it with king-jack on ace-nine-four takes a real plan.",
        },
        {
          id: "guess",
          think: "read",
          concepts: ["read", "bluff-catcher"],
          kind: "choice",
          prompt:
            "Ace-king and the sets come to 18 combos. $145 to win $366 needs 28%, so about seven bluffs. What are you guessing about?",
          options: [
            {
              id: "price",
              label: "Whether 28% is right",
              verdict: "wrong",
              why: "145 ÷ 511. It's right.",
            },
            {
              id: "ak",
              label: "Whether they re-raise ace-king",
              verdict: "wrong",
              why: "Everybody re-raises ace-king.",
            },
            {
              id: "third",
              label: "Whether they fire king-jack a third time",
              verdict: "best",
              why: "That's the one you can't work out from the board.",
            },
          ],
          explain:
            "The question's always the last one: not whether they have it, but whether they keep going with it.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["underbluff", "bluff-catcher"],
          kind: "act",
          prompt:
            "From what you've seen: brave on flops and turns, honest on rivers. $145 to call.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "The one sentence that would make this a call is the one you've got evidence against.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "“I've got ace-queen on an ace-high board” got you through two streets. On this one it's a bluff-catcher.",
            },
          ],
          explain:
            "Folding top pair here feels weak because the board's so quiet. That's exactly why it's right: a quiet board gives them nothing to bluff with, and they've still bet all three streets.",
        },
      ],
    },
    {
      id: "which-is-a-guess",
      tags: { level: 1 },
      questions: [
        {
          id: "sort",
          think: "read",
          concepts: ["pot-odds", "read"],
          kind: "sort",
          prompt:
            "You're deciding on a river call. Which of these do you know, and which are you guessing?",
          buckets: [
            { id: "know", label: "Know it" },
            { id: "guess", label: "Guessing" },
          ],
          items: [
            { id: "price", label: "I need 25%", in: "know" },
            { id: "combos", label: "There are 16 ways to have missed with king-ten", in: "know" },
            { id: "fires", label: "They'd bet king-ten here", in: "guess" },
            { id: "beats", label: "My eights beat king-ten", in: "know" },
            { id: "value", label: "They wouldn't bet a nine for value", in: "guess" },
            { id: "flush", label: "No flush is possible", in: "know" },
          ],
          explain:
            "Both of the guesses are about a person. If you feel stuck, don't recheck the sums.",
        },
      ],
    },
    {
      id: "flip-the-price",
      tags: { level: 2 },
      questions: [
        {
          id: "wrong-price",
          think: "predict",
          concepts: ["pot-odds"],
          kind: "choice",
          prompt:
            "A nit bets the river. You count 20 hands that beat you and, being generous, one bluff. You worked the price out as 25%, then notice you misread the pot: it's really 20%. What changes?",
          options: [
            {
              id: "call",
              label: "It's a call now. I was close and the price improved",
              verdict: "wrong",
              why: "One in 21 is under 5%. You weren't close.",
            },
            {
              id: "nothing",
              label: "Nothing",
              verdict: "best",
              why: "You had 5% against a bar of 25. Now it's 5% against a bar of 20.",
            },
            {
              id: "recount",
              label: "I should recount their hands",
              verdict: "wrong",
              why: "The pot size doesn't change what they hold.",
            },
          ],
          explain:
            "Turning a piece round tells you which ones matter. The price didn't. If you were wrong about the *one bluff*, and it's really eight, that would.",
        },
        {
          id: "wrong-person",
          think: "predict",
          concepts: ["read", "underbluff"],
          kind: "choice",
          prompt:
            "Same hand, same 20 hands ahead of you. Now you remember this isn't the nit, it's his brother, who bluffs missed draws, and there were eight of them. What changes?",
          options: [
            {
              id: "nothing",
              label: "Nothing. The cards are the same",
              verdict: "wrong",
              why: "The cards are. How many of them bet isn't.",
            },
            {
              id: "call",
              label: "The answer: it's a call at 20%",
              verdict: "best",
              why: "8 ÷ 28 is about 29%.",
            },
            {
              id: "maybe",
              label: "It gets close, so go with the read on his face",
              verdict: "wrong",
              why: "29 against 20 isn't close, and you already have a better read than a face.",
            },
          ],
          explain:
            "One sentence, and it flipped. That's the piece the decision was standing on all along.",
        },
      ],
    },
    {
      id: "cheap-or-expensive",
      tags: { level: 1 },
      questions: [
        {
          id: "which",
          think: "choose",
          concepts: ["read", "pot-odds"],
          kind: "choice",
          prompt:
            "Three river calls. In each, you honestly don't know if this person bluffs here. Which one do you make to find out?",
          options: [
            {
              id: "small",
              label: "$25 into $100, against somebody you'll play with all year",
              verdict: "best",
              why: "You need 17%, and what you learn gets used again.",
            },
            {
              id: "pot",
              label: "$250 into $250, against the same person",
              verdict: "wrong",
              why: "Same lesson, ten times the fee.",
            },
            {
              id: "stranger",
              label: "$180 into $200, against someone who's cashing out after this hand",
              verdict: "wrong",
              why: "You'd be buying a secret about a person you won't see again.",
            },
          ],
          explain:
            "Finding out has a price like anything else. Pay it when it's small and you'll use the answer.",
        },
      ],
    },
    {
      id: "aces-forty",
      table: { spot: acesStation },
      tags: {
        level: 2,
        players: ["station"],
        street: "river",
        depth: "deep",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "need",
          think: "predict",
          concepts: ["pot-odds"],
          kind: "number",
          prompt:
            "You bet twice, they called twice, and now they lead $40 into $151. What does a call need?",
          answer: 17,
          within: 2,
          unit: "%",
          explain: "40 ÷ 231 is about 17%. One time in six.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["station", "bluff-catcher"],
          kind: "act",
          prompt:
            "You have [Ah Ac] on [Jd Td 9s 8c 3h]. It's their first bet in an hour and a half.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "A queen, a seven, or two pair. Name the hand you beat that bets.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "It's a lovely price for a hand that beats nothing. If you'd ever seen this one bet a pair of jacks, that would be different.",
            },
            {
              id: "raise",
              act: "raise",
              size: 0.6,
              verdict: "wrong",
              why: "Four to a straight on the board, and you'd like to play for more?",
            },
          ],
          explain:
            "A great price on an empty column. If one in six of these bets were a lonely pair of jacks, a call would break even. An hour and a half of evidence says they check it.",
        },
      ],
    },
    {
      id: "two-people",
      questions: [],
      tags: {
        level: 2,
        players: ["maniac"],
        street: "river",
        depth: "normal",
        position: "in",
        pot: "single",
        multiway: false,
      },
      whatIf: {
        id: "ace-jack",
        title: "Ace-jack, one river, two people",
        start: {
          table: { spot: aceJackTwo },
          question: {
            id: "maniac",
            think: "choose",
            concepts: ["maniac", "bluff-catcher"],
            kind: "act",
            prompt: "[Jh 8h 4s 2d 2c]. They've bet $15, $35 and now $80 into $123.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "wrong",
                why: "Nearly fifty missed hearts and straight draws, and somebody who can't stop.",
              },
              {
                id: "call",
                act: "call",
                verdict: "best",
                why: "You need 28%. They have about two dozen better hands and twice that many that missed, and most of those fire.",
              },
              {
                id: "raise",
                act: "allin",
                verdict: "wrong",
                why: "A raise is the only thing that stops them bluffing.",
              },
            ],
            explain:
              "Sentence: “they bet the river when they miss”. About this person, it's as safe as these sentences get.",
          },
        },
        twists: [
          {
            id: "nit",
            changes: "player",
            from: "start",
            say: "Same bets, same board. This is a nit who checks one pair on the river.",
            table: { spot: aceJackTwoNit },
            question: {
              id: "nit",
              think: "choose",
              concepts: ["nit", "bluff-catcher"],
              kind: "act",
              prompt: "$80 to call.",
              options: [
                {
                  id: "fold",
                  act: "fold",
                  verdict: "best",
                  why: "Queens or better and a set or two. King-jack would have checked, and so would the hearts.",
                },
                {
                  id: "call",
                  act: "call",
                  verdict: "wrong",
                  why: "You had a call a minute ago because of who it was. It's not that person any more.",
                },
                {
                  id: "raise",
                  act: "allin",
                  verdict: "wrong",
                  why: "To fold out aces? From a nit who's bet three times?",
                },
              ],
              explain:
                "Sentence: “this nit fires three streets with a missed draw”. You wouldn't bet $5 on it.",
            },
            shift: "28% both times. The price didn't know they'd swapped seats.",
          },
        ],
        lesson: "If your answer is the same against both of them, you're playing your cards.",
      },
    },
    {
      id: "say-the-guess",
      table: { spot: jackTenReg },
      tags: {
        level: 2,
        players: ["reg"],
        street: "river",
        depth: "normal",
        position: "out",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "sentence",
          think: "choose",
          concepts: ["read", "bluff-catcher"],
          kind: "say",
          prompt:
            "Jack-ten again, $45 into $105, and you're calling. Say the one sentence your call depends on. It has to be something you could turn out to be wrong about.",
          model:
            "“This reg bets about half of the draws they miss on this river.” If I see them check queen-ten back on a few boards like this, I'll have been wrong, and next time I fold.",
          points: [
            "It was about them and not about your hand",
            "It named hands, or a type of hand",
            "You said roughly how often",
            "You could see something at the table that would prove it wrong",
          ],
          explain:
            "“I think I'm good here” fails all four. The version you can check is the version that gets better.",
        },
      ],
    },
    {
      id: "size-to-hands",
      tags: { level: 1 },
      questions: [
        {
          id: "pot-bet",
          think: "predict",
          concepts: ["pot-odds", "combo"],
          kind: "number",
          prompt:
            "They bet the size of the pot. You count 24 hands that beat you. How many do you need to beat, all of them betting, to break even?",
          hint: "A pot-sized bet needs one in three overall.",
          answer: 12,
          within: 1,
          unit: "combos",
          explain:
            "One in three of the total means one for every two against you: 12 to go with their 24. If they'd bet half the pot you'd only need eight.",
        },
      ],
    },
  ],
};

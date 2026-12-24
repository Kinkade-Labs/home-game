import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";
import { hearts } from "./spots";

const againstNit = vary(hearts, {
  id: "math.hearts-nit",
  villains: { HJ: { type: "nit", notes: "Checks his good hands the moment a flush comes in." } },
});
const againstStation = vary(hearts, {
  id: "math.hearts-station",
  villains: {
    HJ: {
      type: "station",
      notes:
        "Has called every river bet tonight with a pair. Paid off a four-flush board with top pair.",
    },
  },
});
const deepHearts = vary(hearts, { id: "math.hearts-deep", stack: 650 });
const deepAceFive = vary(hearts, { id: "math.hearts-a5-deep", stack: 650, cards: "Ah 5h" });

export const foursOpen: Spot = {
  id: "math.later-fours",
  hero: "BTN",
  cards: "4c 4d",
  villains: {
    UTG: { type: "nit", notes: "Couldn't let go of queens on a nine-high board an hour ago." },
  },
  line: { pre: "UTG raise 10" },
};
const foursShort = vary(foursOpen, {
  id: "math.later-fours-short",
  villains: { UTG: { stack: 80 } },
});
const foursDeep = vary(foursOpen, { id: "math.later-fours-deep", stack: 300 });
const foursManiac = vary(foursDeep, {
  id: "math.later-fours-maniac",
  villains: {
    UTG: {
      type: "maniac",
      notes: "Raises every other hand and gives up when somebody plays back.",
    },
  },
});

export const sixFiveFlush: Spot = {
  id: "math.later-65-flush",
  stack: 300,
  hero: "BTN",
  cards: "6s 5s",
  villains: { HJ: { type: "nit", notes: "Has shoved one river all week. It was the nuts." } },
  line: {
    pre: "HJ raise 10, BTN call",
    flop: { cards: "Qs 9s 2d", acts: "HJ bet 15, BTN call" },
    turn: { card: "7h", acts: "HJ check, BTN check" },
    river: { card: "3s", acts: "HJ bet 30, BTN raise 90, HJ allin" },
  },
};

export const gutshotTurn: Spot = {
  id: "math.later-gutshot",
  hero: "CO",
  cards: "9c 8c",
  villains: { BB: { type: "rec", notes: "Leads out with top pair. Calls most rivers." } },
  line: {
    pre: "CO raise 10, BB call",
    flop: { cards: "Qd 6h 5c", acts: "BB check, CO check" },
    turn: { card: "2s", acts: "BB bet 15" },
  },
};

export const openEndDouble: Spot = {
  id: "math.later-open-ender",
  hero: "BTN",
  cards: "9d 8d",
  villains: {
    CO: {
      type: "rec",
      notes: "Bets twice with big pairs and not much else. Never seen him fold one.",
    },
  },
  line: {
    pre: "CO raise 10, BTN call",
    flop: { cards: "7s 6c 2h", acts: "CO bet 15, BTN call" },
    turn: { card: "Kc", acts: "CO bet 30" },
  },
};

export const LATER_MONEY: Lesson = {
  id: "math.later-money",
  title: "The money that isn't in yet",
  asks: "The price is bad. Can what comes later save it?",
  summary: "Work out what you're owed when you hit, then ask who's paying it.",
  teaches: ["implied-odds", "reverse-implied-odds", "set-mining"],
  needs: ["math.outs", "math.price"],
  steps: [
    {
      id: "short-by",
      title: "Nine points short",
      table: { spot: hearts },
      blocks: [
        {
          kind: "text",
          text: "Here's the turn we left open. [9h 8h], he's bet $35, there's $88 in the middle. You need 28% and hearts come about one time in five.\n\nOn the cards it's a fold. But when a heart lands there's another street, and he's still got $140. If you win enough of that, the four misses are paid for.",
        },
        {
          kind: "question",
          question: {
            id: "how-much-more",
            think: "predict",
            concepts: ["implied-odds"],
            kind: "number",
            prompt:
              "Call five times: miss four, hit once. On top of the $88, about how much more do you have to win the time you hit?",
            hint: "Four misses at $35 each. The pot covers some of it.",
            answer: 54,
            within: 8,
            unit: "$",
            explain:
              "Four misses cost $140. The pot pays you $88 when you hit. The other $52 has to come from the river. Work it from nine cards in 46 and it's $56. Either way: fifty-something dollars, **on average**, each time you get there.",
          },
        },
      ],
    },
    {
      id: "misses-per-hit",
      title: "Misses times the call, less the pot",
      blocks: [
        {
          kind: "text",
          text: "That's the entire sum. How many times do you miss for each time you hit? Multiply by the call, take off what's in the pot, and what's left is what later has to pay you. It's called {implied-odds|implied odds}, and it only needs one small table.",
        },
        {
          kind: "compare",
          head: ["Drawing with", "Misses per hit", "Exact"],
          rows: [
            ["Flush draw, one card", "4", "4.1"],
            ["{open-ender|Open-ender}, one card", "5", "4.8"],
            ["{gutshot|Gutshot}, one card", "10", "10.5"],
            ["Pocket pair, to flop a set", "7½", "7.5"],
          ],
        },
        {
          kind: "math",
          title: "Our $35 call",
          lines: [
            { say: "Quick: four misses, less the pot", sum: "4 * 35 - 88", is: 52, unit: "$" },
            { say: "Exact: from 9 outs in 46", sum: "35 * 37 / 9 - 88", is: 56, unit: "$" },
          ],
        },
        {
          kind: "text",
          text: "$4 apart. If the answer comes out below zero, the pot's already paying you and you never needed the future.",
        },
      ],
    },
    {
      id: "will-they-pay",
      title: "Is it there, and will he hand it over?",
      table: { spot: hearts },
      blocks: [
        {
          kind: "text",
          text: "He's got $140, so it's there. Now the harder half.\n\nYou need about $55 **on average**. If you bet $75 when the heart comes and he calls half the time, that's under $40, and you're short. If he calls three times in four, you're just about home, as long as your flush is good.\n\nPeople pay you for one of two reasons. They have a hand they can't put down. Or they don't put hands down. The one who pays you nothing is the sensible player in the middle, who has a decent king, sees the third heart, and lets it go.",
        },
        {
          kind: "question",
          question: {
            id: "who-pays",
            think: "predict",
            concepts: ["implied-odds"],
            kind: "sort",
            prompt: "A heart lands and you bet $75. Who's paying?",
            buckets: [
              { id: "pays", label: "Pays often enough" },
              { id: "no", label: "Doesn't" },
            ],
            items: [
              {
                id: "station",
                label: "A station with king-ten",
                in: "pays",
                why: "There's a pair in his hand and the heart isn't in his thoughts.",
              },
              {
                id: "set",
                label: "A rec with three sevens",
                in: "pays",
                why: "He's thinking about full houses, not flushes.",
              },
              {
                id: "nit-king",
                label: "A nit with ace-king",
                in: "no",
                why: "He saw the heart before you did.",
              },
              {
                id: "reg",
                label: "A reg with king-jack",
                in: "no",
                why: "He might look you up now and then. Not three times in four.",
              },
              {
                id: "bluffer",
                label: "Anyone who was bluffing the turn",
                in: "no",
                why: "Nothing to pay you with. They'll fold and wish you well.",
              },
            ],
            explain:
              "It isn't a kind of person, it's two questions together: do they have something, and can they fold it? The nit has it and folds it. The station pays with nearly anything. A bluffer never had it.",
          },
        },
        {
          kind: "callout",
          tone: "trap",
          title: "Implied odds, the excuse",
          text: "“I've got implied odds” is what people say while calling. Finish the sentence: how much, from which hand, how often? If you can't, you're just calling.",
        },
      ],
    },
    {
      id: "backwards",
      title: "Now run it backwards",
      table: { spot: hearts },
      blocks: [
        {
          kind: "text",
          text: "Some of the time the heart comes and you lose. He had ace-queen of hearts all along. Against the hands he bets twice with, a nine-high flush is beaten about one time in ten when it gets there.\n\nOne in ten sounds like nothing. But look at who puts all the money in on a three-heart board. His kings pay you a bit. The hand that raises you all in is the better flush. So the one time in ten is where the whole stack goes.",
        },
        {
          kind: "math",
          title: "Ten flushes, say he pays $70 when you're good",
          lines: [
            { say: "Nine win the $88 and the $70", sum: "9 * (88 + 70)", is: 1422, unit: "$" },
            {
              say: "One loses your $35 call and the $140 behind",
              sum: "35 + 140",
              is: 175,
              unit: "$",
            },
            { say: "So an average flush brings in", sum: "(1422 - 175) / 10", is: 125, unit: "$" },
            {
              say: "And it has to pay for the misses, four and a bit at $35",
              sum: "35 * 37 / 9",
              is: 144,
              unit: "$",
            },
          ],
        },
        {
          kind: "text",
          text: "If they all won you'd bring in $158 and be ahead. That one bad hand took it down to $125, and you needed $144. Put another way, his $70 was only worth about $37 to you. That's {reverse-implied-odds|reverse implied odds}: money you lose **by** hitting.\n\nPut $590 behind instead. He might pay $120 now, but the bad one costs $590 and your call. Nine times $208, less $625, over ten: $125 again. The stacks got four times deeper and your flush got no better.\n\nWith the ace of hearts none of that applies, and with nobody left to bet it doesn't either. It's why the best draw is worth paying up for when you're deep.",
        },
      ],
    },
    {
      id: "small-pairs",
      title: "Small pairs, the same sum before the flop",
      table: { spot: foursOpen },
      blocks: [
        {
          kind: "text",
          text: "You've got [4c 4d] on the button and it's $10 to call. You flop a set about one time in eight and a half, so seven and a half misses for each hit. Calling for that is known as {set-mining}.",
        },
        {
          kind: "math",
          title: "$10 to look for a four",
          lines: [
            { say: "Seven and a half misses", sum: "7.5 * 10", is: 75, unit: "$" },
            { say: "Less the $13 out there", sum: "75 - 13", is: 62, unit: "$" },
            {
              say: "He has $190 behind, so he has to pay you all of it",
              sum: "62 / 190",
              is: 33,
              unit: "%",
            },
          ],
        },
        {
          kind: "text",
          text: "One stack in three. From someone who can't fold queens on a low board, that's reasonable.\n\nThe shortcut: **look for fifteen to twenty times the call behind.** $10 to call wants $150 to $200. At ten times the call he'd have to go broke six times in ten when you hit. At seven times it's nine in ten, and people aren't that polite. (Even the good end isn't free money: now and then he flops a bigger set.)",
        },
        {
          kind: "question",
          question: {
            id: "fours-call",
            think: "choose",
            concepts: ["set-mining"],
            kind: "act",
            prompt: "It's the nit who raised, with $190 behind. Your move.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "wrong",
                why: "Nineteen times the call behind, last to act, and he has the kind of hand that pays a set.",
              },
              {
                id: "call",
                act: "call",
                verdict: "best",
                why: "If no four comes, you fold and it cost $10. If one does, his big pair's in trouble.",
              },
              {
                id: "raise",
                act: "raise",
                to: 35,
                verdict: "wrong",
                why: "He folds what you beat and keeps what you don't. And you've spent the money you wanted to win later.",
              },
            ],
            explain:
              "This is the odd case where a tight raiser is better for you: he nearly always has a hand strong enough to go broke with. Just remember the plan. No set, no more money.",
          },
        },
      ],
    },
    {
      id: "not-the-same-money",
      title: "“And I can bluff him later”",
      table: { spot: hearts },
      blocks: [
        {
          kind: "text",
          text: "That's a fine reason to call. It just isn't this one.\n\nImplied odds are what you win **when you hit**. Bluffing him off it when a scary card comes is what you win when you miss. Both can be true and they want different things from him: one needs him to call, the other needs him to fold.",
        },
        {
          kind: "question",
          question: {
            id: "double-counted",
            think: "predict",
            concepts: ["implied-odds", "fold-equity"],
            kind: "choice",
            prompt:
              "Your friend calls the $35 and explains: “He'll pay me off if I hit, and he'll fold if I don't.” What would you ask?",
            options: [
              {
                id: "which",
                label: "Why would the same man with the same king do both?",
                verdict: "best",
                why: "Maybe there's an answer. He'd have to fear one river and not another. But it needs saying.",
              },
              {
                id: "nothing",
                label: "Nothing: two reasons are better than one",
                verdict: "wrong",
                why: "Not if they cancel. The person who never folds is great for the first and hopeless for the second.",
              },
              {
                id: "sizes",
                label: "How much he'd bet each time",
                verdict: "fine",
                why: "Worth asking, after you've sorted out whether he folds.",
              },
            ],
            explain:
              "Pick the one you believe about him and do that sum. If he pays, add it to the hits. If he folds, that's a bluff, with a break-even point of its own. Counting the same $140 in both columns is how bad calls get two good reasons.",
          },
        },
      ],
    },
    {
      id: "change-it",
      title: "Change one thing",
      blocks: [
        {
          kind: "what-if",
          whatIf: {
            id: "hearts-later",
            title: "Hearts on the turn, and the river to come",
            start: {
              table: { spot: hearts },
              question: {
                id: "start",
                think: "choose",
                concepts: ["implied-odds", "reverse-implied-odds"],
                kind: "act",
                prompt:
                  "$35 to you. You need $55 or so when you hit. He's called one river with a king tonight and folded one.",
                options: [
                  {
                    id: "fold",
                    act: "fold",
                    verdict: "best",
                    why: "He pays maybe half the time, and once in a while he has the bigger flush. You come up a little short.",
                  },
                  {
                    id: "call",
                    act: "call",
                    verdict: "fine",
                    why: "It's close. You're last to act, and a few more paid-off rivers would make it right.",
                  },
                ],
                explain:
                  "A coin-flip payer and a flush that isn't the best one. A few dollars either way, and nobody can tell you off for calling.",
              },
            },
            twists: [
              {
                id: "station",
                changes: "player",
                from: "start",
                say: "He's a {station}. He paid off a four-flush board with top pair earlier.",
                table: { spot: againstStation },
                question: {
                  id: "station",
                  think: "choose",
                  concepts: ["implied-odds", "station"],
                  kind: "act",
                  prompt: "Same $35, same $140 behind.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "wrong",
                      why: "This is who implied odds were invented for.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "best",
                      why: "Bet all $140 when it comes and he'll call with any king. You needed $55.",
                    },
                  ],
                  explain:
                    "If he calls the last $140 even eight times in ten, that's over $110 a hit. Let one flush in ten run into a bigger one and lose the lot, and you still clear the $144 of misses with something to spare. With an ordinary payer that one bad hand is what sinks you.",
                },
                shift:
                  "The shortfall is still about $55 and there's still $140 to get it from. He's just far more likely to hand it over.",
              },
              {
                id: "nit",
                changes: "player",
                from: "start",
                say: "Now he's a {nit} who shuts down when a flush comes.",
                table: { spot: againstNit },
                question: {
                  id: "nit",
                  think: "choose",
                  concepts: ["implied-odds", "nit"],
                  kind: "act",
                  prompt: "He's bet twice, so he's got a strong king or better. $35.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "best",
                      why: "The heart comes, he checks, you bet, he folds and nods. You win $88 and needed $143.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "wrong",
                      why: "He has the hand to pay you and not the habit. If the draw were a hidden straight, it'd be different.",
                    },
                  ],
                  explain:
                    "He's stronger than the rec, so he's got more to pay with. But a third heart is the one card everybody sees. Fours against him were a call: nobody sees a set coming.",
                },
                shift:
                  "Better hand across from you, less money for you. What he'll do with it on this card beats how good it is.",
              },
              {
                id: "deep",
                changes: "depth",
                from: "start",
                say: "Back to the rec, and you both started with $650.",
                table: { spot: deepHearts },
                question: {
                  id: "deep",
                  think: "predict",
                  concepts: ["reverse-implied-odds", "effective-stack"],
                  kind: "choice",
                  prompt: "$590 behind him now. What did that do to your nine-high hearts?",
                  options: [
                    {
                      id: "both",
                      label: "A bit more to win, and a lot more to lose to a bigger flush",
                      verdict: "best",
                      why: "His kings don't pay $590. His ace-high flush does the collecting.",
                    },
                    {
                      id: "better",
                      label: "Made the call clearly good: four times as much to win",
                      verdict: "wrong",
                      why: "It's there. Ask which of his hands puts $590 in when three hearts are out.",
                    },
                    {
                      id: "nothing",
                      label: "Nothing: the price is still $35 to win $88",
                      verdict: "wrong",
                      why: "The price didn't move. Everything after it did.",
                    },
                  ],
                  explain:
                    "You can call here and play it carefully: bet for value once, don't get raised off your chair. The deeper you are, the more the hand depends on being able to stop.",
                },
                shift:
                  "The price and the outs didn't budge. The best and the worst that can happen both grew, and the worst grew more.",
              },
              {
                id: "deep-ace",
                changes: "cards",
                from: "last",
                say: "Still $650 deep. You have [Ah 5h].",
                table: { spot: deepAceFive },
                question: {
                  id: "deep-ace",
                  think: "choose",
                  concepts: ["implied-odds", "nuts"],
                  kind: "act",
                  prompt: "$35 to call.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "wrong",
                      why: "You had the price before counting the river. Now add $590 of river.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "best",
                      why: "When a heart comes next to nothing beats you, so the deep stack only works one way.",
                    },
                    {
                      id: "raise",
                      act: "raise",
                      to: 120,
                      verdict: "fine",
                      why: "It builds the pot and folds some better hands. It also chases off the smaller hearts you'd love to keep.",
                    },
                  ],
                  explain:
                    "The bigger flush over there is you. Every dollar behind is one you can win and hardly one you can lose.",
                },
                shift:
                  "The depth that was a worry a second ago is the best thing about this hand. One card in your hand turned it round.",
              },
            ],
            lesson:
              "The shortfall is a sum. Who pays it is a person. How much it can go wrong is your own two cards, multiplied by the stacks.",
          },
        },
      ],
    },
  ],
  takeaways: [
    "Misses per hit, times the call, less the pot: that's what the river owes you. Flush 4, open-ender 5, gutshot 10, set 7½.",
    "Someone has to have a hand **and** pay with it.",
    "Fifteen to twenty times the call behind for a small pair.",
    "Second-best flushes get worse as stacks get deeper. The best one gets better.",
  ],
  drills: [
    {
      id: "gutshot-bill",
      table: { spot: gutshotTurn },
      tags: {
        level: 1,
        players: ["rec"],
        street: "turn",
        depth: "normal",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "bill",
          think: "predict",
          concepts: ["implied-odds", "gutshot"],
          kind: "number",
          prompt:
            "You need a seven. It's $15 to call with $36 in the middle. How much more do you have to win when it comes?",
          hint: "Ten misses for each hit.",
          answer: 118,
          within: 12,
          unit: "$",
          explain: "Ten times $15 is $150, less $36: $114. With the exact 10½ it's about $122.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["implied-odds"],
          kind: "act",
          prompt: "He's got $175 behind and calls most rivers. Worth it?",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "$118 on average, from one bet into a $51 pot. He'd have to call more than twice the pot every time.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "It's only $15, ten times out of eleven.",
            },
          ],
          explain:
            "The money's behind him, but the river pot is $51 and a normal bet there is $40. You can't get $118 out of that very often. Check what you need against the pot you'll be betting into, not just against the stack.",
        },
      ],
    },
    {
      id: "is-it-there",
      tags: { level: 1 },
      questions: [
        {
          id: "stack-check",
          think: "predict",
          concepts: ["implied-odds", "effective-stack"],
          kind: "choice",
          prompt:
            "Turn. $40 to call, $100 in the middle, and you have a flush draw to the best flush. He has $25 left after this bet. What do you do?",
          options: [
            {
              id: "fold",
              label: "Fold: I need $60 more and he's only got $25",
              verdict: "best",
              why: "Four misses at $40 is $160. $100 plus $25 doesn't reach it.",
            },
            {
              id: "call-nuts",
              label: "Call: it's the best flush, so I can't lose when it comes",
              verdict: "wrong",
              why: "True and not enough. You can't win chips that aren't on the table.",
            },
            {
              id: "call-close",
              label: "Call: he's practically all in, so he'll pay for sure",
              verdict: "wrong",
              why: "He will. All $25 of it.",
            },
          ],
          explain:
            "The very first check is whether the money exists. $60 short, $25 available, done. No need to wonder about him at all.",
        },
      ],
    },
    {
      id: "straight-nobody-sees",
      table: { spot: openEndDouble },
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
          id: "bill",
          think: "predict",
          concepts: ["implied-odds", "open-ender"],
          kind: "number",
          prompt: "Fives and tens. $30 to call, $83 in the middle. What does the river owe you?",
          hint: "Five misses for each hit.",
          answer: 64,
          within: 9,
          unit: "$",
          explain:
            "Five times $30 is $150, less $83: $67. Exactly it's $60, because the real figure is 4¾.",
        },
        {
          id: "believe",
          think: "choose",
          concepts: ["implied-odds"],
          kind: "act",
          prompt:
            "He has $145 behind and there'll be $113 in the pot. Do you believe he'll hand over $65 or so when you get there?",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "fine",
              why: "You're giving up a few dollars. Against somebody who can fold kings it'd be right.",
            },
            {
              id: "call",
              act: "call",
              verdict: "best",
              why: "A five or a ten doesn't look like much, and he doesn't fold big pairs. A $100 bet that gets called three times in four is $75.",
            },
          ],
          explain:
            "It takes both halves of the note. He nearly always *has* a big pair when he bets twice, and he pays with it. If he also bet the turn with nothing much, you'd be collecting from half his hands and it'd be a fold. (Two of your eight cards bring a third club, so knock a little off for that. There's room.)\n\nThe same sum with a flush draw would be worse. Hidden draws get paid. Loud ones don't.",
        },
      ],
    },
    {
      id: "fours-run",
      tags: { level: 2, players: ["nit"], street: "pre" },
      questions: [],
      whatIf: {
        id: "fours",
        title: "Pocket fours, $10 to call",
        start: {
          table: { spot: foursShort },
          question: {
            id: "start",
            think: "choose",
            concepts: ["set-mining", "effective-stack"],
            kind: "act",
            prompt:
              "A nit makes it $10 under the gun and has $70 left. You've got $200, if that helps.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "best",
                why: "You need $62 a hit and there's only $70. He'd have to go broke nine times in ten.",
              },
              {
                id: "call",
                act: "call",
                verdict: "wrong",
                why: "Seven times the call. Your $200 doesn't help: you can only win his.",
              },
            ],
            explain:
              "He's exactly who you want, and he hasn't got the chips. You flop your four one time in eight and a half, and there isn't enough at the end of it.",
          },
        },
        twists: [
          {
            id: "deeper",
            changes: "depth",
            from: "start",
            say: "You both have $300.",
            table: { spot: foursDeep },
            question: {
              id: "deeper",
              think: "predict",
              concepts: ["set-mining", "implied-odds"],
              kind: "choice",
              prompt:
                "$290 behind him now, and you still need about $62 a hit. How often does he have to lose the lot?",
              options: [
                {
                  id: "fifth",
                  label: "About one time in five",
                  verdict: "best",
                  why: "62 out of 290. A nit with an overpair will manage that.",
                },
                {
                  id: "half",
                  label: "About half the time",
                  verdict: "wrong",
                  why: "Then you'd be looking for $145 a hit. You only need $62.",
                },
                {
                  id: "nearly-all",
                  label: "Nearly every time, same as before",
                  verdict: "wrong",
                  why: "The bill's the same and the prize is four times bigger.",
                },
              ],
              explain: "Twenty-nine times the call behind him. Call, and don't lose any sleep.",
            },
            shift:
              "The odds of a set didn't move and neither did the $10. The prize went from $70 to $290, and a fold turned into an easy call.",
          },
          {
            id: "maniac",
            changes: "player",
            from: "last",
            say: "Still $300. The raiser's a {maniac} who gives up when somebody plays back.",
            table: { spot: foursManiac },
            question: {
              id: "maniac",
              think: "choose",
              concepts: ["set-mining", "maniac"],
              kind: "act",
              prompt: "He raises half his hands. $10 to you.",
              options: [
                {
                  id: "fold",
                  act: "fold",
                  verdict: "wrong",
                  why: "You're on the button against someone who has nothing most of the time.",
                },
                {
                  id: "call",
                  act: "call",
                  verdict: "best",
                  why: "Still a call, on different money: fours are often the best hand, and he gives up a lot of pots.",
                },
                {
                  id: "raise",
                  act: "raise",
                  to: 35,
                  verdict: "fine",
                  why: "He gives up when somebody plays back, so it wins plenty on the spot. It also swells the pot with a hand that hates most flops.",
                },
              ],
              explain:
                "As a set-mine it's worse. He rarely has a hand that can pay a whole stack. But fours beat a lot of what he raises, and you're last to act. That isn't implied odds. It's just having the better hand more often.",
            },
            shift:
              "Same button, new reason. Against the nit you wanted a four and a big pair across from you. Against this one you often don't need the four.",
          },
        ],
        lesson:
          "“Small pair, call” is often right, and it's worth knowing which reason you're using. One needs his stack. The other needs his bad habits.",
      },
    },
    {
      id: "gets-worse-deep",
      tags: { level: 2 },
      questions: [
        {
          id: "which",
          think: "predict",
          concepts: ["reverse-implied-odds"],
          kind: "choice",
          prompt: "Stacks go from $200 to $600. Which of these hands gets worse?",
          options: [
            {
              id: "king-ten",
              label: "[Kd Tc], facing a tight player's raise",
              verdict: "best",
              why: "Flop a king and the only hands that play for $600 are ace-king, kings up and sets.",
            },
            {
              id: "sixes",
              label: "[6h 6d], calling a raise",
              verdict: "wrong",
              why: "Sets love depth. There's three times as much to win.",
            },
            {
              id: "ace-four",
              label: "[Ac 4c], calling a raise on the button",
              verdict: "wrong",
              why: "It makes the best flush. More money behind is more money for it.",
            },
          ],
          explain:
            "Ask what the hand makes when it hits. If it's the best of something, deep is good. If it's a pair with a so-so kicker, deep is somebody else's good news.",
        },
      ],
    },
    {
      id: "flush-and-a-shove",
      table: { spot: sixFiveFlush },
      tags: {
        level: 3,
        players: ["nit"],
        street: "river",
        depth: "deep",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "what-shoves",
          think: "read",
          concepts: ["nit", "reverse-implied-odds"],
          kind: "choice",
          prompt:
            "You were drawing to spades, got there, and raised his $30 to $90. He's moved in for $275 in all. What is it?",
          options: [
            {
              id: "bigger-flush",
              label: "A bigger flush, nearly always",
              verdict: "best",
              why: "Ace-king, ace-jack, king-jack of spades. All of them bet the flop, and all of them love this.",
            },
            {
              id: "set",
              label: "Three queens or three nines",
              verdict: "wrong",
              why: "He'd call $90 with those and hope. A nit doesn't shove a set into three spades.",
            },
            {
              id: "one-spade",
              label: "A bluff with the ace of spades",
              verdict: "wrong",
              why: "A very good player might. This one has shoved once all week.",
            },
          ],
          explain:
            "Think about which hands want to play for $275 here. It's a list of flushes, and yours is close to the bottom of it.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["reverse-implied-odds"],
          kind: "act",
          prompt: "It's $185 more to win $418.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "You need to be good three times in ten against a man who only does this with better.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "“But I hit” is what this hand costs. The flush was second best on the flop, too. You just hadn't paid for it.",
            },
          ],
          explain:
            "185 ÷ 603 is 31%. This is the one time in ten from the lesson, and it's most of your stack. Folding a flush hurts for a minute. Next time, call the $30 and turn your hand over.",
        },
      ],
    },
    {
      id: "implied-or-bluff",
      tags: { level: 2 },
      questions: [
        {
          id: "sort",
          think: "predict",
          concepts: ["implied-odds", "fold-equity"],
          kind: "sort",
          prompt: "Reasons for calling the turn. What kind of money is each one counting on?",
          buckets: [
            { id: "implied", label: "Paid when I hit" },
            { id: "bluff", label: "Paid when he folds" },
            { id: "neither", label: "Neither" },
          ],
          items: [
            {
              id: "overpair",
              label: "“He has an overpair and he'll never lay it down.”",
              in: "implied",
            },
            { id: "scare", label: "“If an ace comes I can take it away from him.”", in: "bluff" },
            { id: "gives-up", label: "“He gives up on rivers, so I'll just bet.”", in: "bluff" },
            {
              id: "station",
              label: "“He calls everything, so I'll bet big when I get there.”",
              in: "implied",
            },
            {
              id: "already-in",
              label: "“I've put $60 in already.”",
              in: "neither",
              why: "Gone. It's in the pot whether you call or not.",
            },
          ],
          explain:
            "A good test: does the reason still work if your card doesn't come? Then it isn't implied odds. It might still be right, but it's a different sum with a different bar.",
        },
      ],
    },
    {
      id: "best-customer",
      tags: { level: 2 },
      questions: [
        {
          id: "which-spot",
          think: "predict",
          concepts: ["implied-odds"],
          kind: "choice",
          prompt:
            "You've flopped an open-ender and you're $30 short of a good price. $300 behind everybody. Who do you want to have bet?",
          options: [
            {
              id: "nit-overpair",
              label: "A nit with an overpair, on a board where your straight doesn't show",
              verdict: "best",
              why: "He has something and he can't see what beat it.",
            },
            {
              id: "reg-any",
              label: "A reg who bets this flop with everything",
              verdict: "wrong",
              why: "Most of his everything folds the turn. You can't be paid by a hand he hasn't got.",
            },
            {
              id: "nit-scary",
              label: "A nit with an overpair, on a board with three to a straight showing",
              verdict: "wrong",
              why: "He'll see it. Nits are good at seeing it.",
            },
          ],
          explain:
            "He needs a real hand and a reason not to be scared. A tight player is a great customer on a quiet board and a terrible one on a loud board. The same man, twice.",
        },
      ],
    },
    {
      id: "explain-your-call",
      tags: { level: 3 },
      questions: [
        {
          id: "say",
          think: "predict",
          concepts: ["implied-odds"],
          kind: "say",
          prompt:
            "Turn. You've got a gutshot to the best straight, it's $10 to call, $70 in the middle, and $200 behind a rec who calls rivers. Say the sum and your decision.",
          model:
            "Ten misses at $10 is $100, and there's $70 in there, so I need about $30 when it comes. He's got plenty and he calls. One ordinary river bet covers it. Call.",
          points: [
            "Ten misses for each hit",
            "Took the $70 off",
            "Compared about $30 with a bet he'd really call",
            "Said call, and because of him, not because $10 is cheap",
          ],
          explain:
            "About $35 by the exact count. A gutshot is a fold most of the time, and this is what the exception looks like: a tiny bet, a good pot and a payer.",
        },
      ],
    },
  ],
};

import type { Spot } from "../../../spot";
import type { Lesson } from "../../types";
import { stop, tens, tensRec, tensSmall } from "./spots";

const kingQueen: Spot = {
  id: "whole-hand.kq-three-barrels",
  hero: "BTN",
  cards: "Kd Qd",
  villains: {
    CO: {
      type: "maniac",
      tendencies: ["barrels-too-much"],
      notes: "Has bet three streets four times tonight. Two were nothing at all.",
    },
  },
  line: {
    pre: "CO raise 12, BTN call",
    flop: { cards: "Ks 9s 4d", acts: "CO bet 18, BTN call" },
    turn: { card: "6c", acts: "CO bet 45, BTN call" },
    river: { card: "2h", acts: "CO allin" },
  },
};

const nines: Spot = {
  id: "whole-hand.99-checked-twice",
  stack: 300,
  hero: "BTN",
  cards: "9h 9d",
  villains: {
    BB: { type: "rec", notes: "Quiet for two streets, then tends to bet if nobody else wants it." },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Kh 7s 4s", acts: "BB check, BTN check" },
    turn: { card: "2c", acts: "BB check, BTN check" },
    river: { card: "2d", acts: "BB bet 15" },
  },
};

const aces: Spot = {
  id: "whole-hand.aa-station-leads",
  stack: 300,
  hero: "CO",
  cards: "As Ac",
  villains: { BB: { type: "station", notes: "This is the second bet they've made since dinner." } },
  line: {
    pre: "CO raise 10, BB call",
    flop: { cards: "Th 7h 2c", acts: "BB check, CO bet 18, BB call" },
    turn: { card: "4d", acts: "BB check, CO bet 45, BB call" },
    river: { card: "9h", acts: "BB bet 100" },
  },
};

const topTwo: Spot = {
  id: "whole-hand.aj-top-two-nit",
  stack: 300,
  hero: "BTN",
  cards: "Ah Jh",
  villains: {
    BB: { type: "nit", notes: "Folded ace-queen face up earlier and nobody was surprised." },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Ad Jc 6s", acts: "BB check, BTN bet 14, BB call" },
    turn: { card: "9s", acts: "BB check, BTN bet 35, BB call" },
    river: { card: "4h", acts: "BB check, BTN bet 75, BB raise 200" },
  },
};

const tensRecSmall: Spot = {
  ...tensSmall,
  id: "whole-hand.tens-sixty-rec",
  villains: {
    BB: {
      type: "rec",
      notes: "Bets when they've got there. Hasn't tried a river bluff that anyone's seen.",
    },
  },
};

export const theToughSpot: Lesson = {
  id: "whole-hand.the-tough-spot",
  title: "Now somebody shoves",
  asks: "What do I do with a medium hand and a horrible bet?",
  summary: "Pocket tens, an ugly board, several times the pot. Find the one guess it all rests on.",
  teaches: ["bluff-catcher", "hero-call"],
  steps: [
    {
      id: "flop",
      title: "Tens on queen-jack-nine",
      table: stop(tens, "flop", 1),
      blocks: [
        {
          kind: "text",
          text: "Third hand. One question a street from here: what do you do, and why? Say the why out loud before you tap.\n\n$2/$5, $400 each. The big blind is a {maniac}. They raise their good hands on the flop, and they've shoved two rivers tonight, once with nine-high and once with a missed straight.",
        },
        {
          kind: "question",
          question: {
            id: "tens-flop",
            think: "choose",
            concepts: ["open-ender", "board-texture"],
            kind: "act",
            prompt: "You raised the button with tens. They check [Qs Jd 9d]. $42 in the middle.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "fine",
                why: "You'd like to see an eight or a king for nothing, and they might start bluffing early. It's a good option.",
              },
              {
                id: "half",
                act: "bet",
                size: 0.48,
                verdict: "best",
                why: "A pair, both ends of a straight, and a lot of what they have is worse. Nines, eights and stray kings all call.",
              },
              {
                id: "big",
                act: "bet",
                size: 1.3,
                verdict: "wrong",
                why: "It builds a big pot with third pair and asks to be raised off a good draw.",
              },
            ],
            explain:
              "A small bet gets worse pairs and worse draws to pay while you've still got two cards to come. If they raise, that's a proper decision. Tonight they only call, and that's worth writing down: this person **raises** good hands here.",
          },
        },
      ],
    },
    {
      id: "turn",
      title: "The five of hearts",
      table: stop(tens, "turn", 1),
      blocks: [
        {
          kind: "question",
          question: {
            id: "tens-turn",
            think: "choose",
            concepts: ["showdown-value", "maniac", "free-card"],
            kind: "act",
            prompt:
              "They called. The turn's the [5h] and they check. $82 in the middle, $360 behind. What do you do, and why?",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "best",
                why: "You're ahead a lot, you can win at the end without another chip going in, and a raise here would be miserable.",
              },
              {
                id: "half",
                act: "bet",
                size: 0.5,
                verdict: "fine",
                why: "Nines and draws still call. You just have to know what you're doing when a maniac makes it $180.",
              },
              {
                id: "big",
                act: "bet",
                size: 1,
                verdict: "wrong",
                why: "Folds the nines, gets called by jacks and queens. All the wrong people.",
              },
            ],
            explain:
              "Tens want to see the end cheaply. Checking also tells them something: that you're not in love with your hand. Against this person, telling them that has consequences, and you should be planning for them already.",
          },
        },
      ],
    },
    {
      id: "river",
      title: "The bet",
      table: { spot: tens },
      blocks: [
        {
          kind: "text",
          text: "The river's the [3d]. Third diamond, the one card you were hoping to dodge. They look at it, look at you, and push $360 into $82.",
        },
        {
          kind: "question",
          question: {
            id: "tens-river",
            think: "choose",
            concepts: ["bluff-catcher", "maniac"],
            kind: "act",
            prompt: "Your tens beat a bluff and that's all. What do you do, and why?",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "fine",
                why: "Plenty of good players fold here, and they're not wrong to feel sick. But “it's a huge bet” is half an argument. Go through what they'd have.",
              },
              {
                id: "call",
                act: "call",
                verdict: "best",
                why: "The price is steep and this is one of the few people who'll pay it for you often enough. Next screen: how you'd know that.",
              },
            ],
            explain:
              "Whatever you picked, you've got a feeling and a number of chips. Neither one's an answer. Let's do it properly, in the order you'd do it at the table.",
          },
        },
      ],
    },
    {
      id: "what-shoves",
      title: "What would do this?",
      table: { spot: tens },
      blocks: [
        {
          kind: "text",
          text: "Take each hand they could hold and play it their way. They called the flop. They checked the turn. **Would that hand have done those things, and would it shove now?**",
        },
        {
          kind: "question",
          question: {
            id: "sort-shoves",
            think: "read",
            concepts: ["polar", "range", "combo"],
            kind: "sort",
            prompt: "You bet $20 on the flop, they called. The turn went check, check. Now $360.",
            buckets: [
              { id: "beats", label: "Got there" },
              { id: "bluff", label: "Bluffing" },
              { id: "no", label: "Doesn't fit" },
            ],
            items: [
              {
                id: "flushes",
                label: "Two diamonds",
                hands:
                  "Ad8d, Ad7d, Ad6d, Ad5d, Ad4d, Ad2d, Kd8d, Kd7d, Kd6d, Kd5d, 8d7d, 8d6d, 8d5d, 7d6d, 7d5d, 6d5d, 6d4d, 5d4d, 5d2d, 4d2d",
                in: "beats",
                why: "They'd have raised some of these on the flop. Leave them all in to be fair to the bet.",
              },
              {
                id: "straights",
                label: "K-T and T-8",
                hands: "KT, T8",
                in: "no",
                why: "Flopped straights, on a board with two diamonds, by somebody who raises good hands. They'd have told you by now. And you've got two of the tens.",
              },
              {
                id: "two-pair",
                label: "Q-J, Q-9, J-9",
                hands: "QJ, Q9, J9",
                in: "no",
                why: "The same. Then after a flush comes in, they'd be shoving into it.",
              },
              {
                id: "queens",
                label: "A queen, like K-Q or Q-8",
                hands: "KQ, Q8, Q7",
                in: "no",
                why: "Who gets called by worse for $360? Queens bet $60 here, or check.",
              },
              {
                id: "missed",
                label: "K-8, K-7, 8-7, 8-6 offsuit",
                hands: "K8o, K7o, 87o, 86o",
                in: "bluff",
                why: "Needed a ten, or a ten and a prayer. Nothing now.",
              },
              {
                id: "nines",
                label: "A nine",
                hands: "98, 97, 96s",
                in: "bluff",
                why: "A small pair that can't win by checking. The kind of hand this person sets fire to.",
              },
            ],
            explain:
              "20 flushes on one side. 75 hands on the other that missed or nearly did. They won't shove all of those, and that's the next question.\n\nLook at the middle of their range, though. Queens and jacks don't do this. It's {polar}: a flush, or nothing.",
          },
        },
      ],
    },
    {
      id: "the-price",
      title: "How many bluffs do you need?",
      table: { spot: tens },
      blocks: [
        {
          kind: "math",
          title: "$360 to call",
          lines: [
            { say: "You're playing for", sum: "82 + 360 + 360", is: 802, unit: "$" },
            { say: "So you need to be good", sum: "360 / 802", is: 45, unit: "%" },
            {
              say: "Give them ten sly straights and sets on top of the flushes",
              sum: "20 + 10",
              is: 30,
              unit: "",
            },
            { say: "Then the bluffs you need are", sum: "30 * 0.45 / 0.55", is: 25, unit: "" },
            { say: "Out of the 75 they could have", sum: "25 / 75", is: 33, unit: "%" },
          ],
        },
        {
          kind: "text",
          text: "So the whole decision comes down to one guess: **does this person shove at least a third of their misses?**\n\nYou can't work that out. No amount of staring at the board helps. But you've seen it, twice tonight, and both times it was a miss. That isn't proof. It's enough for a call.",
        },
        {
          kind: "question",
          question: {
            id: "load-bearing",
            think: "predict",
            concepts: ["bluff-catcher", "read"],
            kind: "choice",
            prompt:
              "Which of these, if it turned out to be false, would do the most to turn the call into a fold?",
            options: [
              {
                id: "queens",
                label: "“They wouldn't shove a queen.”",
                verdict: "best",
                why: "There are 36 or so of those in that pile. Add them to the flushes and you need about 54 bluffs out of 75. Nobody's that reliable.",
              },
              {
                id: "tens",
                label: "“I've got two tens, so they have fewer straights.”",
                verdict: "wrong",
                why: "True, and worth a few hands. They'd have raised straights on the flop anyway.",
              },
              {
                id: "beat",
                label: "“I had them beat on the turn.”",
                verdict: "wrong",
                why: "You did, most likely. That's history. The question is what shoves now.",
              },
            ],
            explain:
              "Every hard call has a sentence like that holding it up. Find it, and you've stopped arguing with yourself about the pot, the board and the last hand. You're only asking whether one thing about one person is true.",
          },
        },
      ],
    },
    {
      id: "change-it",
      title: "Same tens",
      blocks: [
        {
          kind: "what-if",
          whatIf: {
            id: "tens-change",
            title: "Tens, facing a bet",
            start: {
              table: { spot: tens },
              question: {
                id: "tens-again",
                think: "choose",
                concepts: ["bluff-catcher", "maniac"],
                kind: "act",
                prompt: "The maniac, all in for $360. Final answer.",
                options: [
                  {
                    id: "fold",
                    act: "fold",
                    verdict: "fine",
                    why: "You'd be right if they shoved queens too. You haven't seen that.",
                  },
                  {
                    id: "call",
                    act: "call",
                    verdict: "best",
                    why: "Needs a third of their misses, and you've watched them shove two.",
                  },
                ],
                explain:
                  "Call, turn over the tens, and be ready to look silly a good part of the time. At this price you're allowed to be wrong that often.",
              },
            },
            twists: [
              {
                id: "the-rec",
                changes: "player",
                from: "start",
                say: "Same cards, same $360. It's a rec, who hasn't put a stack in without a big hand yet.",
                table: { spot: tensRec },
                question: {
                  id: "tens-rec",
                  think: "choose",
                  concepts: ["bluff-catcher", "rec"],
                  kind: "act",
                  prompt: "What do you do?",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "best",
                      why: "They'd need 25 bluffs and they've shown you none.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "wrong",
                      why: "“It's too big to be real” is something people say about real hands. When a rec bets four times the pot after a flush comes in, they've got a flush.",
                    },
                  ],
                  explain:
                    "The flushes are still there: a rec calls the flop with any two diamonds, and checks the turn. K-T and T-8 are more likely too, because they don't raise as much. What's missing is the bluffs. It could happen. It doesn't happen half the time.",
                },
                shift:
                  "The cards they can have are nearly the same. The third of their misses that you needed isn't there, and that was the whole call.",
              },
              {
                id: "sixty",
                changes: "size",
                from: "start",
                say: "Back to the maniac. Instead of shoving, they bet $60.",
                table: { spot: tensSmall },
                question: {
                  id: "tens-sixty",
                  think: "choose",
                  concepts: ["pot-odds", "bluff-catcher"],
                  kind: "act",
                  prompt: "$60 into $82.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "wrong",
                      why: "You needed 45% before. Now it's 30%, from the same person.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "best",
                      why: "Cheaper, and the same busted hands bet it. Some queens join in as well, and you've still got enough.",
                    },
                    {
                      id: "shove",
                      act: "allin",
                      verdict: "wrong",
                      why: "Now you're the one asking a flush to fold.",
                    },
                  ],
                  explain:
                    "At this size, queens and jacks might bet for value too, so their range has a middle again. That's a few more hands that beat you, against a much better price. It comes out as an easy call.",
                },
                shift:
                  "Two things moved in opposite directions. The bet's more likely to be an honest medium hand, and you need to be right a lot less often. The price moved more.",
              },
            ],
            lesson:
              "One hand, a call, a fold and a call. Tens never changed value. They beat bluffs in all three. The question was how many there were, and what it cost to find out.",
          },
        },
      ],
    },
    {
      id: "change-your-mind",
      title: "Before you call it",
      table: { spot: tens },
      blocks: [
        {
          kind: "question",
          question: {
            id: "what-would-change",
            think: "choose",
            concepts: ["read", "bluff-catcher"],
            kind: "say",
            prompt:
              "Finish it off. You're calling the maniac's shove with tens. Say why, and what you'd have to know to fold.",
            model:
              "I need about 45%. Queens and straights don't get here, so it's flushes against missed straights and nines, and I've seen this person shove a miss. I'd fold if I knew they shoved top pair for value, or if they'd gone quiet for an hour and this was their first big bet.",
            points: [
              "The rough price",
              "What beats you, and what doesn't fit",
              "The sentence about them that it rests on",
              "Something you could see that would make it a fold",
            ],
            explain:
              "If nothing could make you fold, you're not thinking about them, you're thinking about how much you want to see it. The last point is there to catch that.",
          },
        },
        {
          kind: "callout",
          tone: "trap",
          title: "The good story",
          text: "The {hero-call} everybody talks about on the drive home is one in a pile. You don't hear about the nine folds that saved the money for it. Most of the time, at our stakes, a huge river bet from somebody who doesn't do this is what it looks like.",
        },
      ],
    },
  ],
  takeaways: [
    "Play each of their hands from the flop: would it have done all this?",
    "Get the price. Then ask how many bluffs you need, out of how many they could have.",
    "Find the one sentence about them that it rests on. If you haven't seen it, fold.",
    "Same cards, same board, different person: it can be a call and it can be a fold.",
  ],
  drills: [
    {
      id: "three-barrels-and-a-king",
      tags: {
        level: 2,
        players: ["maniac"],
        street: "flop",
        depth: "normal",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [],
      whatIf: {
        id: "kq-barrels",
        title: "Top pair, and the bets keep coming",
        start: {
          table: stop(kingQueen, "flop", 1),
          question: {
            id: "kq-flop",
            think: "choose",
            concepts: ["maniac", "giving-rope"],
            kind: "act",
            prompt:
              "They raised, you called with king-queen. [Ks 9s 4d], and they bet $18 into $27. What do you do, and why?",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "wrong",
                why: "Top pair, to the first bet from someone who bets this with anything.",
              },
              {
                id: "call",
                act: "call",
                verdict: "best",
                why: "You're ahead of nearly all of it, and they'll keep going if you let them.",
              },
              {
                id: "raise",
                act: "raise",
                size: 1,
                verdict: "fine",
                why: "Spades and kings might pay. The junk stops here, and the junk was going to bet twice more.",
              },
            ],
            explain:
              "Decide now that you're calling three times on ordinary cards. It's much easier now than it'll be at $125.",
          },
        },
        twists: [
          {
            id: "kq-turn",
            changes: "action",
            from: "last",
            say: "You call. The turn's the [6c]. They bet $45.",
            table: stop(kingQueen, "turn", 1),
            question: {
              id: "kq-turn",
              think: "choose",
              concepts: ["maniac"],
              kind: "act",
              prompt: "$45 into $63.",
              options: [
                {
                  id: "fold",
                  act: "fold",
                  verdict: "wrong",
                  why: "Folding top pair to the second bet is how people lose to this person all night.",
                },
                {
                  id: "call",
                  act: "call",
                  verdict: "best",
                  why: "A six changed nothing, and neither did they.",
                },
                {
                  id: "shove",
                  act: "allin",
                  verdict: "wrong",
                  why: "It would save them from the third bluff.",
                },
              ],
              explain: "You planned this one. The bet's bigger because the pot is.",
            },
            shift:
              "Nothing about them or the board. Only the amount, and you knew that was coming.",
          },
          {
            id: "kq-river",
            changes: "action",
            from: "last",
            say: "You call. The river's the [2h]. They're all in.",
            table: { spot: kingQueen },
            question: {
              id: "kq-river",
              think: "choose",
              concepts: ["bluff-catcher", "pot-odds", "maniac"],
              kind: "act",
              prompt: "$125 to call, $278 in the middle.",
              options: [
                {
                  id: "fold",
                  act: "fold",
                  verdict: "wrong",
                  why: "You need 31%. All the spades missed, and queen-jack, jack-ten and eight-seven did too.",
                },
                {
                  id: "call",
                  act: "call",
                  verdict: "best",
                  why: "Two of the four they showed you were nothing. One in three is all you're asking for.",
                },
              ],
              explain:
                "The sentence it rests on: “they bet three streets with nothing”. You've seen it twice. The things that beat you are two pairs, sets and ace-king, and they do have them. Just not two times in three.",
            },
            shift:
              "The missed draws changed teams. On the turn they were drawing against you, and now they're why you're calling.",
          },
        ],
        lesson:
          "If you can say on the flop “I'm calling three”, the river's just keeping your word.",
      },
    },
    {
      id: "nobody-wanted-it",
      tags: {
        level: 2,
        players: ["rec"],
        street: "flop",
        depth: "deep",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [],
      whatIf: {
        id: "nines-run",
        title: "Nines on king-high",
        start: {
          table: stop(nines, "flop", 1),
          question: {
            id: "nines-flop",
            think: "choose",
            concepts: ["showdown-value", "pot-control"],
            kind: "act",
            prompt:
              "You raised with nines. [Kh 7s 4s], and they check. $21 in the middle. What do you do, and why?",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "best",
                why: "One bet's worth of value at most, and it'll be there later. Kings don't fold, and most of what does was losing.",
              },
              {
                id: "third",
                act: "bet",
                size: 0.33,
                verdict: "fine",
                why: "Sevens and fours pay a little. It's a reasonable $7.",
              },
              {
                id: "big",
                act: "bet",
                size: 1,
                verdict: "wrong",
                why: "You've folded everything you beat.",
              },
            ],
            explain:
              "Second-best kind of hand: usually ahead, never thrilled about it. It wants a small pot and to see the end.",
          },
        },
        twists: [
          {
            id: "nines-river",
            changes: "action",
            from: "last",
            say: "You check. The turn's the [2c], and it goes check, check again. The river's the [2d], and they bet $15.",
            table: { spot: nines },
            question: {
              id: "nines-river",
              think: "choose",
              concepts: ["bluff-catcher", "stab", "rec"],
              kind: "act",
              prompt: "$15 into $21.",
              options: [
                {
                  id: "fold",
                  act: "fold",
                  verdict: "wrong",
                  why: "What did they see? You checking twice. You've told them this pot's free.",
                },
                {
                  id: "call",
                  act: "call",
                  verdict: "best",
                  why: "You need 29%. About half of this is somebody trying to buy an unwanted pot.",
                },
                {
                  id: "raise",
                  act: "raise",
                  size: 1,
                  verdict: "wrong",
                  why: "Kings and deuces call, everything you beat folds.",
                },
              ],
              explain:
                "“Recs don't bluff rivers” is a decent rule for big bets into people who've shown strength. This is a small bet at someone who's shown none. A king would often have bet the turn, after you checked the flop. Ask what you told them before you ask what they told you.",
            },
            shift:
              "On the flop you were deciding whether to bet. Checking twice changed what **their** bet means: more people take a stab at a pot that's lying on the floor.",
          },
        ],
        lesson:
          "When you check for a cheap showdown against somebody who takes stabs, part of the deal is calling one.",
      },
    },
    {
      id: "aces-and-a-heart",
      tags: {
        level: 1,
        players: ["station"],
        street: "turn",
        depth: "deep",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [],
      whatIf: {
        id: "aces-run",
        title: "Aces, and then a heart",
        start: {
          table: stop(aces, "turn", 1),
          question: {
            id: "aa-turn",
            think: "choose",
            concepts: ["station", "value-target"],
            kind: "act",
            prompt:
              "Aces on [Th 7h 2c 4d]. They called $18 and they check. $57 in the middle. What do you do, and why?",
            options: [
              { id: "check", act: "check", verdict: "wrong", why: "They came here to call you." },
              {
                id: "half",
                act: "bet",
                size: 0.4,
                verdict: "fine",
                why: "It gets called. So does more.",
              },
              {
                id: "big",
                act: "bet",
                size: 0.8,
                verdict: "best",
                why: "Tens, sevens, hearts, gutshots, a mood. Charge them all.",
              },
            ],
            explain: "Easy so far.",
          },
        },
        twists: [
          {
            id: "aa-river",
            changes: "action",
            from: "last",
            say: "They call $45. The river's the [9h], and before you can move they bet $100.",
            table: { spot: aces },
            question: {
              id: "aa-river",
              think: "choose",
              concepts: ["station", "donk-bet"],
              kind: "act",
              prompt: "$100 into $147. What do you do, and why?",
              options: [
                {
                  id: "fold",
                  act: "fold",
                  verdict: "best",
                  why: "Second bet of the night, on the card that finishes a flush and two straights. You're good about one time in fifty.",
                },
                {
                  id: "call",
                  act: "call",
                  verdict: "wrong",
                  why: "You need 29%. Where's it coming from? This person has never bet a ten in their life. They call with tens.",
                },
                {
                  id: "raise",
                  act: "allin",
                  verdict: "wrong",
                  why: "To fold out a hand they've waited since dinner for.",
                },
              ],
              explain:
                "The better your hand looks, the harder this is, and the hand's got nothing to do with it. Two aces and two nines are the same here: they beat a bluff. There isn't a bluff.",
            },
            shift:
              "On the turn, aces were ahead of almost everything. One card and one bet later they beat almost nothing that would do this. The bet moved it more than the card did.",
          },
        ],
        lesson:
          "Overpair, monster, third pair: once somebody makes a bet that only a big hand makes, they're all bluff-catchers. Then it's just whether they bluff.",
      },
    },
    {
      id: "top-two-and-a-nit",
      tags: {
        level: 3,
        players: ["nit"],
        street: "turn",
        depth: "deep",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [],
      whatIf: {
        id: "nit-run",
        title: "Top two pair",
        start: {
          table: stop(topTwo, "turn", 1),
          question: {
            id: "at-turn",
            think: "choose",
            concepts: ["value-target", "nit"],
            kind: "act",
            prompt:
              "Ace-jack on [Ad Jc 6s 9s]. They called $14. They check. $49 in the middle. What do you do, and why?",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "wrong",
                why: "A-Q and A-K are here now. They might not be by the river.",
              },
              {
                id: "good",
                act: "bet",
                size: 0.7,
                verdict: "best",
                why: "Good aces call. That's who a nit has on this board.",
              },
              {
                id: "over",
                act: "bet",
                size: 2,
                verdict: "wrong",
                why: "A nit folds ace-queen face up. You've seen it.",
              },
            ],
            explain: "Aces with a worse second card, for one more street and maybe another.",
          },
        },
        twists: [
          {
            id: "at-river",
            changes: "action",
            from: "last",
            say: "They call $35. The river's the [4h]. You bet $75, and they make it $200.",
            table: { spot: topTwo },
            question: {
              id: "at-river",
              think: "choose",
              concepts: ["nit", "pot-odds", "bluff-catcher"],
              kind: "act",
              prompt: "$125 more, $394 in the middle. What do you do, and why?",
              options: [
                {
                  id: "fold",
                  act: "fold",
                  verdict: "best",
                  why: "Sixes, nines, fours, and the one way left to have jacks. The odd worse two pair doesn't get you to 24%.",
                },
                {
                  id: "call",
                  act: "call",
                  verdict: "wrong",
                  why: "You'd need a nit to raise the river with ace-queen, or to be bluffing. Both would be firsts.",
                },
                {
                  id: "shove",
                  act: "allin",
                  verdict: "wrong",
                  why: "It's $41 more for them. They aren't folding a set for $41.",
                },
              ],
              explain:
                "It hurts, since only eleven hands beat you. That's the wrong eleven to count from. Start from what this person **raises rivers with**, and those eleven are nearly all of it. Against a whale, who raises ace-nine for the fun of it, you'd call and not think twice.",
            },
            shift:
              "Two pair was a big hand against what they'd call with. Against what they'd raise with it's a bluff-catcher, and they don't bluff.",
          },
        ],
        lesson:
          "How many hands beat you on this board is one question. How many of the hands that would do this beat you is the one you're paid for.",
      },
    },
    {
      id: "find-the-sentence",
      tags: { level: 2 },
      questions: [
        {
          id: "sentence",
          think: "predict",
          concepts: ["read", "bluff-catcher"],
          kind: "sort",
          prompt:
            "Five people explain a big river call. Whose reason, if it's true, is really about the bet they're facing?",
          buckets: [
            { id: "holds", label: "Holds it up" },
            { id: "decor", label: "Decoration" },
          ],
          items: [
            {
              id: "seen",
              label: "“I've seen them bet a missed flush like this, twice.”",
              in: "holds",
            },
            {
              id: "set",
              label: "“They raise sets on the flop, so they can't have one.”",
              in: "holds",
            },
            {
              id: "pretty",
              label: "“I had an overpair.”",
              in: "decor",
              why: "It beats the same bluffs that third pair does.",
            },
            {
              id: "pot",
              label: "“There was already so much in there.”",
              in: "decor",
              why: "That's the price, and the price is worth knowing. It isn't a reason they'd be bluffing.",
            },
            {
              id: "look",
              label: "“They looked nervous.”",
              in: "decor",
              why: "People look nervous with the nuts. Unless you've seen this one do it with nothing, leave it out.",
            },
          ],
          explain:
            "The ones that hold it up are about what this person does with particular hands. You could be wrong about them, and you could find out. The rest would be true whether they had it or not.",
        },
      ],
    },
    {
      id: "price-of-a-shove",
      tags: { level: 1 },
      questions: [
        {
          id: "shove-price",
          think: "predict",
          concepts: ["pot-odds"],
          kind: "number",
          prompt:
            "$100 in the middle and somebody shoves for $200. How often does your call need to be good?",
          hint: "What you put in, over everything once you've put it in.",
          answer: 40,
          within: 2,
          unit: "%",
          explain: "200 out of 500. Twice the pot, and you still only need two in five.",
        },
        {
          id: "shove-bluffs",
          think: "predict",
          concepts: ["pot-odds", "bluff-to-value"],
          kind: "number",
          prompt:
            "Say 18 of the hands they'd shove beat you. How many bluffs do they need, for a call to break even at that price?",
          hint: "You want bluffs to be 40% of the total. So 18 is the other 60%.",
          answer: 12,
          within: 1,
          unit: "combos",
          explain:
            "18 is 60% of 30, so 12 bluffs. Now you can ask a question you might know the answer to: can I name twelve?",
        },
      ],
    },
    {
      id: "polite-bet",
      table: { spot: tensRecSmall },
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
          id: "polite-price",
          think: "predict",
          concepts: ["pot-odds"],
          kind: "number",
          prompt:
            "Tens again, and this time a rec bets $60 into $82. How often do you need to be good?",
          answer: 30,
          within: 2,
          unit: "%",
          explain: "60 out of 202.",
        },
        {
          id: "polite-read",
          think: "read",
          concepts: ["range", "rec"],
          kind: "pick",
          prompt:
            "Which of these does a rec, who bets when they get there, bet $60 with on this river?",
          options: [
            { id: "flush", label: "[Ad 6d]", right: true },
            {
              id: "two",
              label: "[Qh Jc]",
              right: true,
              why: "Slowed down by the wet board on the turn, or hoping you'd bet.",
            },
            {
              id: "missed",
              label: "[Kh 8c]",
              right: false,
              why: "It missed. A maniac bets it. This one checks and says “nice hand”.",
            },
            { id: "nine", label: "[9c 8c]", right: false, why: "They'd check a nine and hope." },
            { id: "straight", label: "[8h Th]", right: true },
          ],
          explain:
            "Flushes, straights, two pair. The nines and busted eights that a maniac would fire with just check here.",
        },
        {
          id: "polite-act",
          think: "choose",
          concepts: ["bluff-catcher", "rec"],
          kind: "act",
          prompt: "So?",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "It's a better price and it's still a better price on a losing hand. You're good about one time in six.",
            },
            {
              id: "call",
              act: "call",
              verdict: "fine",
              why: "You're not setting much on fire. If they'd shown you one stab at a checked pot tonight, this would be right.",
            },
            {
              id: "raise",
              act: "allin",
              verdict: "wrong",
              why: "They've just told you they've got it.",
            },
          ],
          explain:
            "A small bet isn't a weak bet until it comes from somebody who bets small when they're weak. This one bets when they've got it. On a dry board where nothing had arrived, you'd look them up. Here everything has.",
        },
      ],
    },
    {
      id: "what-would-you-need",
      table: { spot: tensRec },
      tags: {
        level: 2,
        players: ["rec"],
        street: "river",
        depth: "normal",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "need-to-see",
          think: "predict",
          concepts: ["read", "population-read"],
          kind: "choice",
          prompt:
            "You're folding tens to the rec's $360. What would you have to have seen tonight to call?",
          options: [
            {
              id: "loose",
              label: "Them playing two hands in three before the flop",
              verdict: "wrong",
              why: "That tells you they arrive with more junk. It doesn't say they bet it.",
            },
            {
              id: "flop",
              label: "Them betting a flop with nothing",
              verdict: "wrong",
              why: "$15 on a flop and $360 on a river are different hobbies. Plenty of people have the first one.",
            },
            {
              id: "shown",
              label: "Them called on a big river bet, turning over a missed draw",
              verdict: "best",
              why: "The same action with the same kind of hand, and somebody paid to see it.",
            },
          ],
          explain:
            "Match the evidence to the spot: big bet, river, nothing. If you've got that, once, you're allowed to wonder. If you've got it twice, it's a different player from the one you sat down with.",
        },
      ],
    },
  ],
};

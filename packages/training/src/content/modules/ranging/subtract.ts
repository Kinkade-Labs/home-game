import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";
import { tags, tenHigh } from "./spots";

const flopBet = { street: "flop", acts: 2 } as const;

const aceHighDry = vary(tenHigh, {
  id: "ranging.ace-seven-deuce",
  line: { flop: { cards: "Ad 7s 2h", acts: "BB check, BTN bet 12, BB call" }, turn: null },
});
const bigBet = vary(tenHigh, {
  id: "ranging.ten-high-thirty",
  line: { flop: { cards: "Th 8h 4c", acts: "BB check, BTN bet 30, BB call" }, turn: null },
});
const sitsOnSets = vary(tenHigh, {
  id: "ranging.ten-high-slowplayer",
  villains: {
    BB: {
      type: "rec",
      tendencies: ["slowplays"],
      notes: "Called twice with a set of nines on a wet board tonight and raised the river.",
    },
  },
});

const twoBets = vary(tenHigh, {
  id: "ranging.ten-high-two-bets",
  line: {
    turn: { card: "2d", acts: "BB check, BTN bet 30, BB call" },
    river: { card: "Kc", acts: "BB check" },
  },
});

const kingNine: Spot = {
  id: "ranging.king-nine-four",
  hero: "BTN",
  cards: "Ac Ks",
  villains: { BB: { type: "rec" } },
  line: { pre: "BTN raise 10, BB call", flop: { cards: "Kd 9d 4s", acts: "BB check, BTN bet 15" } },
};
const nitCallsFlop: Spot = {
  id: "ranging.nit-jack-high",
  hero: "HJ",
  cards: "Ah Ad",
  villains: { BTN: { type: "nit" } },
  line: {
    pre: "HJ raise 10, CO fold, BTN call, SB fold, BB fold",
    flop: { cards: "Js 8d 3c", acts: "HJ bet 15, BTN call" },
    turn: { card: "5h", acts: "" },
  },
};
const pairedEights: Spot = {
  id: "ranging.paired-eights",
  stack: 250,
  hero: "CO",
  cards: "Kh Kc",
  villains: { BB: { type: "rec" } },
  line: { pre: "CO raise 10, BB call", flop: { cards: "8c 8d 3h", acts: "BB check, CO bet 10" } },
};
const stationHand: Spot = {
  id: "ranging.station-queen-high",
  hero: "BTN",
  cards: "As Qs",
  villains: {
    BB: { type: "station", notes: "Called a flop bet with ace-five high and showed it proudly." },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Qd 7c 3h", acts: "BB check, BTN bet 14, BB call" },
    turn: { card: "Jc", acts: "BB check, BTN bet 40, BB call" },
    river: { card: "2d", acts: "BB check" },
  },
};
const regFloats: Spot = {
  id: "ranging.reg-float",
  stack: 300,
  hero: "CO",
  cards: "Ts Td",
  villains: {
    BTN: { type: "reg", notes: "Called a flop with nothing earlier and took it on the turn." },
  },
  line: {
    pre: "CO raise 10, BTN call, SB fold, BB fold",
    flop: { cards: "Kd 7s 4c", acts: "CO bet 10, BTN call" },
    turn: { card: "2h", acts: "CO check, BTN bet 20" },
  },
};
const nitTiny: Spot = {
  id: "ranging.nit-six-dollars",
  hero: "CO",
  cards: "Kc Kd",
  villains: { BB: { type: "nit" } },
  line: {
    pre: "CO raise 10, BB call",
    flop: { cards: "Qh 9h 5s", acts: "BB check, CO bet 6, BB call" },
    turn: { card: "2c", acts: "BB check" },
  },
};
const nitFull = vary(nitTiny, {
  id: "ranging.nit-twenty-two-dollars",
  line: { flop: { cards: "Qh 9h 5s", acts: "BB check, CO bet 22, BB call" } },
});

export const SUBTRACT: Lesson = {
  id: "ranging.subtract",
  title: "What would have done something else?",
  asks: "They called. What's left?",
  summary:
    "Go through their hands and ask each one what it wanted to do. If it didn't do it, take it out.",
  teaches: ["float", "range"],
  needs: ["ranging.starting-point"],
  steps: [
    {
      id: "will-it-move",
      title: "First, look at it from her side",
      table: { spot: tenHigh, at: flopBet },
      blocks: [
        {
          kind: "text",
          text: "The {rec} called your $10 from the big blind with about a quarter of all hands. The flop is [Th 8h 4c], she checks, you bet $12 into $21. She's thinking.\n\nSay she has [8s 8d]. Three eights, a lovely hand. But there are two cards to come, and it isn't only your cards that can beat her.",
        },
        {
          kind: "question",
          question: {
            id: "wince",
            think: "read",
            concepts: ["dynamic", "set"],
            kind: "pick",
            prompt: "Which turn cards would make her wince with three eights?",
            hint: "Which cards finish a flush or a straight for somebody?",
            options: [
              { id: "heart", label: "[2h]", right: true, why: "Two hearts just became a flush." },
              {
                id: "seven",
                label: "[7s]",
                right: true,
                why: "J-9 and 9-6 are straights now, and both of those like calling flops.",
              },
              {
                id: "queen",
                label: "[Qc]",
                right: true,
                why: "J-9 again, from the other end: eight, nine, ten, jack, queen.",
              },
              {
                id: "king",
                label: "[Ks]",
                right: false,
                why: "It would frighten a pair of tens. A set doesn't care about an {overcard}.",
              },
              {
                id: "four",
                label: "[4d]",
                right: false,
                why: "Now she has a full house. She'd like another one of those.",
              },
            ],
            explain:
              "Count them all and it's 28 of the 47 cards she can't see. More than half the deck puts out a flush or a straight that beats three of a kind. If you were her, would you wait?",
          },
        },
      ],
    },
    {
      id: "wet-or-dry",
      title: "Two questions for any flop",
      blocks: [
        {
          kind: "text",
          text: "That was one flop. Give her three sevens on [Ad 7s 2h] and do it again. Now the only cards that can hurt are a three, a four or a five, twelve in all, and only if you're holding something like 5-4.\n\nBefore you read anybody's call, ask the board two things. They take five seconds.",
        },
        {
          kind: "compare",
          head: ["", "[Th 8h 4c]", "[Ad 7s 2h]"],
          rows: [
            [
              "Who's got a reason to stay?",
              "Any pair, any two hearts, J-9, 9-7, 7-6, Q-J",
              "An ace, a seven, a pocket pair",
            ],
            ["Can the next card change who's winning?", "More than half of them", "Hardly any"],
            ["So a big hand…", "wants the money in now", "can take its time"],
          ],
        },
        {
          kind: "text",
          text: "People call the first kind {wet} and the second kind {dry}. The next module takes boards apart properly. For reading a call you need the bottom row: **on a board that can change, big hands hurry. On one that can't, they don't have to.** Hold on to that for the next ten minutes.",
        },
      ],
    },
    {
      id: "three-piles",
      title: "Raise, call or fold?",
      table: { spot: tenHigh, at: flopBet },
      blocks: [
        {
          kind: "text",
          text: "Back to the ten-high flop. Your $12 is out there and she still hasn't moved, so do her thinking for her, one group at a time. You know one thing about her: she raised two pair on a flop an hour ago and she was quick about it.",
        },
        {
          kind: "question",
          question: {
            id: "sort-ten-high",
            think: "read",
            concepts: ["range", "combo"],
            kind: "sort",
            prompt: "What does each of these *want* to do about $12?",
            buckets: [
              { id: "raise", label: "Raise" },
              { id: "call", label: "Call" },
              { id: "fold", label: "Fold" },
            ],
            items: [
              {
                id: "hearts",
                label: "Two hearts, like [Ah 7h]",
                hands:
                  "AhQh, AhJh, Ah9h, Ah7h, Ah6h, Ah5h, Ah4h, Ah3h, Ah2h, KhQh, KhJh, Kh9h, Kh7h, QhJh, Qh9h, Jh9h, 9h7h, 7h6h, 7h5h, 6h5h, 6h4h, 5h4h",
                in: "call",
                why: "A few people raise these. Most live players call and hope.",
              },
              {
                id: "eights",
                label: "Eights: A-8 down to 8-6",
                hands: "A8, K8s, Q8s, J8s, 98, 87s, 86s",
                in: "call",
                why: "It's a pair and it's $12.",
              },
              {
                id: "two-pair",
                label: "T-8 suited",
                hands: "T8s",
                in: "raise",
                why: "Two pair, and even more nervous than a set.",
              },
              {
                id: "open-enders",
                label: "J-9, 9-7 and 7-6, no hearts",
                hands: "Js9s, Jd9d, Jc9c, 9s7s, 9d7d, 9c7c, 7s6s, 7d6d, 7c6c",
                in: "call",
              },
              {
                id: "tens",
                label: "Tens: A-T, K-T, Q-T, J-T, T-9",
                hands: "AT, KT, QT, JT, T9",
                in: "call",
              },
              {
                id: "sets",
                label: "Sets: T-T, 8-8, 4-4",
                hands: "TT, 88, 44",
                in: "raise",
                why: "You did the count for her. She wants the money in now.",
              },
              {
                id: "overs",
                label: "K-Q, K-J, A-J, A-9 offsuit",
                hands: "KQo, KJo, AJo, A9o",
                in: "fold",
                why: "A curious rec peels one with some of these. Mostly they go.",
              },
              { id: "tiny", label: "3-3 and 2-2", hands: "33, 22", in: "fold" },
            ],
            explain:
              "Now she calls. You haven't seen a card and you can throw away two of your three piles. The nine {combo|combos} of sets and two pair wanted to raise and didn't. The 54 with nothing wanted out and would be out. What called is the pile in the middle: tens, eights and draws. (These eight groups are most of her hands. The rest sort the same way.)",
          },
        },
      ],
    },
    {
      id: "watch-it-shrink",
      title: "She calls. Watch it shrink",
      table: { spot: tenHigh, at: flopBet },
      blocks: [
        {
          kind: "text",
          text: "That's the whole method. You don't guess what a call “means”. You ask each group what it wanted, and take out the ones that wanted something else and could have had it.\n\nShe started this flop with 264 combos. After one call she has about 164.",
        },
        {
          kind: "range",
          title: "What's left after the call",
          board: "Th 8h 4c",
          layers: [
            { label: "Folded", range: "AJo, A9o, AQo, KQo, KJo, 33, 22", tone: "gone" },
            {
              label: "Only calls in hearts",
              range: "AQs-AJs, A9s, A7s-A5s, A3s-A2s, KQs-KJs, K9s, K7s",
              tone: "air",
            },
            { label: "Straight draws", range: "QJ, Q9s, J9s, 97s, 76s, 75s, 65s", tone: "draw" },
            {
              label: "Pairs that call",
              range:
                "AT, KT, QT, JT, T9, JJ, A8, K8s, Q8s, J8s, 98, 87s, 86s, 99, 77-55, A4s, 64s, 54s",
              tone: "medium",
            },
            { label: "Would have raised", range: "TT, 88, 44, T8s", tone: "accent" },
          ],
          note: "The grid can't show suits or your own two cards, so its totals run a bit high. The pale squares are the ones to take out.",
        },
        {
          kind: "spectrum",
          title: "Before and after $12",
          rows: [
            {
              label: "On the flop, 264 combos",
              parts: [
                { label: "Sets and two pair", share: 3, tone: "value" },
                { label: "Tens and jacks", share: 17, tone: "accent" },
                { label: "Eights", share: 14, tone: "medium" },
                { label: "Smaller pairs", share: 15, tone: "medium" },
                { label: "Draws", share: 21, tone: "draw" },
                { label: "Nothing", share: 30, tone: "air" },
              ],
            },
            {
              label: "After the call, 164 combos",
              parts: [
                { label: "Tens and jacks", share: 27, tone: "accent" },
                { label: "Eights", share: 22, tone: "medium" },
                { label: "Smaller pairs", share: 18, tone: "medium" },
                { label: "Draws", share: 33, tone: "draw" },
              ],
            },
          ],
          note: "Both ends came off and the middle got thicker. In real life a few sets and a few king-queens sneak through. The shape is what you're after.",
        },
      ],
    },
    {
      id: "same-call-other-board",
      title: "The board decides what a call says",
      table: { spot: aceHighDry, at: flopBet },
      blocks: [
        {
          kind: "text",
          text: "Same two people, same cards in your hand, same $12. But the flop is [Ad 7s 2h].\n\nShe has nine combos of sets and two pair here as well: 7-7, 2-2, and A-7 and A-2 suited. It's the same nine by pure luck. She calls.",
        },
        {
          kind: "question",
          question: {
            id: "sets-on-dry",
            think: "read",
            concepts: ["dry", "slowplay"],
            kind: "choice",
            prompt: "What happened to her sets?",
            options: [
              {
                id: "still-there",
                label: "Most are still in the call. You can't cross them off",
                verdict: "best",
                why: "Nothing's coming that scares her, so nothing made her raise.",
              },
              {
                id: "gone",
                label: "Gone. She raises big hands, so she'd have raised",
                verdict: "wrong",
                why: "She raises them on boards that frighten her. This one's asleep.",
              },
              {
                id: "half",
                label: "Half and half, so take half of them out",
                verdict: "fine",
                why: "A fair hedge with a stranger. The board leans it towards “still there”, though.",
              },
            ],
            explain:
              "On ten-eight-four waiting is dangerous, so a set hurries, and a call tells you it isn't there. On ace-seven-deuce there's nothing to run from. Plenty of recs will raise it anyway, because it's a set and they're pleased with it. But you can't say “she'd have raised that” and mean it, so it stays on the list.",
          },
        },
        {
          kind: "spectrum",
          title: "Before and after $12, on A-7-2",
          rows: [
            {
              label: "On the flop, 270 combos",
              parts: [
                { label: "Sets and two pair", share: 3, tone: "value" },
                { label: "Aces", share: 17, tone: "accent" },
                { label: "Other pairs", share: 22, tone: "medium" },
                { label: "Nothing", share: 58, tone: "air" },
              ],
            },
            {
              label: "After the call, 115 combos",
              parts: [
                { label: "Sets and two pair", share: 8, tone: "value" },
                { label: "Aces", share: 40, tone: "accent" },
                { label: "Other pairs", share: 52, tone: "medium" },
              ],
            },
          ],
          note: "This call took out the bottom and left the top alone, so big hands went from 3% of her list to 8%. If she raises half of them it's 4%, which still isn't zero. On the wet board the same call took them to about zero.",
        },
      ],
    },
    {
      id: "size-of-the-net",
      title: "Your price is the size of the net",
      table: { spot: tenHigh, at: flopBet },
      blocks: [
        {
          kind: "text",
          text: "The other thing that decides is how much you asked for. A bet is a net. Big holes, and everything swims through.\n\nBet $5 here and her eights call, and her fives, and her king-queen. If she calls $5 you've learned that she was dealt cards. That's a real answer, and it isn't a failure of the method. The trap comes a street later, when people reason as if that call had told them something.",
        },
        {
          kind: "question",
          question: {
            id: "nets",
            think: "read",
            concepts: ["range"],
            kind: "sort",
            prompt:
              "Which of these really cut her list down, and which let almost everything through?",
            buckets: [
              { id: "fine-net", label: "Cuts it down" },
              { id: "wide-net", label: "Tells you little" },
            ],
            items: [
              { id: "thirty", label: "She calls $30 into $21 on T-8-4", in: "fine-net" },
              { id: "second", label: "She calls a second bet, $40 into $45", in: "fine-net" },
              {
                id: "overcall",
                label: "She calls $12 after somebody else already called it",
                in: "fine-net",
                why: "With two people showing interest, third pair starts to feel silly.",
              },
              { id: "five", label: "She calls $5 into $21 on K-7-2", in: "wide-net" },
              {
                id: "range-bettor",
                label: "A {reg} bets a flop he bets every time",
                in: "wide-net",
                why: "If he does it with everything, it can't take anything away.",
              },
              {
                id: "check",
                label: "She checks to you, the raiser, on the flop",
                in: "wide-net",
                why: "Nearly everybody checks to the raiser with nearly everything.",
              },
            ],
            explain:
              "The question behind all six: how many of her hands would have done something else? If the answer is “hardly any”, write down zero and keep the list you had.",
          },
        },
      ],
    },
    {
      id: "once-more-on-the-turn",
      title: "Same scissors, next street",
      table: { spot: twoBets, at: { street: "turn", acts: 2 } },
      blocks: [
        {
          kind: "text",
          text: "You don't put the scissors away after the flop. The turn is the [2d], which helps nobody. She checks, and this time you bet $30 into $45.\n\nYou aren't starting again. You're cutting the 164 you already had.",
        },
        {
          kind: "question",
          question: {
            id: "cut-the-turn",
            think: "read",
            concepts: ["range", "barrel"],
            kind: "range",
            prompt:
              "These are the pairs and straight draws that called $12. She calls $30 as well. Take off what doesn't come along. (Her hearts all stay, so leave those out of it.)",
            hint: "Which of these was only here because it was cheap?",
            start:
              "AT, KT, QT, JT, T9, JJ, A8, K8s, Q8s, J8s, 98, 87s, 86s, 99, 77-55, QJo, J9s, 97s, 76s",
            must: "AT, KT, QT, JT, T9, JJ, A8",
            not: "77-55, QJo",
            explain:
              "Sevens, sixes, fives and the Q-J {gutshot} go: they were along for the ride at $12. The tens stay, the better eights stay, and open-ended draws stay because recs do. The smallest eights could go either way.",
          },
        },
        {
          kind: "spectrum",
          title: "Three streets of cutting",
          rows: [
            {
              label: "She sees the flop: 264",
              parts: [
                { label: "Sets and two pair", share: 3, tone: "value" },
                { label: "Tens and jacks", share: 17, tone: "accent" },
                { label: "Smaller pairs", share: 29, tone: "medium" },
                { label: "Draws", share: 21, tone: "draw" },
                { label: "Nothing", share: 30, tone: "air" },
              ],
            },
            {
              label: "Calls $12: 164",
              parts: [
                { label: "Tens and jacks", share: 27, tone: "accent" },
                { label: "Smaller pairs", share: 40, tone: "medium" },
                { label: "Draws", share: 33, tone: "draw" },
              ],
            },
            {
              label: "Calls $30: 111",
              parts: [
                { label: "Tens and jacks", share: 40, tone: "accent" },
                { label: "Smaller pairs", share: 32, tone: "medium" },
                { label: "Draws", share: 28, tone: "draw" },
              ],
            },
          ],
          note: "Each strip is a smaller pile than the one above, stretched to the same width.",
        },
        {
          kind: "text",
          text: "Look at what happened to the tens. They went from 17% to 27% to 40%, and there were never any more of them. The hands around them left. That's how someone who's done nothing but call ends up with a stronger range than she started with, and still no monsters in it.",
        },
      ],
    },
    {
      id: "good-reasons",
      title: "Say why it's gone",
      blocks: [
        {
          kind: "text",
          text: "Every hand you cross off needs a sentence with an action in it. “She'd have raised that on the flop.” “He folds that before the flop.” “There's only one combo of it left.”\n\n“She can't have it” isn't a reason. Neither is “I don't think so”. And be careful, because this goes wrong quietly. If you've misjudged the person, you don't end up with a list that's too wide. You end up with a neat, confident list of the *wrong hands*. Saying the reason out loud is how you catch it.",
        },
        {
          kind: "question",
          question: {
            id: "reasons",
            think: "read",
            concepts: ["range", "read"],
            kind: "sort",
            prompt:
              "Your friend is explaining why she can't have a set. Good reason, or just a feeling?",
            buckets: [
              { id: "good", label: "Good reason" },
              { id: "feeling", label: "Just a feeling" },
            ],
            items: [
              {
                id: "preflop",
                label: "“She re-raises tens, so not that one”",
                in: "good",
                why: "If you've seen her do it. It removes one set, not all three.",
              },
              {
                id: "raised",
                label: "“She raised two pair fast on a board like this”",
                in: "good",
              },
              {
                id: "count",
                label: "“One four's on the board and I hold another”",
                in: "good",
                why: "Two fours left makes one combo. That's arithmetic.",
              },
              {
                id: "me",
                label: "“I'd have raised a set there”",
                in: "feeling",
                why: "You would. The list is hers.",
              },
              {
                id: "rare",
                label: "“Sets are rare”",
                in: "feeling",
                why: "They are, and that's already in the count. It doesn't take any more away.",
              },
              { id: "vibe", label: "“She doesn't look like she's got it”", in: "feeling" },
            ],
            explain:
              "Good reasons name something she'd have done, or a card she can't have. The rest describe you.",
          },
        },
        {
          kind: "callout",
          tone: "table",
          title: "At the table",
          text: "Finish this sentence as the chips go in: “If she had ___, she'd have ___.” Two or three of those and you've done more than most of the table.",
        },
      ],
    },
    {
      id: "where-they-went",
      title: "They have to go somewhere",
      table: { spot: tenHigh, at: flopBet },
      blocks: [
        {
          kind: "text",
          text: "When you take the sets out of her call, they don't leave the deck. They move to the thing she does with them. Every call you read tells you what a raise would have been.",
        },
        {
          kind: "question",
          question: {
            id: "if-she-raised",
            think: "predict",
            concepts: ["check-raise", "set"],
            kind: "choice",
            prompt:
              "Rewind. This time she makes it $40 instead of calling. You have [As Ts]. Against the hands from the raise pile, how often do you win?",
            options: [
              {
                id: "five",
                label: "About 5%",
                verdict: "best",
                why: "Against 8-8, 4-4, T-T and T-8 you need two running tens or aces. It's 4.5%.",
              },
              {
                id: "thirty",
                label: "About 30%",
                verdict: "wrong",
                why: "It would be if tens and draws were raising too. You put them in the other pile.",
              },
              {
                id: "sixty",
                label: "About 60%. I've got top pair, top kicker",
                verdict: "wrong",
                why: "Against her *calls* you're in great shape. Against her raises, that hand is a {bluff-catcher} with no bluffs to catch.",
              },
            ],
            explain:
              "Same cards in your hand, a pair with an ace. Against one pile it's lovely and against the other it's nearly dead. That's why the sort comes first. A few draws raise as well, more with some people than others, and each one makes your answer better.",
          },
        },
        {
          kind: "callout",
          tone: "key",
          title: "Cutting is sorting",
          text: "Hands you remove from one action belong to another. Read the call well and you've read the raise before it happens.",
        },
      ],
    },
    {
      id: "what-if",
      title: "Same call, one change",
      blocks: [
        {
          kind: "what-if",
          whatIf: {
            id: "ten-high-call",
            title: "She calls. Is the top gone?",
            start: {
              table: { spot: tenHigh, at: flopBet },
              question: {
                id: "start",
                think: "read",
                concepts: ["range"],
                kind: "choice",
                prompt: "You bet $12 and she calls. What did the call take away?",
                options: [
                  {
                    id: "both",
                    label: "The top and the bottom",
                    verdict: "best",
                    why: "Sets and two pair raise this board. Nothing-hands leave.",
                  },
                  {
                    id: "bottom",
                    label: "Only the bottom",
                    verdict: "wrong",
                    why: "That would be true if she waited with sets. She's shown you she doesn't, on boards like this.",
                  },
                  {
                    id: "neither",
                    label: "Not much at all. It's only $12",
                    verdict: "wrong",
                    why: "A bit over half the pot. 91 of her 264 combos didn't want to pay it.",
                  },
                ],
                explain:
                  "Nine combos off the top, 91 off the bottom, 164 left: tens, eights, smaller pairs and draws.",
              },
            },
            twists: [
              {
                id: "thirty",
                changes: "size",
                from: "start",
                say: "You bet $30 instead of $12, and she calls.",
                table: { spot: bigBet, at: flopBet },
                question: {
                  id: "thirty",
                  think: "read",
                  concepts: ["elastic", "range"],
                  kind: "choice",
                  prompt: "Compared with the $12 call, what else is missing?",
                  options: [
                    {
                      id: "top",
                      label: "More of the big hands, sets especially",
                      verdict: "wrong",
                      why: "They were already gone. A set that raises $12 also raises $30.",
                    },
                    {
                      id: "draws",
                      label: "The flush draws, priced out",
                      verdict: "wrong",
                      why: "On the flop, with two cards to come? They call this and don't check the price.",
                    },
                    {
                      id: "weak-middle",
                      label: "Weak eights, small pairs, {gutshot|gutshots}",
                      verdict: "best",
                      why: "$12 was a shrug. $30 is a decision, and 8-6 decides no.",
                    },
                  ],
                  explain:
                    "She's down to roughly 90 combos: tens and jacks, the good draws, A-8 and nines. It's a better list than the one that called $12, and it still has no sets in it.",
                },
                shift:
                  "The bigger bet cut from the bottom of what was left. The top hadn't moved, because your price was never the reason it raised.",
              },
              {
                id: "dry",
                changes: "board",
                from: "start",
                say: "Back to $12. The flop is [Ad 7s 2h].",
                table: { spot: aceHighDry, at: flopBet },
                question: {
                  id: "dry",
                  think: "read",
                  concepts: ["dry"],
                  kind: "choice",
                  prompt: "She calls. The strongest hand that's still in there?",
                  options: [
                    {
                      id: "ace-queen",
                      label: "A-Q",
                      verdict: "wrong",
                      why: "It's in there. It isn't the best thing in there.",
                    },
                    {
                      id: "set-sevens",
                      label: "A set of sevens",
                      verdict: "best",
                      why: "No draws, no rush. She calls and tries to look unhappy.",
                    },
                    {
                      id: "aces",
                      label: "A-A",
                      verdict: "wrong",
                      why: "A-A re-raised before the flop. You can't bring it back now, however well it fits.",
                    },
                  ],
                  explain:
                    "She might have raised a few of the sets. You can't count on it, so they stay on the list with her aces. All you lost was the rubbish.",
                },
                shift:
                  "She's the same person paying the same price. The board changed what her big hands *wanted*, so the same word means something else.",
              },
              {
                id: "slowplayer",
                changes: "player",
                from: "start",
                say: "Back to [Th 8h 4c]. Except you saw this woman flop a set of nines on a wet board tonight, call twice, and raise the river.",
                table: { spot: sitsOnSets, at: flopBet },
                question: {
                  id: "slowplayer",
                  think: "read",
                  concepts: ["slowplay", "read"],
                  kind: "choice",
                  prompt: "She calls $12. What do you do with 8-8 and 4-4?",
                  options: [
                    {
                      id: "remove",
                      label: "Take them out. The board's too wet to wait",
                      verdict: "wrong",
                      why: "It was too wet last time as well, and she waited.",
                    },
                    {
                      id: "double",
                      label: "Assume she probably has one",
                      verdict: "wrong",
                      why: "It's still nine big combos against more than 160 others. They're back in the list, and the list is long.",
                    },
                    {
                      id: "leave",
                      label: "Leave them in the call",
                      verdict: "best",
                      why: "You've got one clear look at what she does with a set. Use it.",
                    },
                  ],
                  explain:
                    "They go back in, and they're about 5% of what she holds. Worth remembering on the river if she suddenly wakes up. Not worth panicking about on the turn.",
                },
                shift:
                  "One showdown put the top back. It didn't add a single hand to the bottom, and she still has a pair or a draw nearly all the time.",
              },
            ],
            lesson:
              "Three things decide what a call removes: what the **board** makes big hands do, what your **size** makes weak hands do, and who's holding them.",
          },
        },
        {
          kind: "callout",
          tone: "trap",
          title: "Spending a call twice",
          text: "You bet $6 on a quiet flop, she calls, and by the river you're saying “well, she called the flop, so she must have something”. She called $6. It said nothing then, so it can't say something now.",
        },
      ],
    },
  ],
  takeaways: [
    "Ask each group what it wanted to do. If it could have and didn't, it's gone.",
    "Two questions for the flop: who's got a reason to stay, and can the next card change who's winning?",
    "If it can, big hands hurry and a call loses its top. If it can't, the top is still there, smiling.",
    "If you can't say what the hand would have done instead, you haven't removed it.",
  ],
  drills: [
    {
      id: "king-nine-four",
      table: { spot: kingNine },
      tags: tags(1, "flop", "in", ["rec"], { depth: "normal" }),
      questions: [
        {
          id: "sort",
          think: "read",
          concepts: ["range", "combo"],
          kind: "sort",
          prompt: "You've bet $15 into $21 and it's on her. What does each group want?",
          buckets: [
            { id: "raise", label: "Raise" },
            { id: "call", label: "Call" },
            { id: "fold", label: "Fold" },
          ],
          items: [
            { id: "nines", label: "A-9, T-9, 9-8", hands: "A9, T9, 98", in: "call" },
            {
              id: "diamonds",
              label: "Two diamonds, like [Ad 5d]",
              hands:
                "AdQd, AdJd, AdTd, Ad8d, Ad7d, Ad6d, Ad5d, Ad3d, Ad2d, QdJd, QdTd, JdTd, Jd8d, Td8d, 8d7d, 8d6d, 7d6d, 7d5d, 6d5d",
              in: "call",
            },
            { id: "kings", label: "K-Q, K-J, K-T", hands: "KQ, KJ, KT", in: "call" },
            {
              id: "sets",
              label: "9-9 and 4-4",
              hands: "99, 44",
              in: "raise",
              why: "Two diamonds out there. Most recs want this settled.",
            },
            { id: "k9", label: "K-9 suited", hands: "K9s", in: "raise" },
            {
              id: "aces",
              label: "A-J, A-T, A-8 offsuit",
              hands: "AJo, ATo, A8o",
              in: "fold",
              why: "Ace-high and no draw. A curious one might stay for $5.",
            },
          ],
          explain:
            "If she calls, you're looking at worse kings, nines and diamonds: 76 combos in the call pile, all of them behind your ace-king for now. If she raises, you're looking at the eight that aren't.",
        },
      ],
    },
    {
      id: "will-they-hurry",
      tags: tags(1, "flop", "in", [], { depth: undefined }),
      questions: [
        {
          id: "sort",
          think: "read",
          concepts: ["wet", "dry"],
          kind: "sort",
          prompt:
            "Somebody at your table flops a set on each of these. Does the board tell them to hurry?",
          hint: "Ignore how pretty it looks. How many next cards could beat a set?",
          buckets: [
            { id: "hurry", label: "Hurry" },
            { id: "wait", label: "They can wait" },
          ],
          items: [
            { id: "k72", label: "[Kc 7d 2s]", in: "wait" },
            {
              id: "jt8",
              label: "[Js Td 8c]",
              in: "hurry",
              why: "No flush draw, and it doesn't need one. A seven, a nine, a queen, a king: four ways to a straight.",
            },
            { id: "q94", label: "[Qd 9d 4s]", in: "hurry" },
            {
              id: "a83",
              label: "[As 8d 3c]",
              in: "wait",
              why: "A two, a four or a five helps somebody with a wheel draw. That's nobody, nearly.",
            },
            { id: "986", label: "[9s 8s 6d]", in: "hurry" },
            {
              id: "aq5",
              label: "[Ah Qc 5d]",
              in: "wait",
              why: "Big cards, so it feels busy. But only K-J, K-T and J-T are drawing at anything, and they're a few cards short.",
            },
          ],
          explain:
            "Two suited cards, or cards close together, and a big hand gets nervous. High cards on their own don't do it.",
        },
      ],
    },
    {
      id: "which-call-says-most",
      tags: tags(1, "flop", "in", [], { depth: undefined }),
      questions: [
        {
          id: "most-information",
          think: "read",
          concepts: ["range", "wet"],
          kind: "choice",
          prompt:
            "Four flops. An ordinary rec in the big blind calls half the pot on each. Where does the call tell you most about whether she has a big hand?",
          options: [
            {
              id: "a83",
              label: "[As 8d 3c]",
              verdict: "wrong",
              why: "Nothing to protect against, so sets wait and the call lets them through.",
            },
            {
              id: "k72",
              label: "[Kc 7d 2s]",
              verdict: "wrong",
              why: "The sleepiest flop there is. The sets are asleep too.",
            },
            {
              id: "773",
              label: "[7c 7h 3d]",
              verdict: "wrong",
              why: "Three sevens isn't worried about anything. It calls and waits.",
            },
            {
              id: "jt8",
              label: "[Jh Th 8c]",
              verdict: "best",
              why: "Big hands can't bear this board. If she had one you'd have heard.",
            },
          ],
          explain:
            "The scarier the board, the faster big hands move, and the more a plain call rules them out. On quiet boards big hands and medium hands do the same thing.",
        },
      ],
    },
    {
      id: "cut-the-nit",
      table: { spot: nitCallsFlop, at: { street: "flop", acts: 1 } },
      tags: tags(2, "flop", "out", ["nit"], { depth: "normal" }),
      questions: [
        {
          id: "cut",
          think: "read",
          concepts: ["range", "nit"],
          kind: "range",
          prompt:
            "He called before the flop with the hands below. You bet $15 into $23, he thinks, and he calls. Take out what doesn't belong.",
          hint: "What does a careful player do with a missed A-Q? With fives?",
          start: "22-JJ, AJs-AQs, KQs, AQo",
          must: "TT, 99, AJs",
          not: "22, 44, 55, AQs, AQo, KQs",
          explain:
            "The big cards missed and folded, and so did the little pairs. Tens, nines and A-J are the core. Sevens and sixes might take one look. Sets of jacks, eights and threes could go either way: this board is fairly calm, and a nit isn't in a hurry.",
        },
        {
          id: "count-it",
          think: "read",
          concepts: ["combo"],
          kind: "choice",
          prompt: "You have [Ah Ad]. What should worry you about this call?",
          options: [
            {
              id: "small-list",
              label: "The list got short and the sets stayed in it",
              verdict: "best",
              why: "Nine set combos next to maybe thirteen of tens, nines and A-J. That's a lot closer than it feels.",
            },
            {
              id: "nothing",
              label: "Nothing. Aces beat a nit's calling hands",
              verdict: "wrong",
              why: "They beat more than half of them. Three more streets of big bets would find out about the others.",
            },
            {
              id: "aj",
              label: "He might have A-J",
              verdict: "wrong",
              why: "You'd love that. You hold two aces and there's a jack on the board, so there's exactly one combo of it suited.",
            },
          ],
          explain:
            "Nobody's saying slow down yet. But short lists make a few big hands matter. Against the loose rec from earlier, nine sets would drown in a hundred other things.",
        },
      ],
    },
    {
      id: "trips-or-not",
      table: { spot: pairedEights },
      tags: tags(2, "flop", "in", ["rec"], { depth: "normal" }),
      questions: [
        {
          id: "paired-call",
          think: "read",
          concepts: ["paired-board", "trips"],
          kind: "choice",
          prompt:
            "You bet $10 into $21 on [8c 8d 3h] and say she calls. What did that do to the big hands in her list?",
          options: [
            {
              id: "removed",
              label: "Removed them. She'd have raised trips",
              verdict: "wrong",
              why: "On a wet board she might. What's she protecting it from here?",
            },
            {
              id: "added",
              label: "Made trips her most likely hand",
              verdict: "wrong",
              why: "There are two eights left. Pocket pairs and ace-highs outnumber them by a distance.",
            },
            {
              id: "kept",
              label: "Kept them. Three eights calls here all day",
              verdict: "best",
              why: "No draws, nothing to fear. Raising would only wake you up.",
            },
          ],
          explain:
            "It's a paired, drawless flop, so the call removed some rubbish and nothing from the top. Write down “still has trips sometimes” and don't let the turn talk you out of it.",
        },
        {
          id: "whats-most",
          think: "read",
          concepts: ["combo"],
          kind: "sort",
          prompt: "Put her calling hands in order of how many there are.",
          buckets: [
            { id: "most", label: "Biggest groups" },
            { id: "few", label: "Small groups" },
          ],
          items: [
            { id: "pairs", label: "Pocket pairs 4-4 to J-J", hands: "44-77, 99-JJ", in: "most" },
            { id: "ace-high", label: "A-Q, A-J, A-T, curious", hands: "AQ, AJ, AT", in: "most" },
            { id: "boats", label: "3-3 and 8-8", hands: "33, 88", in: "few" },
            { id: "eights", label: "A-8, 9-8, 8-7 suited", hands: "A8s, 98s, 87s", in: "few" },
          ],
          explain:
            "42 pairs and 48 ace-highs, against six suited eights and four full houses or quads. Still in the list, still a small part of it.",
        },
      ],
    },
    {
      id: "float-or-not",
      table: { spot: regFloats },
      tags: tags(2, "turn", "out", ["reg"]),
      questions: [
        {
          id: "extra-hands",
          think: "read",
          at: { street: "flop", acts: 2 },
          concepts: ["float", "reg"],
          kind: "choice",
          prompt:
            "You bet $10 into $23 on [Kd 7s 4c] and he calls on the button. What's in his call that wouldn't be in the rec's?",
          options: [
            {
              id: "sets",
              label: "Sets of sevens and fours",
              verdict: "wrong",
              why: "The rec has those too, and on a board this quiet she also just calls.",
            },
            {
              id: "nothing-hands",
              label: "Q-J or so, planning a theft",
              verdict: "best",
              why: "He acts last, your bet was small, and he's done it once already tonight.",
            },
            {
              id: "kings",
              label: "Good kings",
              verdict: "wrong",
              why: "Everyone calls with those.",
            },
          ],
          explain:
            "Calling with nothing much, meaning to take the pot away on a later street, is a {float}. It needs position and a reason to think you'll give up. For most recs the thought never comes up; they call when they like their cards.",
        },
        {
          id: "turn-bet",
          think: "read",
          concepts: ["float", "stab"],
          kind: "choice",
          prompt:
            "The turn is the [2h], you check, and he bets $20. What does knowing about floats change?",
          options: [
            {
              id: "no-change",
              label: "Not much. He called and then bet, so he has a king",
              verdict: "wrong",
              why: "That's the story he'd like you to tell. Some of the time it's the other thing.",
            },
            {
              id: "air-stays",
              label: "Part of his list is still nothing at all",
              verdict: "best",
              why: "The hands that called to steal are now stealing. That's the plan working.",
            },
            {
              id: "always-air",
              label: "He's bluffing, so call him down",
              verdict: "wrong",
              why: "He's got kings and sets as well, and they bet too. It's a mixture. That's what makes it hard.",
            },
          ],
          explain:
            "If you'd cut the nothing-hands after his call, you couldn't put them back now. The read on the person decided what the call removed.",
        },
      ],
    },
    {
      id: "station-whole-hand",
      table: { spot: stationHand },
      tags: tags(2, "river", "in", ["station"], { depth: "normal" }),
      questions: [
        {
          id: "flop",
          think: "read",
          at: { street: "flop", acts: 3 },
          concepts: ["station", "range"],
          kind: "choice",
          prompt:
            "Flop [Qd 7c 3h]. You bet $14 into $21 and the station calls. What came off his list?",
          options: [
            {
              id: "little",
              label: "Only the hands with no pair and no ace",
              verdict: "best",
              why: "And not even all of those. He called a flop with A-5 high tonight.",
            },
            {
              id: "no-pair",
              label: "Everything without a pair",
              verdict: "wrong",
              why: "From most people. He told you otherwise when he turned over ace-five.",
            },
            {
              id: "sets",
              label: "Sets, which would have raised",
              verdict: "wrong",
              why: "He hardly ever raises anything. His sets call like his sevens do.",
            },
          ],
          explain:
            "A wide net and a wide player. Nothing left at the top, some rubbish left at the bottom.",
        },
        {
          id: "turn",
          think: "read",
          at: { street: "turn", acts: 3 },
          concepts: ["station", "range"],
          kind: "sort",
          prompt: "Turn [Jc]. You bet $40 into $49 and he calls again. Now what's still in?",
          buckets: [
            { id: "in", label: "Still in" },
            { id: "out", label: "Mostly gone" },
          ],
          items: [
            { id: "jacks", label: "A-J, K-J, J-T", hands: "AJ, KJ, JT", in: "in" },
            { id: "queens", label: "K-Q, Q-T, Q-9", hands: "KQ, QT, Q9", in: "in" },
            {
              id: "low-aces",
              label: "A-5, A-4 with no clubs",
              hands: "Ah5h, Ad5d, Ah4h, Ad4d, Ah5s, Ah5d, Ad5s, Ad5h",
              in: "out",
              why: "Even he wants more than an ace for $40.",
            },
            {
              id: "straight-draws",
              label: "K-T and T-9",
              hands: "KT, T9",
              in: "in",
              why: "These had nothing on the flop, but he's called with less. Now they're open-ended.",
            },
            {
              id: "sevens",
              label: "Sevens: A-7, 8-7",
              hands: "A7, 87s",
              in: "in",
              why: "It's a pair. He believes in it.",
            },
          ],
          explain:
            "The second bet cut deeper than the first because the price was real. Pairs and straight draws stayed.",
        },
        {
          id: "river",
          think: "read",
          concepts: ["station", "value-target"],
          kind: "choice",
          prompt: "River [2d], he checks. You have A-Q. How does it do against what's left?",
          options: [
            {
              id: "close",
              label: "About even. He's called twice",
              verdict: "wrong",
              why: "From the nit that would be a warning. His two calls removed so little that they can't mean much.",
            },
            {
              id: "behind",
              label: "Behind. Q-J got there on the turn",
              verdict: "wrong",
              why: "Six combos of Q-J. There are dozens of single pairs next to them.",
            },
            {
              id: "well-ahead",
              label: "Well ahead: worse queens, jacks, sevens and missed draws",
              verdict: "best",
              why: "The hands that beat you are a couple of dozen combos of two pair and sets, in a list several times that long.",
            },
          ],
          explain:
            "Two calls from him say about as much as half a call from the nit. You read the call through the person who made it.",
        },
      ],
    },
    {
      id: "six-or-twenty-two",
      whatIf: {
        id: "nit-size",
        title: "A nit calls",
        start: {
          table: { spot: nitTiny },
          question: {
            id: "six",
            think: "read",
            concepts: ["range", "nit"],
            kind: "choice",
            prompt:
              "You bet $6 into $21 on [Qh 9h 5s] and he called. The [2c] changed nothing. How much do you know?",
            options: [
              {
                id: "queen",
                label: "He has a queen",
                verdict: "wrong",
                why: "Sometimes. You haven't charged him enough to be sure of it.",
              },
              {
                id: "draw",
                label: "He's drawing",
                verdict: "wrong",
                why: "Draws are in there with everything else.",
              },
              {
                id: "not-much",
                label: "Not a lot: any pair or draw",
                verdict: "best",
                why: "$6 is cheap enough for eights, sevens and a gutshot, even for him.",
              },
            ],
            explain:
              "A nit is careful, but $6 into $21 doesn't ask for much care. The net was too wide to catch anything.",
          },
        },
        twists: [
          {
            id: "twenty-two",
            changes: "size",
            from: "start",
            say: "Same hand, but you'd bet $22 on the flop and he called that.",
            table: { spot: nitFull },
            question: {
              id: "twenty-two",
              think: "read",
              concepts: ["range", "nit"],
              kind: "choice",
              prompt: "What does he have now?",
              options: [
                {
                  id: "strong",
                  label: "A good queen, jacks or tens, a big heart draw, sometimes a set",
                  verdict: "best",
                  why: "Nits fold second pair to a real bet. What's left is the part he'd fight for.",
                },
                {
                  id: "same",
                  label: "The same as before. He's still just calling",
                  verdict: "wrong",
                  why: "Same word, much smaller net. Eights and the gutshots didn't come with him.",
                },
                {
                  id: "air",
                  label: "Weaker hands: he's stopped believing you",
                  verdict: "wrong",
                  why: "He doesn't do that. When he pays more, he has more.",
                },
              ],
              explain:
                "The kings in your hand still beat most of it. But his list is now short and good, and the next bet you make goes to that list.",
            },
            shift:
              "Your size changed what you learned. The small bet kept him wide and told you nothing; the big one told you plenty and left you facing better hands. You can't have both.",
          },
        ],
        lesson:
          "A bet does two jobs at once. It builds the pot, and it decides who's still here to play for it.",
      },
      questions: [],
      tags: tags(2, "turn", "in", ["nit"], { depth: "normal" }),
    },
    {
      id: "how-many-left",
      table: { spot: aceHighDry, at: flopBet },
      tags: tags(2, "flop", "in", ["rec"]),
      questions: [
        {
          id: "share",
          think: "read",
          concepts: ["combo", "range"],
          kind: "number",
          prompt:
            "She calls and keeps about 115 combos: 46 aces, 60 other pairs, and all 9 of her sets and two pairs. How often does she have one of those nine?",
          hint: "9 out of 115. Ten out of a hundred would be 10%.",
          answer: 8,
          within: 2,
          unit: "%",
          explain:
            "9 ÷ 115 is 8%, about one time in twelve or thirteen. It was 3% before she called. Nothing got added. The bottom left, so the same nine take up more room.",
        },
      ],
    },
    {
      id: "one-call-in-words",
      table: { spot: { ...kingNine, id: "ranging.king-nine-four-red", cards: "Kc Qc" } },
      tags: tags(3, "flop", "in", ["rec"], { depth: "normal" }),
      questions: [
        {
          id: "say",
          think: "read",
          concepts: ["range"],
          kind: "say",
          prompt:
            "She calls your $15. Give three hands that just left her list, a reason for each, and say where each of them went.",
          model:
            "Nines: she'd have raised a set with two diamonds out, so they're in her raise. K-9: same reason, same place. Ace-jack: no pair and no draw, so that folded. What's left is a king, a nine or two diamonds.",
          points: [
            "At least one hand came off the top",
            "At least one came off the bottom",
            "Each reason had an action in it, not “she can't have it”",
            "You ended with what's left, in a few words",
          ],
          explain:
            "It's the last line you'll use on the turn: a king, a nine, or diamonds. Everything before it is how you know.",
        },
      ],
    },
  ],
};

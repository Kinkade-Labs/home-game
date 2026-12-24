import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";
import { aceFiveHearts, hearts } from "./spots";

const pairedTurn = vary(hearts, {
  id: "math.hearts-paired",
  line: { turn: { card: "7s", acts: "HJ bet 35" } },
});

export const openEnder: Spot = {
  id: "math.outs-qj",
  hero: "BTN",
  cards: "Qc Js",
  villains: { CO: { type: "rec", notes: "Bets his pairs, bets his draws, checks the rest." } },
  line: {
    pre: "CO raise 10, BTN call",
    flop: { cards: "Th 9h 3s", acts: "CO bet 15" },
  },
};

export const bigDraw: Spot = {
  id: "math.outs-87-clubs",
  hero: "BB",
  cards: "8c 7c",
  villains: { BTN: { type: "reg" } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "6c 5h Kc", acts: "BB check, BTN bet 10, BB call" },
    turn: { card: "2d", acts: "BB check, BTN bet 30" },
  },
};

export const flopAllIn: Spot = {
  id: "math.outs-flop-all-in",
  hero: "BTN",
  cards: "Ac 5c",
  villains: { HJ: { type: "rec", stack: 42, notes: "Short, tired, and in love with any king." } },
  line: {
    pre: "HJ raise 10, BTN call",
    flop: { cards: "Kc 9c 4d", acts: "HJ allin" },
  },
};

export const aceTen: Spot = {
  id: "math.outs-at-spades",
  hero: "BTN",
  cards: "As Ts",
  villains: {
    UTG: { type: "nit", notes: "Raised ace-king and kings from up front tonight. Nothing else." },
  },
  line: {
    pre: "UTG raise 10, BTN call",
    flop: { cards: "Ks 8s 3d", acts: "UTG bet 15" },
  },
};

export const overcards: Spot = {
  id: "math.outs-ak-gutshot",
  hero: "CO",
  cards: "Ac Kd",
  villains: { BB: { type: "station" } },
  line: {
    pre: "CO raise 12, BB call",
    flop: { cards: "Qh Ts 4c", acts: "BB check, CO bet 12, BB call" },
    turn: { card: "4s", acts: "BB check" },
  },
};

export const aceFiveDiamonds: Spot = {
  id: "math.outs-a5-diamonds",
  hero: "BTN",
  cards: "Ad 5d",
  villains: {
    HJ: { type: "rec", notes: "Bets his good jacks three times. Slows down when a flush comes." },
  },
  line: {
    pre: "HJ raise 10, BTN call",
    flop: { cards: "Jd 8d 3c", acts: "HJ bet 12, BTN call" },
    turn: { card: "7s", acts: "HJ bet 20, BTN call" },
    river: { card: "5h", acts: "HJ bet 50" },
  },
};

export const sevenSix: Spot = {
  id: "math.outs-76",
  hero: "BTN",
  cards: "7s 6s",
  villains: { HJ: { type: "rec", notes: "Bets a king every time." } },
  line: {
    pre: "HJ raise 10, BTN call",
    flop: { cards: "Kd 8s 5c", acts: "HJ bet 12" },
  },
};
const sevenSixFlushy = vary(sevenSix, {
  id: "math.outs-76-three-diamonds",
  line: { flop: { cards: "Kd 8d 5d", acts: "HJ bet 12" } },
});
const sevenSixBigger = vary(sevenSix, {
  id: "math.outs-76-bigger",
  line: { flop: { cards: "Kd 8s 5c", acts: "HJ bet 35" } },
});
const aceSix = vary(sevenSix, { id: "math.outs-a6", cards: "As 6s" });

export const OUTS: Lesson = {
  id: "math.outs",
  title: "Will I get there, and will it be good?",
  asks: "How often does this draw win?",
  summary: "Count the cards, throw some away, turn the rest into a chance.",
  teaches: ["out", "rule-of-2-and-4", "clean-out", "backdoor", "nuts"],
  needs: ["math.price"],
  steps: [
    {
      id: "nine-hearts",
      title: "The turn costs $35",
      table: { spot: hearts },
      blocks: [
        {
          kind: "text",
          text: "Same hand, one street on. You called the $15 with [9h 8h], the turn was the [4s], and he bets $35 into $53.\n\nYou know the price already: about two-thirds, so 2 in 7, call it 28%. That's half of it. Now, how often does your flush come?",
        },
        {
          kind: "question",
          question: {
            id: "how-many-hearts",
            think: "predict",
            concepts: ["out", "flush-draw"],
            kind: "number",
            prompt: "How many hearts are left that you can't see?",
            answer: 9,
            within: 0,
            unit: "outs",
            explain:
              "Thirteen hearts, two in your hand, two on the board. Nine left. A card that makes you the best hand is an {out}, so for now you have nine of them.",
          },
        },
      ],
    },
    {
      id: "double-it",
      title: "One card to come: double it, add one",
      table: { spot: hearts },
      blocks: [
        {
          kind: "text",
          text: "You can see six cards, so 46 are missing, and each one is a shade over 2%. That's the whole secret behind the old {rule-of-2-and-4}: twice your outs. Add one at the end and it's nearly perfect.",
        },
        {
          kind: "math",
          title: "Nine outs, one card",
          lines: [
            { say: "Quick: double it, add one", sum: "2 * 9 + 1", is: 19, unit: "%" },
            { say: "Exact: nine out of 46", sum: "9 / 46", is: 19.6, unit: "%" },
          ],
        },
        {
          kind: "compare",
          head: ["Your draw", "Quick", "Exact"],
          rows: [
            ["{gutshot|Gutshot}, 4", "9%", "8.7%"],
            ["{open-ender|Open-ender}, 8", "17%", "17.4%"],
            ["Flush draw, 9", "19%", "19.6%"],
            ["Flush draw and gutshot, 12", "25%", "26.1%"],
            ["Flush draw and open-ender, 15", "31%", "32.6%"],
          ],
          note: "Inside two points for anything up to sixteen outs, and when it's off it's a little low. Past that you're nearly a favourite and don't need the sum. Or as one-in-something: a gutshot is 1 in 11, a flush draw 1 in 5, the big ones 1 in 4 and 1 in 3.",
        },
        {
          kind: "text",
          text: "So the nine hearts come one time in five and he's charging two in seven. On the cards alone, that's short by about nine points.",
        },
      ],
    },
    {
      id: "two-cards",
      title: "Two cards: times four, minus the extra",
      blocks: [
        {
          kind: "text",
          text: "If you'll see the turn **and** the river, multiply by four. That runs hot once you have a lot of outs, because some of the time both cards help you and you can only win once. The fix is easy: take off one for every out past eight.",
        },
        {
          kind: "compare",
          head: ["Outs", "Quick", "Exact"],
          rows: [
            ["4", "16%", "16.5%"],
            ["8", "32%", "31.5%"],
            ["9", "36 − 1 = 35%", "35.0%"],
            ["12", "48 − 4 = 44%", "45.0%"],
            ["15", "60 − 7 = 53%", "54.1%"],
          ],
          note: "Without the fix, fifteen outs says 60%, which is six points of fiction. With it you're inside about a point, all the way up to twenty outs.",
        },
        {
          kind: "question",
          question: {
            id: "eleven-outs",
            think: "predict",
            concepts: ["rule-of-2-and-4", "out"],
            kind: "number",
            prompt:
              "You have eleven outs on the flop and you're all in. How often do you get there?",
            hint: "Times four, then take off one for each out past eight.",
            answer: 41,
            within: 3,
            unit: "%",
            explain: "44, less 3, is 41%. Exactly, it's 41.7%.",
          },
        },
        {
          kind: "tool",
          tool: "outs",
          title: "Any hand you like",
          preset: { hand: "9h 8h", board: "Kh 7h 2c" },
        },
      ],
    },
    {
      id: "one-or-two",
      title: "Which one do I use?",
      table: { spot: hearts, at: { street: "flop", acts: 1 } },
      blocks: [
        {
          kind: "text",
          text: "Back up to the flop for a second, when it was $15 to call and the price was 28%.",
        },
        {
          kind: "question",
          question: {
            id: "which-number",
            think: "predict",
            concepts: ["rule-of-2-and-4", "pot-odds"],
            kind: "choice",
            prompt:
              "Your flush comes 19% of the time on the turn, 35% by the river. Which do you hold up against the 28%?",
            options: [
              {
                id: "thirty-five",
                label: "35%, because there are two cards coming",
                verdict: "wrong",
                why: "You've paid for one. He'll send another bill before the second, and he did: $35.",
              },
              {
                id: "nineteen",
                label: "19%, then add something for later bets and {free-card|free cards}",
                verdict: "best",
                why: "$15 buys the turn card. What comes after can still make it a good call, but it has to be counted on purpose.",
              },
              {
                id: "middle",
                label: "27%, halfway between the two",
                verdict: "wrong",
                why: "Not a crazy guess against someone who often checks the turn. As a habit it hides the only thing that matters: does he bet again?",
              },
            ],
            explain:
              "Times four is for two situations: somebody's all in, or you're pretty sure the next street gets checked. Otherwise a call buys one card. A lot of money has been lost by people who multiplied by four and then folded the turn.",
          },
        },
      ],
    },
    {
      id: "is-it-good",
      title: "Now, is the flush any good?",
      table: { spot: hearts },
      blocks: [
        {
          kind: "text",
          text: "Turn his cards over two ways.\n\nGive him [Ac Kd] and every heart wins. You take the pot about one time in five, as advertised.\n\nGive him [Ah Qh]. The heart you're praying for is the worst card in the deck. You make a flush, he makes a better one, and you're not folding a flush. You'd still win 14% of the time, all of it by pairing a nine or an eight.",
        },
        {
          kind: "callout",
          tone: "key",
          title: "Three kinds of card",
          text: "A **{clean-out|clean out}** wins when it comes. A **shared** one helps you and might help them more, so count it as half. A **fake** one makes you a hand that's still losing, and that you'll pay off with.",
        },
        {
          kind: "text",
          text: "The test takes a second. Picture the card landing, picture him betting big. Are you calling? Will you be glad? “Yes” and “no” means it's fake.\n\nDon't get carried away with it. He has ace-queen of hearts now and then. He has a plain king far more often. Take off outs for hands he really plays this way, and leave the nightmares alone.",
        },
      ],
    },
    {
      id: "sort-the-cards",
      title: "Sort the outs",
      table: { spot: openEnder },
      blocks: [
        {
          kind: "text",
          text: "Different hand. You have [Qc Js] on [Th 9h 3s] and he bets $15. He'd bet a ten here, a big pair, or two hearts.",
        },
        {
          kind: "question",
          question: {
            id: "clean-shared-fake",
            think: "predict",
            concepts: ["clean-out", "open-ender"],
            kind: "sort",
            prompt: "Each of these improves you. How good is it?",
            buckets: [
              { id: "clean", label: "Clean" },
              { id: "shared", label: "Shared" },
              { id: "fake", label: "Could be fake" },
            ],
            items: [
              {
                id: "good-kings",
                label: "[Ks], [Kc] and [Kd]",
                in: "clean",
                why: "The best straight there is, and no third heart.",
              },
              {
                id: "good-eights",
                label: "[8s], [8c] and [8d]",
                in: "clean",
                why: "Also the best straight there is.",
              },
              {
                id: "heart-straights",
                label: "[Kh] and [8h]",
                in: "fake",
                why: "You make your straight on the same card that finishes his hearts.",
              },
              {
                id: "queens",
                label: "[Qs] and [Qd]",
                in: "shared",
                why: "Top pair now. It's also what king-jack and jack-eight were waiting for, and it loses to aces and kings.",
              },
              {
                id: "jacks",
                label: "[Jc] and [Jd]",
                in: "shared",
                why: "Beats his tens. Loses to queens and up, and finishes king-queen's straight.",
              },
            ],
            explain:
              "Six clean, two that depend on whether he has hearts, and four worth about half. The textbook says eight outs. Against this person it's six you love and a few you'll take. (The queen and jack of hearts? Shared **and** a third heart. Leave them out.)",
          },
        },
      ],
    },
    {
      id: "overlap",
      title: "Don't count a card twice",
      table: { spot: aceFiveHearts },
      blocks: [
        {
          kind: "text",
          text: "Same board as before, better cards: [Ah 5h] on [Kh 7h 2c 4s]. Nine hearts, and the turn also gave you a {gutshot}, because any three makes ace to five.",
        },
        {
          kind: "question",
          question: {
            id: "hearts-and-threes",
            think: "predict",
            concepts: ["out", "combo-draw"],
            kind: "number",
            prompt: "Hearts plus threes. How many different cards is that?",
            hint: "One of the threes is a heart.",
            answer: 12,
            within: 0,
            unit: "outs",
            explain:
              "Nine and four is thirteen, but the [3h] is in both piles, so twelve. Double it, add one: 25%. The three aces help as well if he only has a king, which is why this is closer to one in three against his usual hands.",
          },
        },
        {
          kind: "text",
          text: "And look at the quality. The ace-high flush here is the {nuts}. Only the deuce and the four of hearts pair the board, and that's the end of your worries. Same nine hearts as nine-eight, and each of them is worth more.",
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
            id: "hearts-turn",
            title: "Hearts on the turn, $35 to call",
            start: {
              table: { spot: hearts },
              question: {
                id: "start",
                think: "choose",
                concepts: ["out", "pot-odds"],
                kind: "act",
                prompt: "[9h 8h]. You need 28%.",
                options: [
                  {
                    id: "fold",
                    act: "fold",
                    verdict: "best",
                    why: "Nine outs, 19%. You're nine points short before asking whether the flush is good.",
                  },
                  {
                    id: "call",
                    act: "call",
                    verdict: "fine",
                    why: "Only if you can say who's paying for the other nine points when a heart comes. There's $140 back there, so it isn't silly.",
                  },
                ],
                explain:
                  "On the cards it's a fold. Whether the money behind can rescue it is a fair question and it gets {implied-odds|its own sum} later on. Against this man it's about a wash.",
              },
            },
            twists: [
              {
                id: "ace-five",
                changes: "cards",
                from: "start",
                say: "You have [Ah 5h].",
                table: { spot: aceFiveHearts },
                question: {
                  id: "ace-five",
                  think: "choose",
                  concepts: ["out", "clean-out"],
                  kind: "act",
                  prompt: "Same $35, same 28%.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "wrong",
                      why: "Twelve clean outs is 26% and some aces are good as well. You're past the price before anyone bets the river.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "best",
                      why: "About a third against the hands he bets, and next to nothing beats you when the heart comes.",
                    },
                  ],
                  explain:
                    "Twelve clean, three shared. Count the aces as half and it's thirteen and a half: double it, add one, 28%. That's the price already, and you'll win a good river bet some of the time.",
                },
                shift:
                  "The price stayed. You picked up three threes and three aces, and the nine hearts you had went from decent to perfect.",
              },
              {
                id: "paired",
                changes: "board",
                from: "start",
                say: "Back to [9h 8h], but the turn was the [7s].",
                table: { spot: pairedTurn },
                question: {
                  id: "paired",
                  think: "choose",
                  concepts: ["out", "clean-out", "paired-board"],
                  kind: "act",
                  prompt: "The board's paired and he still bets $35.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "best",
                      why: "It was already short. Now against king-seven or a set of deuces you're drawing at nothing at all.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "wrong",
                      why: "Same nine hearts, but some of the time all nine are fake.",
                    },
                  ],
                  explain:
                    "Against ace-king nothing changed: nine hearts, one in five. But [2s 2d] and king-seven just filled up, and a flush doesn't beat a full house. Even a plain three sevens can still catch you: against ace-seven, the [Ah] makes your flush and his full house on the same card. So before you count hearts, ask who has a seven. The number's the same and the cards in it are worse.",
                },
                shift:
                  "Still nine hearts on paper. What changed is the chance that none of them win, and it only ever changes in that direction when a board pairs.",
              },
            ],
            lesson:
              "The number of cards and the quality of the cards are separate things. Ace-five was better at both. The seven left the number alone and spoiled the quality.",
          },
        },
      ],
    },
  ],
  takeaways: [
    "One card: double your outs, add one. Two cards: times four, less one for each out past eight.",
    "A flop call buys one card, unless someone's all in.",
    "Picture the card landing and him betting big. If you'd call and hate it, that wasn't an out.",
  ],
  drills: [
    {
      id: "clubs-and-a-straight",
      table: { spot: bigDraw },
      tags: {
        level: 1,
        players: ["reg"],
        street: "turn",
        depth: "normal",
        position: "out",
        pot: "single",
      },
      questions: [
        {
          id: "count",
          think: "predict",
          concepts: ["out", "combo-draw"],
          kind: "number",
          prompt: "Clubs, plus fours and nines. How many outs?",
          hint: "Two of the straight cards are clubs.",
          answer: 15,
          within: 0,
          unit: "outs",
          explain:
            "Nine clubs and eight straight cards, less the [4c] and [9c] you'd be counting twice.",
        },
        {
          id: "chance",
          think: "predict",
          concepts: ["rule-of-2-and-4"],
          kind: "number",
          prompt: "One card to come. What's that as a chance?",
          answer: 32,
          within: 2,
          unit: "%",
          explain: "Double it, add one: 31%. Exactly, 32.6%. About one in three.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["pot-odds", "combo-draw"],
          kind: "act",
          prompt: "He bet $30 into $41, so you need about 30%.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "wrong",
              why: "You've got the price on the cards alone, with river money still to come.",
            },
            {
              id: "call",
              act: "call",
              verdict: "best",
              why: "33% against 30%, and a straight here is easy to get paid with.",
            },
            {
              id: "raise",
              act: "allin",
              verdict: "fine",
              why: "Against a reg who can fold a king it's a real option: some folds, and one in three when he calls. $180 is a lot to risk finding out.",
            },
          ],
          explain:
            "30 ÷ 101 is 29.7%. A few of those clubs lose to a bigger flush, and the straights make up for it on the river. A call without any drama.",
        },
      ],
    },
    {
      id: "small-counts",
      tags: { level: 1 },
      questions: [
        {
          id: "sort-outs",
          think: "predict",
          concepts: ["out"],
          kind: "sort",
          prompt: "How many outs has each of these got, to the hand it's named after?",
          buckets: [
            { id: "two", label: "2" },
            { id: "four", label: "4" },
            { id: "eight", label: "8" },
            { id: "nine", label: "9" },
          ],
          items: [
            { id: "set", label: "[5c 5d] on [Kh 9s 2c], for a set", in: "two" },
            {
              id: "boat",
              label: "[Ks 9s] on [Kd 9c 4h], for a full house",
              in: "four",
              why: "Two kings and two nines.",
            },
            {
              id: "gutshot",
              label: "[8s 7d] on [Jh Ts 3c], for a straight",
              in: "four",
              why: "Nines, and nothing else.",
            },
            {
              id: "open",
              label: "[Jd Td] on [9c 8s 2h], for a straight",
              in: "eight",
              why: "Queens and sevens.",
            },
            {
              id: "double",
              label: "[Ts 8d] on [Qc 9h 6s], for a straight",
              in: "eight",
              why: "A jack or a seven. Two gutshots at once add up to an open-ender.",
            },
            { id: "flush", label: "[Ad 4d] on [Qd 8d 3s], for a flush", in: "nine" },
          ],
          explain:
            "These six come up over and over. As chances on the next card: 2 is one in 23, 4 is one in 11, 8 is one in 6, 9 is one in 5.",
        },
      ],
    },
    {
      id: "all-in-on-the-flop",
      table: { spot: flopAllIn },
      tags: {
        level: 1,
        players: ["rec"],
        street: "flop",
        depth: "short",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "chance",
          think: "predict",
          concepts: ["rule-of-2-and-4"],
          kind: "number",
          prompt: "He's all in for $32 with two cards to come. How often does a club arrive?",
          answer: 35,
          within: 2,
          unit: "%",
          explain:
            "Nine outs and you'll see both cards for certain, so this is the times-four one: 36, less one, 35%.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["pot-odds", "out"],
          kind: "act",
          prompt: "$32 to call and $55 in the middle.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "wrong",
              why: "You need 37% and you've got clubs plus an ace that usually wins too.",
            },
            {
              id: "call",
              act: "call",
              verdict: "best",
              why: "35% from clubs, and the aces push you past 40.",
            },
          ],
          explain:
            "32 ÷ 87 is 37%. Clubs alone just miss it. Add the three aces and you win about 45% of the time against king-queen and king-jack. Let him have ace-king and the odd set as well and it's still about 42. Nothing left to bet, so that's the whole answer.",
        },
      ],
    },
    {
      id: "where-did-the-ace-go",
      table: { spot: aceTen },
      tags: {
        level: 2,
        players: ["nit"],
        street: "flop",
        depth: "normal",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "the-ace",
          think: "read",
          concepts: ["clean-out", "nit"],
          kind: "choice",
          prompt: "You have the ace-high flush draw. How should you count the [Ad], [Ac] and [Ah]?",
          options: [
            {
              id: "zero",
              label: "As next to nothing: he has ace-king too often",
              verdict: "best",
              why: "The ace that pairs you gives him aces and kings. You'd call him down and lose.",
            },
            {
              id: "three",
              label: "As three outs: top pair beats a pair of kings",
              verdict: "wrong",
              why: "It beats king-queen. Look at what he's raised from this seat tonight.",
            },
            {
              id: "half",
              label: "As one and a half: some good, some bad",
              verdict: "fine",
              why: "Right habit against most people. This one's range is mostly the bad half.",
            },
          ],
          explain:
            "Nine spades, all of them the best flush. The aces look like outs and they're the opposite: against ace-king, pairing your ace is how you lose a big pot. Same card, different person, different count.",
        },
        {
          id: "count",
          think: "predict",
          concepts: ["out", "rule-of-2-and-4"],
          kind: "number",
          prompt: "So how often do you make a hand you're happy with on the turn?",
          answer: 19,
          within: 2,
          unit: "%",
          explain: "Nine outs: double it, add one. 19%, one in five.",
        },
      ],
    },
    {
      id: "pick-a-draw",
      tags: { level: 2 },
      questions: [
        {
          id: "which",
          think: "predict",
          concepts: ["clean-out", "nuts", "reverse-implied-odds"],
          kind: "choice",
          prompt:
            "The flop is [Kh 6h 2c], he bets, and you both have $500 behind. All three of these have nine hearts. Which would you rather be holding?",
          options: [
            {
              id: "ace-four",
              label: "[Ah 4h]",
              verdict: "best",
              why: "When a heart comes you've got the best flush. Only a card that pairs the board can spoil it.",
            },
            {
              id: "jack-ten",
              label: "[Jh Th]",
              verdict: "wrong",
              why: "Lovely cards. The ace and queen of hearts are still out there, and with $500 behind you'd find out the expensive way.",
            },
            {
              id: "nine-eight",
              label: "[9h 8h]",
              verdict: "wrong",
              why: "It wins nearly as often as the ace does. The few times it doesn't are the times all the money goes in.",
            },
          ],
          explain:
            "Against a king they win 43%, 37% and 37%, so on the cards there isn't much in it. The difference is what you can do after you hit.",
        },
      ],
    },
    {
      id: "three-hearts-already",
      tags: { level: 2 },
      questions: [
        {
          id: "how-many",
          think: "predict",
          concepts: ["clean-out", "monotone"],
          kind: "choice",
          prompt:
            "You have [Jc Td] on [Qh 9h 4h]. Kings and eights make your straight. Against somebody who already has two hearts, how many outs is that?",
          options: [
            {
              id: "eight",
              label: "Eight",
              verdict: "wrong",
              why: "You'd make a straight eight ways. It loses to a flush all eight times.",
            },
            {
              id: "six",
              label: "Six: leave out the two hearts",
              verdict: "wrong",
              why: "That's the fix when he's drawing to hearts. Here he's arrived.",
            },
            {
              id: "none",
              label: "None",
              verdict: "best",
              why: "The flush is made. Your straight is second best on the day it's born.",
            },
          ],
          explain:
            "He won't have two hearts every time, so you don't count zero against his whole range. But the more the action says “flush”, the closer your eight gets to nothing. Count outs against hands, not against the deck.",
        },
      ],
    },
    {
      id: "over-and-gutshot",
      table: { spot: overcards },
      tags: {
        level: 2,
        players: ["station"],
        street: "turn",
        depth: "normal",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "count-against-queen",
          think: "predict",
          concepts: ["out", "clean-out"],
          kind: "number",
          prompt: "Ace-king on [Qh Ts 4c 4s]. If he has [Qd 9d], how many cards win it for you?",
          hint: "Jacks, aces and kings.",
          answer: 10,
          within: 0,
          unit: "outs",
          explain: "Four jacks for the straight, three aces and three kings. Ten, so 21%.",
        },
        {
          id: "against-ace-queen",
          think: "predict",
          concepts: ["clean-out"],
          kind: "number",
          prompt: "And if he has [Ad Qd]?",
          answer: 7,
          within: 0,
          unit: "outs",
          explain:
            "An ace pairs both of you and his queens stay in front, so that's the jacks and three kings: seven. Give him two spades instead and the [Js] and [Ks] go as well, because they make his flush. Nothing about your hand changed. An out is only an out against something.",
        },
      ],
    },
    {
      id: "diamonds-to-the-river",
      table: { spot: aceFiveDiamonds },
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
          id: "flop",
          think: "predict",
          concepts: ["out", "clean-out"],
          kind: "choice",
          at: { street: "flop", acts: 1 },
          prompt:
            "He bets $12. You've got nine diamonds and three aces to hope for. How many outs would you call that against him?",
          options: [
            {
              id: "nine-flat",
              label: "Nine: aces never count",
              verdict: "wrong",
              why: "Too strict. He bets king-jack and queen-jack here, and an ace beats those.",
            },
            {
              id: "ten-eleven",
              label: "Ten or eleven: the aces are half good",
              verdict: "best",
              why: "Good against king-jack, bad against ace-jack.",
            },
            {
              id: "twelve",
              label: "Twelve: an ace beats a jack",
              verdict: "fine",
              why: "Close. It leaves out ace-jack, which he has.",
            },
          ],
          explain:
            "Call it ten and a half. On the next card that's 22%, plus whatever a flush earns you later.",
        },
        {
          id: "turn-price",
          think: "predict",
          concepts: ["pot-odds"],
          kind: "number",
          at: { street: "turn", acts: 1 },
          prompt: "A blank, and he bets $20 into $47. What do you need?",
          answer: 23,
          within: 3,
          unit: "%",
          explain:
            "A bit under half: two and a bit bets in there, plus two. About one in four and a third, 23%. Ten and a half outs is 22%, and the flush gets paid sometimes. Fine call.",
        },
        {
          id: "river",
          think: "choose",
          concepts: ["pot-odds"],
          kind: "act",
          prompt: "The river's the [5h]. You have a pair of fives and he bets $50 into $87.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "He bets his good jacks three times. That's what this is.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "The pair beats a bluff and nothing else, and you need one win in nearly four. He'd have to miss draws and keep firing.",
            },
            {
              id: "raise",
              act: "allin",
              verdict: "wrong",
              why: "Diamonds missed, so there's no scary card to point at, and he likes his jack.",
            },
          ],
          explain:
            "The draw missed, which it was going to do about four times in five. The five you paired was never one of your outs. Fold, and the turn call is still right.",
        },
      ],
    },
    {
      id: "straight-cards",
      tags: { level: 2, players: ["rec"], street: "flop", pot: "single", position: "in" },
      questions: [],
      whatIf: {
        id: "seven-six",
        title: "Seven-six on king-eight-five",
        start: {
          table: { spot: sevenSix },
          question: {
            id: "start",
            think: "predict",
            concepts: ["open-ender", "pot-odds"],
            kind: "act",
            prompt: "Fours and nines make your straight. He bets $12 into $23.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "wrong",
                why: "17% on the next card against 26%, but you're on the button and nobody sees this straight coming.",
              },
              {
                id: "call",
                act: "call",
                verdict: "best",
                why: "Eight clean outs, last to act, and he'll pay a king off when you get there.",
              },
            ],
            explain:
              "Short on one card, but all eight are clean and the money behind makes up the difference.",
          },
        },
        twists: [
          {
            id: "three-diamonds",
            changes: "board",
            from: "start",
            say: "Same ranks, but the flop is [Kd 8d 5d].",
            table: { spot: sevenSixFlushy },
            question: {
              id: "three-diamonds",
              think: "choose",
              concepts: ["clean-out", "monotone"],
              kind: "act",
              prompt: "Still fours and nines. Still $12.",
              options: [
                {
                  id: "fold",
                  act: "fold",
                  verdict: "best",
                  why: "Two of your eight bring a fourth diamond, and against a flush none of the eight are any good.",
                },
                {
                  id: "call",
                  act: "call",
                  verdict: "wrong",
                  why: "You'd be drawing to a hand you couldn't bet when you made it.",
                },
              ],
              explain:
                "Eight on paper, six at best, none against two diamonds. And when you do hit, you'll be the one who's nervous about putting money in. That kills the later money too.",
            },
            shift:
              "Your hand, his bet and the ranks are all the same. The suits turned good cards into maybes.",
          },
          {
            id: "bigger-bet",
            changes: "size",
            from: "start",
            say: "Back to the first flop. He bets $35 this time.",
            table: { spot: sevenSixBigger },
            question: {
              id: "bigger-bet",
              think: "choose",
              concepts: ["pot-odds"],
              kind: "act",
              prompt: "$35 into $23, and you've still got eight clean outs.",
              options: [
                {
                  id: "fold",
                  act: "fold",
                  verdict: "best",
                  why: "You'd need 38% for a card that comes 17% of the time. You'd have to win about $113 more every time it comes, and he only has $155 left.",
                },
                {
                  id: "call",
                  act: "call",
                  verdict: "wrong",
                  why: "The outs are great. The bill's three times bigger.",
                },
              ],
              explain:
                "A bet and a half: 35 ÷ 93, or 38%. The money to make up for it does exist. But you'd need nearly three quarters of everything he's got, on average, each time you get there, and nobody pays that reliably.",
            },
            shift: "The outs are as good as they were at the start. The price is what broke.",
          },
          {
            id: "ace-six",
            changes: "cards",
            from: "start",
            say: "$12 again. You have [As 6s].",
            table: { spot: aceSix },
            question: {
              id: "ace-six",
              think: "choose",
              concepts: ["gutshot", "out"],
              kind: "act",
              prompt: "Now what are you drawing to?",
              options: [
                {
                  id: "fold",
                  act: "fold",
                  verdict: "best",
                  why: "Only an ace, really: three outs, and he has ace-king in there too.",
                },
                {
                  id: "call",
                  act: "call",
                  verdict: "wrong",
                  why: "An ace in your hand isn't a draw. It's 7% on the next card, on a good day.",
                },
              ],
              explain:
                "One card higher and most of the hand is gone. What's left are {backdoor|backdoor draws}, straights and flushes that need the turn **and** the river, a few times in a hundred. Fold and don't look back.",
            },
            shift:
              "Prettier top card, five fewer outs. The price never moved and the call disappeared.",
          },
        ],
        lesson:
          "Count them, check they're good, then look at the price. Any one of the three can end it.",
      },
    },
    {
      id: "one-heart-short",
      tags: { level: 3 },
      questions: [
        {
          id: "backdoor-chance",
          think: "predict",
          concepts: ["backdoor"],
          kind: "choice",
          prompt:
            "You have two spades and there's one on the flop. You need spades on both the turn and the river. About how often?",
          options: [
            {
              id: "four",
              label: "1 time in 25",
              verdict: "best",
              why: "10 in 47, then 9 in 46: 4%.",
            },
            {
              id: "eight",
              label: "1 time in 12",
              verdict: "wrong",
              why: "Twice too many. That's closer to a pair making a set by the river.",
            },
            {
              id: "twenty",
              label: "1 time in 5",
              verdict: "wrong",
              why: "That's how often the first spade comes. You need the second one too.",
            },
          ],
          explain:
            "About 4%, so a {backdoor|backdoor flush draw} is worth roughly one extra out. Nobody calls because of one. It's useful as a tiebreak, and because one turn in five it becomes a real draw.",
        },
      ],
    },
  ],
};

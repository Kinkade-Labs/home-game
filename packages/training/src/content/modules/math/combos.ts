import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";
import { aceJack } from "./spots";

const aceQueen = vary(aceJack, { id: "math.aq-five-ways", cards: "As Qd" });
const nitInSmall = vary(aceJack, {
  id: "math.aj-five-ways-nit",
  villains: { SB: { type: "nit", notes: "Folds ace-ten to a raise and tells you about it." } },
});
const tenTurn = vary(aceJack, {
  id: "math.aj-five-ways-ten",
  line: { turn: { card: "Ts", acts: "SB check, UTG bet 60, BTN fold, SB raise 125" } },
});

export const flushRiver: Spot = {
  id: "math.combos-flush-river",
  hero: "BTN",
  cards: "As Kd",
  villains: {
    BB: { type: "station", notes: "Called a river bet with pocket sixes on a queen-high board." },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Kh 8h 3c", acts: "BB check, BTN bet 15, BB call" },
    turn: { card: "5s", acts: "BB check, BTN bet 35, BB call" },
    river: { card: "2h", acts: "BB check" },
  },
};

export const kingQueen: Spot = {
  id: "math.combos-kq-raised",
  hero: "HJ",
  cards: "Kc Qc",
  villains: {
    BB: {
      type: "rec",
      notes: "Raises sets and two pair straight away. Calls with everything else.",
    },
  },
  line: {
    pre: "HJ raise 10, BB call",
    flop: { cards: "Ks 9d 4h", acts: "BB check, HJ bet 14, BB call" },
    turn: { card: "6c", acts: "BB check" },
  },
};
const withNines = vary(kingQueen, { id: "math.combos-99", cards: "9c 9h" });
const nineTurn = vary(kingQueen, {
  id: "math.combos-kq-nine-turn",
  line: { turn: { card: "9s", acts: "BB check" } },
});

export const COMBOS: Lesson = {
  id: "math.combos",
  title: "Six, sixteen, four",
  asks: "How many ways can they have that?",
  summary: "Multiply what's left in the deck, then cross off what they'd have played differently.",
  teaches: ["combo", "blocker"],
  needs: ["math.against-a-range"],
  steps: [
    {
      id: "queen-ten",
      title: "He raises, and you think one word",
      table: { spot: aceJack },
      blocks: [
        {
          kind: "text",
          text: "$2/$5, five players to the flop. You bet top two pair on [Ah Jd 4s], the small blind called, and you bet again when the [Ks] came. Now he clicks it up to $125.\n\nEverybody at the table has the same thought: queen-ten, he's got the straight. Maybe. Before you believe it, find out how much of it there is.",
        },
        {
          kind: "question",
          question: {
            id: "count-qt",
            think: "read",
            concepts: ["combo"],
            kind: "number",
            prompt:
              "You can't see any queens or tens. How many different ways can he be holding queen-ten?",
            hint: "Any of four queens, with any of four tens.",
            answer: 16,
            within: 0,
            unit: "combos",
            explain:
              "Four queens times four tens: 16. Each exact pair of cards is a {combo}. Four of them are suited and twelve aren't, and that split is going to matter in a minute.",
          },
        },
      ],
    },
    {
      id: "the-sum",
      title: "It's one multiplication",
      blocks: [
        {
          kind: "text",
          text: "**Two different cards:** how many of one are left, times how many of the other. Nothing showing, that's 4 × 4 = 16. One ace gone, 3 × 4 = 12. An ace and a king gone, 3 × 3 = 9.\n\n**Pairs** have their own short list: 6 ways with none showing, 3 with one gone, 1 with two gone.",
        },
        {
          kind: "compare",
          head: ["Hand", "None gone", "One gone", "Two gone"],
          rows: [
            ["A pair", "6", "3", "1"],
            ["Two different cards", "16", "12", "9 or 8"],
            ["Only suited", "4", "3", "3 or 2"],
          ],
          note: "Two gone: 9 if it's one of each, 8 if both are the same rank. This shortcut has no error. It's the real answer.",
        },
        {
          kind: "text",
          text: "“Gone” means any card you can see: the board and your own two. So on a king-high flop, pocket kings has dropped to 3 ways and king-queen is still 12. The set everyone's scared of was outnumbered four to one before anybody bet.",
        },
        {
          kind: "tool",
          tool: "combos",
          title: "Count anything",
          preset: { range: "QT", dead: "As Jh Ah Jd 4s Ks" },
        },
      ],
    },
    {
      id: "count-the-fears",
      title: "Everything that beats you",
      table: { spot: aceJack },
      blocks: [
        {
          kind: "text",
          text: "Back to his raise. You've got aces and jacks. Here's the whole deck's opinion of that, before asking what he'd really do.",
        },
        {
          kind: "question",
          question: {
            id: "sort-the-raise",
            think: "read",
            concepts: ["combo", "range"],
            kind: "sort",
            prompt: "Which of these are ahead of ace-jack right now?",
            buckets: [
              { id: "beats", label: "Beats me" },
              { id: "behind", label: "I beat it" },
            ],
            items: [
              { id: "straight", label: "Queen-ten", hands: "QT", in: "beats", why: "4 × 4." },
              {
                id: "big-sets",
                label: "Aces, kings, jacks",
                hands: "AA, KK, JJ",
                in: "beats",
                why: "One way for aces, one for jacks, three for kings. You're holding half the bad news yourself.",
              },
              {
                id: "fours",
                label: "Fours",
                hands: "44",
                in: "beats",
                why: "One on the board, so three.",
              },
              {
                id: "ace-king",
                label: "Ace-king",
                hands: "AK",
                in: "beats",
                why: "Two aces and three kings left: six.",
              },
              {
                id: "small-two-pair",
                label: "King-jack, ace-four, king-four",
                hands: "KJ, A4, K4",
                in: "behind",
              },
              { id: "one-pair", label: "Ace-queen, ace-ten", hands: "AQ, AT", in: "behind" },
            ],
            explain:
              "All the sets together are 8 ways. Queen-ten alone is 16. When people go quiet here they're usually picturing a set, and it's the smaller problem by half.",
          },
        },
        {
          kind: "text",
          text: "See what your own ace and jack did? Holding one of each takes his pocket aces from 3 ways to 1, and the same for jacks. That's a {blocker}: a card in your hand he can't have.",
        },
      ],
    },
    {
      id: "actions-cut-more",
      title: "Now cross off what he'd have played differently",
      table: { spot: aceJack },
      blocks: [
        {
          kind: "text",
          text: "Cards take a few ways each. What he's **done** takes whole hands.\n\nAces, kings, ace-king: he'd have re-raised before the flop, and he just called. Off. Jacks: most people raise those too. Off, or nearly. Fours: possible, though a set with four others in the pot usually speaks up on the flop.\n\nQueen-ten? He called with two big cards, which he does. He called the flop with a {gutshot}, which he would. Then the king came and he woke up. Every step fits.",
        },
        {
          kind: "compare",
          head: ["", "In the deck", "After his actions"],
          rows: [
            ["Queen-ten", "16", "16"],
            ["Sets", "8", "3 at most"],
            ["Ace-king", "6", "0 or so"],
            ["King-jack", "6", "Some of them"],
            ["Ace-four, king-four", "15", "A few, suited"],
          ],
          note: "King-jack stays in offsuit, because he plays any two big cards. The offsuit fours fold before the flop, even in this game.",
        },
        {
          kind: "question",
          question: {
            id: "so-what-is-it",
            think: "read",
            concepts: ["combo", "range"],
            kind: "choice",
            prompt: "So what's the raise?",
            options: [
              {
                id: "queen-ten",
                label: "Mostly queen-ten: 16 ways against 3 of everything else that beats me",
                verdict: "best",
                why: "It's the biggest pile and the only one whose whole story hangs together.",
              },
              {
                id: "set",
                label: "Mostly sets: that's what raises turns",
                verdict: "wrong",
                why: "Sets do raise turns. They also raise earlier, and there are only three ways left of any of them.",
              },
              {
                id: "even",
                label: "About even: he either has the straight or two pair",
                verdict: "wrong",
                why: "On the raw deck you could say so. King-four offsuit and ace-four offsuit weren't in the hand by now.",
              },
            ],
            explain:
              "Your first thought was right, and now it has a size: about 16, to 3, to a few.\n\nDon't throw the few away, though. You owe $65 into $365, so you only need 15%, and top two gets there 9% of the time even against a straight. Put just **two** of his six king-jacks in the pile and you win 17% of the time overall.\n\nPut in one and it's 13%, a fold by a hair. So the call hangs on him raising two pair here some of the time, and that's the thing to watch him for. You'll play this hand out when you get to facing raises, with ace-king put back in to make it harder.",
          },
        },
        {
          kind: "callout",
          tone: "trap",
          title: "“He could have it”",
          text: "He could have nearly anything. When a hand scares you, name it, multiply it, then make it explain each thing he's done. If it can't, it's a fear and not a count.",
        },
      ],
    },
    {
      id: "against-what",
      title: "Three is a lot, or nothing",
      blocks: [
        {
          kind: "text",
          text: "A count by itself says nothing. Three ways to have a set is terrifying next to four ways to have anything else. Next to forty, forget it.\n\nSo finish the job: the hands you beat, over all of them. That's your chance of being good, and on the river it's exact.",
        },
        {
          kind: "math",
          title: "He bets the river. 8 ways he beats you, 4 ways he's bluffing",
          lines: [
            { say: "Everything he can have", sum: "8 + 4", is: 12, unit: "" },
            { say: "You're good", sum: "4 / 12", is: 33, unit: "%" },
          ],
        },
        {
          kind: "question",
          question: {
            id: "good-enough",
            think: "predict",
            concepts: ["combo", "pot-odds"],
            kind: "choice",
            prompt: "He'd bet half the pot with all twelve of those. Do you call?",
            options: [
              {
                id: "yes",
                label: "Yes: I need one in four and I'm good one in three",
                verdict: "best",
                why: "Count on one side, price on the other. That's a whole river decision.",
              },
              {
                id: "no",
                label: "No: he has me beaten two times in three",
                verdict: "wrong",
                why: "He does. At half pot you only need to win one time in four.",
              },
              {
                id: "depends",
                label: "Can't say without knowing the pot",
                verdict: "wrong",
                why: "Half the pot asks for 25% whether it's $20 or $2,000.",
              },
            ],
            explain:
              "33% against 25%. Call, and lose two times out of three with a clear conscience. If two of those four bluffs turn out to be hands he'd have given up with, you're at 2 in 10 and it's a fold. The arithmetic is perfect, so all of the risk is in the list.",
          },
        },
        {
          kind: "callout",
          tone: "table",
          title: "When to bother",
          text: "Most hands don't need it. If you'd call either way or fold either way, save your brain. Count when you change your mind twice in ten seconds. That's what close feels like.",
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
            id: "queen-ten-run",
            title: "How much queen-ten is there?",
            start: {
              table: { spot: aceJack },
              question: {
                id: "start",
                think: "read",
                concepts: ["combo", "blocker"],
                kind: "choice",
                prompt:
                  "Queen-ten is 16 ways. Take a guess before you count: which of these would get rid of the most of them?",
                options: [
                  {
                    id: "your-queen",
                    label: "You have a queen in your own hand",
                    verdict: "wrong",
                    why: "It feels like a lot because you're looking at it. Three queens are still out there.",
                  },
                  {
                    id: "ten-on-board",
                    label: "There's a ten on the board",
                    verdict: "wrong",
                    why: "Exactly the same as a queen in your hand: one card gone, a quarter of them.",
                  },
                  {
                    id: "tighter",
                    label: "Someone tighter is in the small blind",
                    verdict: "best",
                    why: "He folds the offsuit ones before the flop, and that's three-quarters of them.",
                  },
                ],
                explain: "A card takes four. A habit takes twelve. Have a look at each.",
              },
            },
            twists: [
              {
                id: "you-hold-a-queen",
                changes: "cards",
                from: "start",
                say: "You have [As Qd].",
                table: { spot: aceQueen },
                question: {
                  id: "you-hold-a-queen",
                  think: "read",
                  concepts: ["combo", "blocker"],
                  kind: "number",
                  prompt: "How many ways now?",
                  answer: 12,
                  within: 0,
                  unit: "combos",
                  explain:
                    "Three queens left, four tens. One card in your hand took a quarter of them.",
                },
                shift:
                  "You block four of the straights. It's still 12, and still his biggest pile, so the read hasn't moved. A blocker trims. It doesn't rescue you.",
              },
              {
                id: "nit",
                changes: "player",
                from: "start",
                say: "Ace-jack again. The small blind is a {nit}.",
                table: { spot: nitInSmall },
                question: {
                  id: "nit",
                  think: "read",
                  concepts: ["combo", "nit"],
                  kind: "choice",
                  prompt:
                    "He called $13 more from the small blind before the flop. How many queen-tens are left in there?",
                  options: [
                    {
                      id: "sixteen",
                      label: "16",
                      verdict: "wrong",
                      why: "That's the deck's answer. This one folds ace-ten to a raise.",
                    },
                    {
                      id: "four",
                      label: "4 at most",
                      verdict: "best",
                      why: "Only the suited ones, on a generous day.",
                    },
                    {
                      id: "twelve",
                      label: "12",
                      verdict: "wrong",
                      why: "That's the offsuit pile, which is exactly what he throws away.",
                    },
                  ],
                  explain:
                    "Twelve of the sixteen were offsuit, and he never plays them from there. So the straight goes from 16 to 4 at most, and three ways of fours is suddenly nearly as big.",
                },
                shift:
                  "No card moved. A different person took out twelve combos at once. That's three times what the queen in your hand did.",
              },
              {
                id: "ten-turn",
                changes: "board",
                from: "start",
                say: "The rec again. The turn was the [Ts], so now it's king-queen that makes the straight.",
                table: { spot: tenTurn },
                question: {
                  id: "ten-turn",
                  think: "read",
                  concepts: ["combo"],
                  kind: "number",
                  prompt: "How many ways can he have king-queen?",
                  answer: 16,
                  within: 0,
                  unit: "combos",
                  explain:
                    "No kings or queens showing: four times four. He'd have called the flop with a {gutshot} and the raise tells the same story.",
                },
                shift:
                  "A different card and a different hand to be scared of, and the count, the read and the problem are all exactly the same.",
              },
            ],
            lesson:
              "Your cards took four. The person took twelve. When a count matters, spend your time on the second kind.",
          },
        },
      ],
    },
  ],
  takeaways: [
    "Different cards: multiply what's left. Pairs: 6, 3, 1.",
    "Cards take a few ways. What they did takes whole hands.",
    "A count only means something next to another count.",
  ],
  drills: [
    {
      id: "quick-counts",
      tags: { level: 1 },
      questions: [
        {
          id: "sort",
          think: "read",
          concepts: ["combo", "blocker"],
          kind: "sort",
          prompt: "You have [As Kd] on [Kh 9s 4c]. How many ways can they have each of these?",
          buckets: [
            { id: "one", label: "1" },
            { id: "three", label: "3" },
            { id: "six", label: "6" },
            { id: "eight", label: "8" },
            { id: "sixteen", label: "16" },
          ],
          items: [
            { id: "kings", label: "Kings", in: "one", why: "You have one and the board has one." },
            { id: "nines", label: "Nines", in: "three" },
            { id: "aces", label: "Aces", in: "three", why: "Yours is the only one showing." },
            { id: "tens", label: "Tens", in: "six" },
            { id: "king-queen", label: "King-queen", in: "eight", why: "Two kings, four queens." },
            { id: "ace-king", label: "Ace-king", in: "six", why: "Three aces, two kings." },
            { id: "queen-jack", label: "Queen-jack", in: "sixteen" },
          ],
          explain:
            "All the sets add up to 7: one of kings, three each of nines and fours. King-queen alone is 8. That's why top pair, top kicker gets to be cheerful.",
        },
      ],
    },
    {
      id: "suited-only",
      tags: { level: 1 },
      questions: [
        {
          id: "suited",
          think: "read",
          concepts: ["combo"],
          kind: "number",
          prompt:
            "The flop is [Kh 8c 3d] and you have [Jd Jc]. He only plays king-queen when it's suited. How many ways can he have it?",
          answer: 3,
          within: 0,
          unit: "combos",
          explain:
            "One per suit, and the king of hearts is on the board: spades, clubs, diamonds. If he plays the offsuit ones as well it's 12. That's how much a single preflop habit is worth.",
        },
      ],
    },
    {
      id: "which-is-bigger",
      table: { spot: kingQueen, at: { street: "flop", acts: 1 } },
      tags: {
        level: 1,
        players: ["rec"],
        street: "flop",
        depth: "normal",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "sets-or-kings",
          think: "read",
          concepts: ["combo"],
          kind: "choice",
          prompt:
            "You have [Kc Qc]. Which has he got more ways: nines and fours together, or king-jack and king-ten together?",
          options: [
            {
              id: "kings",
              label: "King-jack and king-ten",
              verdict: "best",
              why: "Two kings left, times eight: 16.",
            },
            { id: "sets", label: "Nines and fours", verdict: "wrong", why: "Three each, so 6." },
            { id: "same", label: "About the same", verdict: "wrong", why: "16 against 6." },
          ],
          explain:
            "Even with a king in your own hand taking some away, there's nearly three times as much worse top pair as there are sets. Bet, and don't apologise for it.",
        },
      ],
    },
    {
      id: "what-the-call-removed",
      table: { spot: kingQueen },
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
          id: "removed",
          think: "read",
          concepts: ["combo", "range"],
          kind: "pick",
          prompt:
            "He called your $14 on [Ks 9d 4h] and didn't raise. Which of these did that take out, mostly?",
          options: [
            {
              id: "nines",
              label: "Nines",
              right: true,
              why: "He raises sets straight away. You've watched him do it.",
            },
            { id: "king-nine", label: "King-nine", right: true, why: "Two pair, same habit." },
            {
              id: "king-jack",
              label: "King-jack",
              right: false,
              why: "This is just what he calls with.",
            },
            {
              id: "ace-five",
              label: "Ace-five",
              right: true,
              why: "The other way: ace-high and nothing going on. Most nights even he lets that go for $14.",
            },
            { id: "ace-nine", label: "Ace-nine", right: false, why: "A pair and an ace. Calling." },
          ],
          explain:
            "One call trims both ends: the big hands would have raised and the empty ones would have folded. What's left is pairs, in the middle.",
        },
        {
          id: "turn-bet",
          think: "choose",
          concepts: ["combo", "value-bet"],
          kind: "act",
          prompt: "The [6c] changes nothing much, and he checks again. $49 in the middle.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "wrong",
              why: "The hands that beat you mostly left on the flop. The ones that pay are still here.",
            },
            {
              id: "bet",
              act: "bet",
              size: 0.7,
              verdict: "best",
              why: "Worse kings and nines call. You've counted what's ahead of you, and it's nearly gone.",
            },
            {
              id: "small",
              act: "bet",
              size: 0.25,
              verdict: "fine",
              why: "It's better than nothing. King-jack was going to pay three times as much.",
            },
          ],
          explain:
            "Sixteen ways to have king-jack or king-ten, plus his nines, against a handful of sets he's decided to be sneaky with for once. Bet.",
        },
      ],
    },
    {
      id: "the-third-heart",
      table: { spot: flushRiver },
      tags: {
        level: 3,
        players: ["station"],
        street: "river",
        depth: "normal",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "count",
          think: "read",
          concepts: ["combo", "station"],
          kind: "sort",
          prompt:
            "The third heart lands. He's called twice with anything that was something. What have you got to worry about?",
          buckets: [
            { id: "beats", label: "Beats me" },
            { id: "pays", label: "Worse, and might call" },
          ],
          items: [
            {
              id: "hearts",
              label: "Two hearts",
              hands:
                "AhQh, AhJh, AhTh, Ah9h, Ah7h, Ah6h, Ah5h, Ah4h, QhJh, QhTh, JhTh, Jh9h, Th9h, 9h7h, 7h6h, 6h5h, 7h5h, 6h4h, 5h4h",
              in: "beats",
              why: "It feels like all of them. It's 19.",
            },
            {
              id: "two-pair",
              label: "Two pair, a set, or ace-four suited",
              hands: "K8, K5s, K3s, K2s, 85s, 88, 33, Ac4c, Ad4d",
              in: "beats",
            },
            {
              id: "kings",
              label: "King-queen down to king-nine",
              hands: "KQ, KJ, KT, K9",
              in: "pays",
              why: "Two kings left, times sixteen cards.",
            },
            { id: "eights", label: "An eight", hands: "A8, 98s, T8s, 87s, Q8s, J8s", in: "pays" },
            {
              id: "middle",
              label: "Tens, nines, sevens, sixes",
              hands: "TT, 99, 77, 66",
              in: "pays",
            },
          ],
          explain:
            "39 beat you and 80 don't. The flush card is the most frightening one in the deck and it's still only 19 ways.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["combo", "value-bet", "station"],
          kind: "act",
          prompt: "He checks. $121 in the middle, $140 behind.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "wrong",
              why: "You're turning down 80 customers because of 39.",
            },
            {
              id: "half",
              act: "bet",
              size: 0.5,
              verdict: "best",
              why: "Kings, eights, some of the middle pairs. If only the kings and eights call, that's still 56 against 39.",
            },
            {
              id: "shove",
              act: "allin",
              verdict: "fine",
              why: "Kings may still pay. The eights and sixes start to notice the third heart at $140.",
            },
          ],
          explain:
            "He called a river with sixes. Bet about half the pot and expect to be shown worse most of the time. If he raises, that's a different count: nearly all of the 80 are gone, and so are you.",
        },
      ],
    },
    {
      id: "bluffs-and-value",
      tags: { level: 2 },
      questions: [
        {
          id: "share",
          think: "predict",
          concepts: ["combo", "pot-odds"],
          kind: "number",
          prompt:
            "River. You think he bets this way with 12 ways to have you beaten and 4 ways to be bluffing. How often are you good?",
          answer: 25,
          within: 1,
          unit: "%",
          explain: "4 out of 16. Not 4 out of 12: you have to count the bluffs in the total too.",
        },
        {
          id: "biggest-bet",
          think: "choose",
          concepts: ["pot-odds"],
          kind: "choice",
          prompt: "What's the biggest bet you can call with that and not lose money?",
          options: [
            {
              id: "third",
              label: "A third of the pot",
              verdict: "wrong",
              why: "You can stand more than that. A third only asks for 20%.",
            },
            {
              id: "half",
              label: "Half the pot",
              verdict: "best",
              why: "One in four, exactly what you have.",
            },
            {
              id: "pot",
              label: "The pot",
              verdict: "wrong",
              why: "One in three. You'd need two more bluffs in there.",
            },
          ],
          explain:
            "At half pot you break even. In practice people have fewer bluffs than you hope, so treat an exact tie as a fold.",
        },
      ],
    },
    {
      id: "fear-or-count",
      tags: { level: 2 },
      questions: [
        {
          id: "which-thought",
          think: "read",
          concepts: ["combo", "range"],
          kind: "choice",
          prompt:
            "You have aces on [Ts 7d 2c 7h]. He's called two bets. Which of these is a count, and not just a fear?",
          options: [
            {
              id: "could-have",
              label: "“He could have a seven.”",
              verdict: "wrong",
              why: "True. He could also have a ten, a flush draw that isn't there, or a sandwich.",
            },
            {
              id: "counted",
              label:
                "“Sevens he plays: A-7, 8-7, 7-6 suited. Six ways at most, against forty tens and pairs.”",
              verdict: "best",
              why: "Named hands, counted, next to what he has otherwise.",
            },
            {
              id: "always",
              label: "“They always have it when the board pairs.”",
              verdict: "wrong",
              why: "The seven that paired is one he can't have. Pairing makes sevens rarer.",
            },
          ],
          explain:
            "A paired board takes a card out of his hand. Two sevens showing leaves two, so ace-seven suited is 2 ways at the very most, not 4, and your own aces may have one of those. “He could have it” is true of nearly everything and settles nothing.",
        },
      ],
    },
    {
      id: "same-count-nit",
      tags: { level: 2 },
      questions: [
        {
          id: "remove",
          think: "read",
          concepts: ["combo", "nit"],
          kind: "pick",
          prompt:
            "The board is [Jh 8h 5c 2s]. You're counting what called two bets. It was a rec, and now you hear it's a nit. Which groups shrink the most?",
          options: [
            {
              id: "offsuit-jacks",
              label: "Queen-jack and jack-ten offsuit",
              right: true,
              why: "He folds most of those before the flop.",
            },
            {
              id: "eights",
              label: "Ten-eight and nine-eight",
              right: true,
              why: "Second pair doesn't get past his first fold.",
            },
            {
              id: "eights-set",
              label: "Eights",
              right: false,
              why: "He plays every pocket pair cheaply and loves this flop. Still 3.",
            },
            {
              id: "queens",
              label: "Queens and tens",
              right: false,
              why: "These are what a nit's two calls look like.",
            },
          ],
          explain:
            "The sets stay and the clutter around them goes. So 3 ways of eights was a rounding error against the rec and it's a real share of what the nit has left.",
        },
      ],
    },
    {
      id: "king-queen-run",
      tags: { level: 2, players: ["rec"], street: "turn", pot: "single", position: "in" },
      questions: [],
      whatIf: {
        id: "nines-count",
        title: "How many nines are there?",
        start: {
          table: { spot: kingQueen },
          question: {
            id: "start",
            think: "read",
            concepts: ["combo"],
            kind: "number",
            prompt: "You have [Kc Qc] on [Ks 9d 4h 6c]. How many ways can he have ace-nine?",
            answer: 12,
            within: 0,
            unit: "combos",
            explain: "Four aces, three nines.",
          },
        },
        twists: [
          {
            id: "nine-pairs",
            changes: "board",
            from: "start",
            say: "The turn is the [9s] instead of the six.",
            table: { spot: nineTurn },
            question: {
              id: "nine-pairs",
              think: "read",
              concepts: ["combo"],
              kind: "number",
              prompt: "Ace-nine just made trips. How many ways is it now?",
              answer: 8,
              within: 0,
              unit: "combos",
              explain: "Four aces, two nines. The card that made it dangerous also made it rarer.",
            },
            shift:
              "The hand got much stronger and a third of it disappeared. Both happened because of the same nine.",
          },
          {
            id: "you-have-nines",
            changes: "cards",
            from: "start",
            say: "Back to the six. You have [9c 9h], a set.",
            table: { spot: withNines },
            question: {
              id: "you-have-nines",
              think: "read",
              concepts: ["combo", "blocker"],
              kind: "number",
              prompt: "Ace-nine again. How many ways?",
              answer: 4,
              within: 0,
              unit: "combos",
              explain:
                "One nine left, four aces. You're blocking the second-best hand you wanted him to have. The good news is all the kings: ace-king, king-queen and king-jack are 12 ways each.",
            },
            shift:
              "Twelve down to four, and it isn't good news this time. You're ahead, so what you block are your customers. Bet for the kings.",
          },
        ],
        lesson:
          "The multiplication doesn't care who it helps. Look at whether the hands you're removing were beating you or paying you.",
      },
    },
  ],
};

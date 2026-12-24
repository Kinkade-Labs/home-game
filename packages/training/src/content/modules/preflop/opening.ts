import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";
import { BUTTON, CUTOFF, EARLY, MIDDLE } from "./ranges";

const kingNine: Spot = {
  id: "preflop.king-nine-under-the-gun",
  players: 9,
  hero: "UTG",
  cards: "Kc 9c",
  villains: {},
  line: { pre: "" },
};
const kingNineSix = vary(kingNine, { id: "preflop.king-nine-six-handed", players: 6 });
const kingNineButton = vary(kingNine, { id: "preflop.king-nine-button", hero: "BTN" });
const kingJackEarly = vary(kingNine, { id: "preflop.king-jack-under-the-gun", cards: "Kc Jd" });

const kingJackFlop: Spot = {
  id: "preflop.king-jack-top-pair",
  players: 9,
  hero: "UTG",
  cards: "Kc Jd",
  villains: { MP: { type: "reg" } },
  line: {
    pre: "UTG raise 10, MP call",
    flop: { cards: "Kh 7s 2d", acts: "UTG bet 12" },
  },
};

const first = (id: string, players: number, hero: Spot["hero"], cards: string): Spot => ({
  id: `preflop.${id}`,
  players,
  hero,
  cards,
  villains: {},
  line: { pre: "" },
});
const aceEight = first("ace-eight-suited-first", 9, "UTG", "Ad 8d");
const queenTen = first("queen-ten-hijack", 6, "HJ", "Qh Td");
const sixFive = first("six-five-button", 6, "BTN", "6s 5s");
const aceNine = first("ace-nine-hijack", 6, "HJ", "Ah 9s");
const fivesSix = first("fives-six-handed", 6, "UTG", "5h 5d");
const jackTen = first("jack-ten-under-the-gun", 9, "UTG", "Jh Th");

export const OPENING: Lesson = {
  id: "preflop.opening",
  title: "What do I open from here?",
  asks: "Nobody's in yet. Do I raise this?",
  summary:
    "Four {range|ranges}, one idea: the fewer people left behind you, the more you can play.",
  teaches: ["open-raise", "domination", "suited-connector", "gto"],
  steps: [
    {
      id: "king-nine",
      title: "Pretty, first, and nine-handed",
      table: { spot: kingNine },
      blocks: [
        {
          kind: "question",
          question: {
            id: "utg-move",
            think: "choose",
            concepts: ["open-raise", "position"],
            kind: "act",
            prompt: "Nine players, $1/$2. You're first to speak.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "best",
                why: "Eight people still get to look at their cards. This isn't good enough to go first with.",
              },
              {
                id: "limp",
                act: "call",
                verdict: "wrong",
                why: "Now four people see a flop with you, you're first or second to act, and nobody has folded anything better.",
              },
              {
                id: "raise",
                act: "raise",
                to: 10,
                verdict: "wrong",
                why: "The hands that call you from behind are mostly better kings, better clubs and pairs.",
              },
            ],
            explain:
              "The hand's fine. The chair isn't. On the button this is an easy raise, and by the end of the lesson you'll know which seat it starts in.",
          },
        },
      ],
    },
    {
      id: "just-calling",
      title: "What's wrong with $2?",
      blocks: [
        {
          kind: "text",
          text: "Half our table would {limp} that. It looks like the careful play: you're not sure about the hand, so pay the minimum and have a look.\n\nHere's what the $2 gets you. The big blind sees the flop free, with cards they'd have thrown away. Nobody folds, so you can't win the $3 that's already out there. And when somebody behind you makes it $12, your cheap flop costs $12, from a bad seat, with a hand you didn't think was worth $10.\n\nSo when nobody's in yet, raise or fold.",
        },
        {
          kind: "text",
          text: "Limping *behind* other limpers is another matter. The crowd's already there and the price is already low, and some hands like both. First in, you'd only be hoping for that.",
        },
        {
          kind: "question",
          question: {
            id: "good-two-dollars",
            think: "goal",
            concepts: ["limp", "set-mining"],
            kind: "choice",
            prompt: "Which of these is the best reason to put in $2 and no more?",
            options: [
              {
                id: "cheap",
                label: "You're first in with K-9 suited and want to keep it cheap",
                verdict: "wrong",
                why: "Only the people behind you decide if it stays cheap.",
              },
              {
                id: "fours",
                label: "Three people have limped and you have 4-4 on the button",
                verdict: "best",
                why: "You can see the crowd, you act last, and you're looking for a four.",
              },
              {
                id: "trap",
                label: "You're first in with aces, hoping somebody raises",
                verdict: "fine",
                why: "With a {maniac} behind you it can work. At a quiet table you've got aces, five opponents and $12 in the middle.",
              },
            ],
            explain:
              "The fours know what they're getting: three opponents, last to act, $2. The other two are waiting to find out. There's more on joining limpers in the lesson after next.",
          },
        },
      ],
    },
    {
      id: "count-behind",
      title: "Count who's left",
      blocks: [
        {
          kind: "text",
          text: `Say there are 70 card combinations you'd hate to run into: tens and better, ace-queen, ace-jack suited, king-queen suited. That's one hand in 19. We'll call it **the strong list**, and you'll meet it again.\n\nOne in 19 sounds rare. But that's per person.`,
        },
        {
          kind: "math",
          title: "Somebody behind you has one of those",
          lines: [
            { say: "One player has it", sum: "70 / 1326", is: 5, unit: "%" },
            {
              say: "At least one of the eight behind you, under the gun",
              sum: "1 - (1 - 70 / 1326) ^ 8",
              is: 35,
              unit: "%",
            },
          ],
        },
        {
          kind: "question",
          question: {
            id: "button-wakes",
            think: "predict",
            concepts: ["position", "range"],
            kind: "number",
            prompt:
              "Now you're on the button, with only the blinds left. About how often does at least one of them have a hand from the strong list?",
            hint: "Two people, one in 19 each.",
            answer: 10,
            within: 3,
            unit: "%",
            explain:
              "Around 10%. So under the gun you run into trouble a third of the time, and on the button a tenth. Nearly everything else about opening ranges follows from that. On top of it, the button acts last for the rest of the hand.",
          },
        },
      ],
    },
    {
      id: "trying-to-make",
      title: "What's this hand trying to make?",
      blocks: [
        {
          kind: "text",
          text: "Nobody remembers a grid. You can remember three reasons to play a hand, and most hands have one.",
        },
        {
          kind: "question",
          question: {
            id: "make-sort",
            think: "goal",
            concepts: ["suited-connector", "set", "domination"],
            kind: "sort",
            prompt: "What does each of these mostly get paid with?",
            buckets: [
              { id: "top-pair", label: "Top pair, good kicker" },
              { id: "set", label: "A set" },
              { id: "big", label: "A straight or a flush" },
            ],
            items: [
              { id: "aq", label: "A-Q", in: "top-pair" },
              { id: "kq", label: "K-Q", in: "top-pair" },
              { id: "44", label: "4-4", in: "set" },
              { id: "66", label: "6-6", in: "set" },
              { id: "87s", label: "8-7 suited", in: "big" },
              {
                id: "a5s",
                label: "A-5 suited",
                in: "big",
                why: "It does flop an ace sometimes. The kicker is awful, so that isn't what it's for.",
              },
              { id: "aj", label: "A-J", in: "top-pair" },
            ],
            explain:
              "Big cards want one pair with nobody holding the same pair and a better {kicker}. Small pairs want a third one, which comes on about 12% of flops, one in eight and a half. {suited-connector|Suited connectors} and small suited aces want to make something that isn't a pair at all.",
          },
        },
      ],
    },
    {
      id: "second-best",
      title: "The hands that look like paint",
      table: { spot: kingJackFlop, at: { street: "flop", acts: 0 } },
      blocks: [
        {
          kind: "text",
          text: "K-J offsuit. Two face cards, and people play it from anywhere. Say you raised it under the gun, a {reg} called behind you, and you got just what you asked for: top pair.\n\nCount the kings a sensible person calls an early raise with.",
        },
        {
          kind: "question",
          question: {
            id: "kings-sort",
            think: "read",
            concepts: ["domination", "combo", "kicker"],
            kind: "sort",
            prompt: "Where does each group leave your K-J?",
            buckets: [
              { id: "beats", label: "Beats you" },
              { id: "same", label: "Same hand" },
              { id: "worse", label: "You beat it" },
            ],
            items: [
              { id: "ak", label: "A-K", hands: "AK", in: "beats" },
              { id: "kq", label: "K-Q", hands: "KQ", in: "beats" },
              { id: "kj", label: "K-J", hands: "KJ", in: "same" },
              { id: "kts", label: "K-T suited", hands: "KTs", in: "worse" },
              {
                id: "sevens",
                label: "7-7",
                hands: "77",
                in: "beats",
                why: "Not a king, but it's the other thing that puts money in here.",
              },
            ],
            explain:
              "Sixteen better kings and two worse ones. A reg would have re-raised plenty of the ace-kings, so take them all out if you like: it's still eight to two. That's {domination}: you share a card and theirs comes with a bigger friend. When you flop nothing you lose a little, and when you flop your dream you lose more.",
          },
        },
        {
          kind: "callout",
          tone: "trap",
          title: "Two cards that look nice together",
          text: "K-J, Q-T and A-9 offsuit up front aren't unlucky hands. They make top pair about as often as the good ones do. The people who call you just have the better version of it.",
        },
      ],
    },
    {
      id: "early",
      title: "Up front: 1 hand in 9",
      blocks: [
        {
          kind: "range",
          title: "Six or more people left to act",
          layers: [
            {
              label: "Big cards: top pair that holds up",
              range: "ATs+, KTs+, QTs+, AQo+",
              tone: "value",
            },
            { label: "Pairs", range: "66+", tone: "medium" },
            {
              label: "Straights and flushes",
              range: "A9s, A3s-A5s, JTs, T9s, 98s, 87s, 76s",
              tone: "draw",
            },
          ],
          note: "150 {combo|combos}. The last few on each edge are close. At a quiet table 5-5, A-J and K-Q offsuit can come along; with a re-raiser behind you, 7-6 and 8-7 stay home.",
        },
        {
          kind: "text",
          text: "Read the edges, because they're the reasons again. Offsuit stops at A-Q, since A-J is where the people behind you start having you beaten. Pairs stop at sixes. The suited hands run in little staircases, touching or nearly.\n\nAnd there's a hole. A-5, A-4 and A-3 suited are in, while A-8, A-7 and A-6 aren't.",
        },
        {
          kind: "question",
          question: {
            id: "why-ace-five",
            think: "goal",
            concepts: ["domination", "suited-connector"],
            kind: "choice",
            prompt: "Why would A-5 suited get in up front ahead of A-8 suited?",
            options: [
              {
                id: "stronger",
                label: "It wins more often if you just deal all five cards",
                verdict: "wrong",
                why: "It's slightly behind: 41% to 43% against an early raiser's range. The extra comes from how it wins.",
              },
              {
                id: "hidden",
                label: "People don't expect you to have a five",
                verdict: "wrong",
                why: "They don't expect an eight either. Surprise isn't what makes a flush.",
              },
              {
                id: "straights",
                label: "It makes straights, and it's easier to fold when only an ace comes",
                verdict: "best",
                why: "A five and an ace use the same straight cards, 2-3-4. A-8 has none with both cards, and talks itself into calling with top pair.",
              },
            ],
            explain:
              "Both make the best flush. The difference is the rest of the time: A-5 has a few straights and knows it's a bad ace. A-8 is a bad ace with self-esteem.",
          },
        },
      ],
    },
    {
      id: "it-grows",
      title: "Then it grows",
      blocks: [
        {
          kind: "range",
          title: "Four seats, one range getting bigger",
          layers: [
            { label: "Button adds (38%)", range: BUTTON, tone: "air" },
            { label: "Cutoff adds (28%)", range: CUTOFF, tone: "draw" },
            { label: "Middle adds (19%)", range: MIDDLE, tone: "medium" },
            { label: "Early (11%)", range: EARLY, tone: "value" },
          ],
          note: "Each color is what that seat adds to the ones before it. Suited hands and offsuit big cards creep outward a step at a time.",
        },
        {
          kind: "text",
          text: "Don't memorize four charts. Learn the first one, then take a step out along each edge as the seats run out: the next pair down, the next suited king, the next offsuit ace. If you're a hand off, it costs you pennies. Playing the early seats like the button costs you real money.\n\nA solver ({gto|GTO}, the approach that can't be exploited) draws its early range much like ours. Its button is wider, and it plays the hand perfectly afterwards. We'll take 38% and a beer.",
        },
        {
          kind: "callout",
          tone: "table",
          title: "Six-handed? There's no early seat",
          text: "What counts is how many people are left, not what the chair's called. With six at the table, under the gun has five behind, the same as the lojack at a full game. So start from the middle range.",
        },
      ],
    },
    {
      id: "paint-early",
      title: "Your turn with the brush",
      blocks: [
        {
          kind: "question",
          question: {
            id: "paint-early-range",
            think: "choose",
            concepts: ["open-raise", "range"],
            kind: "range",
            prompt:
              "Nine-handed, under the gun, $200 stacks. Paint what you'd raise. Go by reasons and don't fuss over the edges.",
            hint: "Pairs, then big suited cards, then the small suited hands that touch, then a very short list of offsuit ones.",
            must: "77+, ATs+, A4s-A5s, KJs+, QJs, JTs, T9s, 98s, AQo+",
            not: "22-33, A6s-A7s, K2s-K8s, Q2s-Q8s, J2s-J8s, A2o-ATo, K2o-KJo, Q2o-QJo, J2o-JTo, T9o",
            explain:
              "If your picture has a thick top-left corner, a line of pairs and a thin staircase of suited hands, you've got it. Sixes, fives, A-J offsuit, K-Q offsuit and the last suited connectors are the arguable ones, so they didn't count either way.",
          },
        },
      ],
    },
    {
      id: "what-if",
      title: "Same cards, other chairs",
      blocks: [
        {
          kind: "what-if",
          whatIf: {
            id: "king-nine",
            title: "King-nine of clubs",
            start: {
              table: { spot: kingNine },
              question: {
                id: "nine-handed",
                think: "choose",
                concepts: ["open-raise"],
                kind: "act",
                prompt: "First in, eight people behind.",
                options: [
                  {
                    id: "fold",
                    act: "fold",
                    verdict: "best",
                    why: "Too many people left to wake up.",
                  },
                  {
                    id: "raise",
                    act: "raise",
                    to: 10,
                    verdict: "wrong",
                    why: "K-T suited is the last suited king up here, and this is the one after it.",
                  },
                ],
                explain: "One step outside the early range. Let it go.",
              },
            },
            twists: [
              {
                id: "button",
                changes: "position",
                from: "start",
                say: "It's folded round to you on the **button**.",
                table: { spot: kingNineButton },
                question: {
                  id: "on-button",
                  think: "choose",
                  concepts: ["open-raise", "in-position"],
                  kind: "act",
                  prompt: "Just the blinds left.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "wrong",
                      why: "Comfortably in. The button's suited kings go all the way down.",
                    },
                    {
                      id: "limp",
                      act: "call",
                      verdict: "wrong",
                      why: "It lets the big blind see a flop with 8-3 for nothing, and it can't win the blinds.",
                    },
                    {
                      id: "raise",
                      act: "raise",
                      to: 10,
                      verdict: "best",
                      why: "Two random hands to get through, and you act last if they call.",
                    },
                  ],
                  explain:
                    "The people who beat you in the first version haven't gone anywhere. They've folded already, and you watched them do it.",
                },
                shift:
                  "The cards didn't get better. Six chances for somebody to have you beaten went away, and you picked up the best seat.",
              },
              {
                id: "six-handed",
                changes: "players",
                from: "start",
                say: "Back under the gun, but it's a quiet Tuesday and only **six** of you turned up.",
                table: { spot: kingNineSix },
                question: {
                  id: "short-table",
                  think: "choose",
                  concepts: ["open-raise", "position"],
                  kind: "act",
                  prompt: "First to act, five behind you.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "fine",
                      why: "No disaster. It's near the edge, and if the table calls a lot you won't miss it.",
                    },
                    {
                      id: "raise",
                      act: "raise",
                      to: 10,
                      verdict: "best",
                      why: "Five people is a middle seat, and the middle range goes down to K-8 suited.",
                    },
                  ],
                  explain:
                    "It says “under the gun” on the label in both. But count: five people left, not eight. That's the lojack at a full table, wearing a different hat.",
                },
                shift:
                  "The name of the seat stayed the same and the number behind you didn't. Follow the number.",
              },
              {
                id: "king-jack",
                changes: "cards",
                from: "start",
                say: "Full table again, first to act. This time you pick up [Kc Jd].",
                table: { spot: kingJackEarly },
                question: {
                  id: "king-jack",
                  think: "choose",
                  concepts: ["domination", "open-raise"],
                  kind: "act",
                  prompt: "Under the gun, eight behind.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "best",
                      why: "A-K, K-Q and A-J all call or raise you, and they all have you in a headlock.",
                    },
                    {
                      id: "raise",
                      act: "raise",
                      to: 10,
                      verdict: "wrong",
                      why: "Two face cards, and nobody who calls from behind is happy to be shown a worse king.",
                    },
                    {
                      id: "limp",
                      act: "call",
                      verdict: "wrong",
                      why: "Cheaper to get in, same trouble once you're there.",
                    },
                  ],
                  explain:
                    "Prettier than K-9 and still a fold. It's about 26% against K-Q, and it has no flush to fall back on.",
                },
                shift:
                  "Higher cards, same answer. K-9 suited was a hand short of the range; K-J offsuit has a different problem, which is that its best flop is a trap.",
              },
            ],
            lesson:
              "Count the people behind you first. Then ask what the hand wants to make, and whether the ones who call will have a better version of it.",
          },
        },
      ],
    },
  ],
  takeaways: [
    "Raise or fold when you're first in.",
    "Count the people behind you: about 1 hand in 9 with a full table to go, 1 in 5 from the middle, better than 1 in 3 on the button.",
    "Ask what the hand makes. If it's top pair, ask who has the same one with a better kicker.",
  ],
  drills: [
    {
      id: "paint-button",
      tags: { level: 2 },
      questions: [
        {
          id: "button-range",
          think: "choose",
          concepts: ["open-raise", "in-position"],
          kind: "range",
          prompt:
            "Everyone has folded to you on the button. Two ordinary players in the blinds, $200 stacks. Paint your raises.",
          must: "22+, A2s+, K5s+, Q8s+, J8s+, T8s+, 97s+, 86s+, 75s+, 65s, 54s, A8o+, KTo+, QTo+, JTo",
          not: "K2o-K6o, Q2o-Q7o, J2o-J7o, T2o-T7o, 92o-96o, 82o-86o, 72o-75o, 62o-64o, 52o-53o, 42o-43o, 32o, 92s-94s, 82s-84s, 72s-73s, 62s, T2s-T4s, J2s-J4s",
          explain:
            "All the pairs, all the suited aces, most suited things that touch, and offsuit hands with two real cards in them. The free zone was wide on purpose: A-5 offsuit, K-9 offsuit and Q-6 suited are where good players start to differ.",
        },
      ],
    },
    {
      id: "paint-cutoff",
      tags: { level: 3 },
      questions: [
        {
          id: "cutoff-range",
          think: "choose",
          concepts: ["open-raise", "position"],
          kind: "range",
          start: MIDDLE,
          prompt:
            "This is a middle-seat range. Folded to you in the cutoff, three people left. Add what the cutoff adds.",
          must: `${MIDDLE}, 22-33, A9o, QTs, Q8s, J8s, 54s, KTo`,
          not: "K2o-K8o, Q2o-Q8o, J2o-J8o, T2o-T8o, A2o-A4o, 92o-97o, 82o-86o, 72o-75o, 62o-64o, Q2s-Q4s, J2s-J5s, T2s-T5s, 92s-94s, 82s-84s",
          explain:
            "One step out along each edge: the last pairs, another suited hand on each line, A-9 and K-T offsuit. You finish around 28%. If you ended closer to 40% you painted the button, and there's a person sitting there.",
        },
      ],
    },
    {
      id: "jack-ten-early",
      table: { spot: jackTen },
      tags: { level: 1, street: "pre", depth: "normal" },
      questions: [
        {
          id: "job",
          think: "goal",
          concepts: ["suited-connector"],
          kind: "choice",
          prompt: "Nine-handed, you're first. What would this hand like to flop?",
          options: [
            {
              id: "jack",
              label: "A jack, so it has top pair",
              verdict: "wrong",
              why: "Pleasant. But A-J, K-J and Q-J are all in the hands that call you.",
            },
            {
              id: "draws",
              label: "Two hearts, or cards around the jack and ten",
              verdict: "best",
              why: "Straights and flushes, or a big draw to one. That's what pays for the flops it misses.",
            },
            {
              id: "folds",
              label: "Nothing much, it's really a bluff",
              verdict: "wrong",
              why: "It's happy to win the blinds, but it has a real way of winning when called.",
            },
          ],
          explain: "Know what you came for. It's much easier to leave when you don't get it.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["open-raise"],
          kind: "act",
          prompt: "So?",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "fine",
              why: "Nobody ever went broke folding jack-ten under the gun. At a table that re-raises a lot it might be right.",
            },
            {
              id: "limp",
              act: "call",
              verdict: "wrong",
              why: "You get the multiway pot it doesn't mind, from the seat it does.",
            },
            {
              id: "raise",
              act: "raise",
              to: 10,
              verdict: "best",
              why: "In the early range: it touches, it's suited, and it isn't crushed by most of what calls.",
            },
          ],
          explain:
            "About as good as suited connectors get. The staircase goes down to 7-6 up front, so this one gets in easily.",
        },
      ],
    },
    {
      id: "ace-eight-early",
      table: { spot: aceEight },
      tags: { level: 1, street: "pre", depth: "normal" },
      questions: [
        {
          id: "move",
          think: "choose",
          concepts: ["domination", "open-raise"],
          kind: "act",
          prompt: "Nine-handed, first to act.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "The hole in the suited aces. Not high enough for the kicker, not low enough for the straights.",
            },
            {
              id: "limp",
              act: "call",
              verdict: "wrong",
              why: "“See a flop for two dollars” is how an ace-high flop ends up costing sixty.",
            },
            {
              id: "raise",
              act: "raise",
              to: 10,
              verdict: "wrong",
              why: "Three seats later, yes. Here A-T, A-J and A-Q are what calls you.",
            },
          ],
          explain:
            "It joins in the middle seats, where all the suited aces come in at once because there are fewer better ones behind.",
        },
      ],
    },
    {
      id: "queen-ten-hijack",
      table: { spot: queenTen },
      tags: { level: 2, street: "pre", depth: "normal" },
      questions: [
        {
          id: "move",
          think: "choose",
          concepts: ["domination", "open-raise"],
          kind: "act",
          prompt:
            "Six-handed, $200 each. The first player folds, and there are four people behind you.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "Not suited, and Q-J, K-Q, A-Q and A-T all cover it.",
            },
            {
              id: "raise",
              act: "raise",
              to: 10,
              verdict: "fine",
              why: "One seat early. If those four hardly ever wake up, go on.",
            },
            {
              id: "limp",
              act: "call",
              verdict: "wrong",
              why: "First in, raise or fold. If it isn't worth $10, it isn't worth $2 and a multiway pot.",
            },
          ],
          explain:
            "Offsuit broadway hands come in last because top pair is all they've got. K-J starts here, K-T and Q-T wait for the cutoff.",
        },
      ],
    },
    {
      id: "six-five-button",
      table: { spot: sixFive },
      tags: { level: 1, street: "pre", depth: "normal" },
      questions: [
        {
          id: "move",
          think: "choose",
          concepts: ["suited-connector", "in-position"],
          kind: "act",
          prompt: "Folded round to you, six-handed. The blinds are all that's left.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "wrong",
              why: "You've got the best seat and a hand that likes flops.",
            },
            {
              id: "limp",
              act: "call",
              verdict: "wrong",
              why: "You miss most flops with this. A raise wins some of those anyway; a limp doesn't.",
            },
            {
              id: "raise",
              act: "raise",
              to: 10,
              verdict: "best",
              why: "Sometimes they fold. When they don't, you've got the button and a hand that makes hidden straights.",
            },
          ],
          explain:
            "Nobody's worried about dominating a six. It plays because it's suited, connected and sitting in the right chair.",
        },
      ],
    },
    {
      id: "ace-nine-hijack",
      table: { spot: aceNine },
      tags: { level: 2, street: "pre", depth: "normal" },
      questions: [
        {
          id: "who-calls",
          think: "read",
          concepts: ["domination", "range"],
          kind: "pick",
          prompt:
            "Six-handed, one fold, and you raise this with four people behind you. You get one call. Which of these are you pleased to see turned over?",
          options: [
            {
              id: "at",
              label: "[Ac Tc]",
              right: false,
              why: "One pip of kicker, and it wins most of the ace-high flops.",
            },
            { id: "a5", label: "[Ad 5d]", right: true },
            { id: "98", label: "[9d 8d]", right: true },
            { id: "aj", label: "[Ac Js]", right: false, why: "You need a nine or a miracle." },
            {
              id: "88",
              label: "[8s 8c]",
              right: false,
              why: "It's ahead of you, a bit over half the time.",
            },
          ],
          explain:
            "A few hands that call a raise are dominated by A-9: small suited aces, and 9-8 suited. The list that dominates *you* is longer, and it plays bigger pots.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["open-raise", "domination"],
          kind: "act",
          prompt: "So what do you do with it?",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "Offsuit aces stop at A-T here. The cutoff can have this one.",
            },
            {
              id: "limp",
              act: "call",
              verdict: "wrong",
              why: "Limping an ace doesn't fix its kicker.",
            },
            {
              id: "raise",
              act: "raise",
              to: 10,
              verdict: "wrong",
              why: "An ace is one card. The nine is the hand.",
            },
          ],
          explain:
            "Look at the smaller card. That's the one that tells you where the hand belongs.",
        },
      ],
    },
    {
      id: "fives-short-table",
      table: { spot: fivesSix },
      tags: { level: 2, street: "pre", depth: "normal" },
      questions: [
        {
          id: "set-chance",
          think: "predict",
          concepts: ["set", "set-mining"],
          kind: "number",
          prompt: "You look down at fives. How often do you flop a set or better?",
          hint: "Two fives left, three cards.",
          answer: 12,
          within: 2,
          unit: "%",
          explain:
            "One flop in about eight and a half. So a small pair that needs a set has to have another way to win the rest of the time: folds, or being the best hand as it is.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["open-raise"],
          kind: "act",
          prompt: "Six-handed, first to act.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "wrong",
              why: "At a full table, fine. There are only five people behind you.",
            },
            {
              id: "limp",
              act: "call",
              verdict: "wrong",
              why: "You'd hit one time in eight and win a tiny pot when you did.",
            },
            {
              id: "raise",
              act: "raise",
              to: 10,
              verdict: "best",
              why: "Five behind is a middle seat, and the middle range starts at fours.",
            },
          ],
          explain:
            "Against one caller, fives are often still the best hand on an ugly flop. A raise gets you one caller more often than a limp does.",
        },
      ],
    },
    {
      id: "first-seat",
      tags: { level: 2 },
      questions: [
        {
          id: "queen-jack",
          think: "choose",
          concepts: ["open-raise", "position"],
          kind: "choice",
          prompt:
            "Full table, everyone folds to you, and you have Q-J offsuit. Which is the first seat you'd raise it from?",
          options: [
            {
              id: "utg",
              label: "Under the gun",
              verdict: "wrong",
              why: "Eight people, and most of their calling hands contain a better queen or a better jack.",
            },
            {
              id: "hj",
              label: "The hijack",
              verdict: "fine",
              why: "Close. K-J and A-T are the line there; this is just past it.",
            },
            {
              id: "co",
              label: "The cutoff",
              verdict: "best",
              why: "Three left. The hands that dominate it have mostly folded by now.",
            },
            {
              id: "btn",
              label: "Only the button",
              verdict: "wrong",
              why: "A bit shy. On the button you'd go two steps further, down to Q-9.",
            },
          ],
          explain:
            "If you know where one hand starts you can place its neighbors: K-J a seat earlier, Q-T with it, J-9 a seat later.",
        },
      ],
    },
    {
      id: "suited-or-not",
      tags: { level: 1 },
      questions: [
        {
          id: "nine-eight-two-ways",
          think: "goal",
          concepts: ["suited-connector"],
          kind: "choice",
          prompt:
            "Up front we raise 9-8 suited and throw 9-8 offsuit away without a second look. What's the suit doing?",
          options: [
            {
              id: "pairs",
              label: "Making its pairs of nines and eights better",
              verdict: "wrong",
              why: "A pair of nines is a pair of nines. The suit only matters when others join it.",
            },
            {
              id: "wins-double",
              label: "Doubling how often it wins",
              verdict: "wrong",
              why: "It adds a few percent, not double. It adds them in big pots, though, and in hands you can keep playing.",
            },
            {
              id: "extra",
              label: "Letting it make flushes too, and flop more draws worth playing",
              verdict: "best",
              why: "Two hearts on the flop turns a miss into nine outs. Offsuit, that flop's a fold.",
            },
          ],
          explain:
            "There are also three times as many offsuit combos as suited ones, 12 to 4. Playing “any connectors” from up front puts in a lot of hands to gain very little.",
        },
      ],
    },
    {
      id: "wake-up-count",
      tags: { level: 2 },
      questions: [
        {
          id: "hijack-count",
          think: "predict",
          concepts: ["position", "range"],
          kind: "choice",
          prompt:
            "Under the gun at a full table, somebody behind you has a hand from the strong list about 35% of the time. What about from the hijack, with four behind?",
          options: [
            {
              id: "ten",
              label: "About 10%",
              verdict: "wrong",
              why: "That's the button, with two people left.",
            },
            {
              id: "twenty",
              label: "About 20%",
              verdict: "best",
              why: "Four people at 5% each, minus a sliver for overlap.",
            },
            {
              id: "thirty",
              label: "About 30%",
              verdict: "wrong",
              why: "That's six or seven people.",
            },
          ],
          explain:
            "Roughly 5% a head. Count the heads and you've got the number, and the number is most of the reason the ranges grow.",
        },
      ],
    },
  ],
};

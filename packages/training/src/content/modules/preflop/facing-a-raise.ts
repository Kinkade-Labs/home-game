import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";
import { BUTTON_CALLS, STRONG } from "./ranges";

/** The nit up front: 76 combos, about 1 hand in 17. */
const TIGHT_RAISE = "99+, AJs+, KQs, AQo+";
/** Somebody who raises a third of what he's dealt, which is a maniac's number: 430 combos. */
const LOOSE_RAISE =
  "22+, A2s+, K5s+, Q7s+, J7s+, T7s+, 97s+, 86s+, 75s+, 65s, 54s, A5o+, K9o+, QTo+, JTo";

const aceJackNit: Spot = {
  id: "preflop.ace-jack-nit-raise",
  players: 9,
  stack: 300,
  hero: "CO",
  cards: "Ah Jh",
  villains: {
    UTG: { type: "nit", notes: "His second raise in two hours. The first was queens." },
    BTN: { type: "reg" },
  },
  line: { pre: "UTG raise 12, UTG1 fold, MP fold, LJ fold, HJ fold" },
};
/** Say you'd called. The flop you were hoping for. */
const aceJackFlop = vary(aceJackNit, {
  id: "preflop.ace-jack-nit-flop",
  villains: {
    UTG: {
      notes:
        "His second raise in two hours. The first was queens. He bet them once on an ace-high flop, then checked twice.",
    },
  },
  line: {
    pre: "UTG raise 12, UTG1 fold, MP fold, LJ fold, HJ fold, CO call",
    flop: { cards: "Ad 8c 3s", acts: "UTG bet 20" },
  },
});
const aceJackLoose = vary(aceJackNit, {
  id: "preflop.ace-jack-loose-raise",
  villains: {
    UTG: { type: "maniac", notes: "Raises about every third hand, from any seat." },
  },
});
const aceJackButton = vary(aceJackNit, {
  id: "preflop.ace-jack-nit-raise-button",
  hero: "BTN",
  villains: { BTN: undefined, CO: { type: "reg" } },
  line: { pre: "UTG raise 12, UTG1 fold, MP fold, LJ fold, HJ fold, CO fold" },
});

const eightSevenWhale: Spot = {
  id: "preflop.eight-seven-whale-behind",
  stack: 300,
  hero: "BTN",
  cards: "8s 7s",
  villains: {
    HJ: { type: "reg" },
    BB: { type: "whale", notes: "Calls out of the big blind with anything he can see." },
  },
  line: { pre: "HJ raise 10" },
};

const kingQueenNit: Spot = {
  id: "preflop.king-queen-nit-raise",
  players: 9,
  hero: "BTN",
  cards: "Kd Qs",
  villains: { UTG: { type: "nit", notes: "Folded for an hour, then this." } },
  line: { pre: "UTG raise 12" },
};
const aceQueenManiac: Spot = {
  id: "preflop.ace-queen-maniac-raise",
  hero: "CO",
  cards: "Ac Qd",
  villains: {
    UTG: { type: "maniac", notes: "Raised nine of the last twenty hands. Showed J-4 suited." },
  },
  line: { pre: "UTG raise 12" },
};
const sevensButton: Spot = {
  id: "preflop.sevens-on-the-button",
  stack: 300,
  hero: "BTN",
  cards: "7h 7c",
  villains: { HJ: { type: "reg" } },
  line: { pre: "HJ raise 10" },
};
const jackTenManiacBehind: Spot = {
  id: "preflop.jack-ten-maniac-behind",
  stack: 300,
  hero: "HJ",
  cards: "Js Ts",
  villains: {
    UTG: { type: "reg" },
    CO: { type: "maniac", notes: "Re-raised three of the last ten raises." },
  },
  line: { pre: "UTG raise 10" },
};
const jackTenQuiet = vary(jackTenManiacBehind, {
  id: "preflop.jack-ten-quiet-behind",
  villains: { CO: { type: "rec", notes: "Limps and calls. Hasn't re-raised since you sat down." } },
});
const queensNit: Spot = {
  id: "preflop.queens-nit-raise",
  players: 9,
  stack: 300,
  hero: "HJ",
  cards: "Qc Qd",
  villains: { UTG1: { type: "nit" } },
  line: { pre: "UTG1 raise 12" },
};
const kingTenReg: Spot = {
  id: "preflop.king-ten-reg-raise",
  hero: "CO",
  cards: "Kc Td",
  villains: { UTG: { type: "reg" }, BTN: { type: "rec" } },
  line: { pre: "UTG raise 10" },
};
const eightsCutoff: Spot = {
  id: "preflop.eights-cutoff",
  hero: "CO",
  cards: "8d 8h",
  villains: {
    HJ: { type: "maniac", notes: "Raising one hand in three, and not folding to re-raises." },
    BTN: { type: "reg", notes: "Hasn't re-raised anybody in an hour." },
  },
  line: { pre: "HJ raise 10" },
};
const eightsNit = vary(eightsCutoff, {
  id: "preflop.eights-cutoff-nit",
  villains: { HJ: { type: "nit", notes: "Three raises since dinner." } },
});
const eightsNitDeep = vary(eightsNit, { id: "preflop.eights-cutoff-nit-deep", stack: 600 });

export const FACING_A_RAISE: Lesson = {
  id: "preflop.facing-a-raise",
  title: "They raised. Now what?",
  asks: "Re-raise, call or fold?",
  summary: "Who raised, how often they do it, and who's still behind you.",
  teaches: ["3-bet", "cold-call"],
  steps: [
    {
      id: "ace-jack",
      title: "Ace-jack suited and a quiet man",
      table: { spot: aceJackNit },
      blocks: [
        {
          kind: "text",
          text: "Nine-handed, $300 stacks. The {nit} makes it $12 from the first seat, and it's folded to you in the cutoff with [Ah Jh]. The {reg} on the button hasn't acted yet.",
        },
        {
          kind: "question",
          question: {
            id: "nit-move",
            think: "choose",
            concepts: ["cold-call", "3-bet", "domination"],
            kind: "act",
            prompt: "It's $12 to you.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "best",
                why: "He's raised twice in two hours, and the last one was queens. Your hand's in the wrong half of that.",
              },
              {
                id: "call",
                act: "call",
                verdict: "fine",
                why: "Being suited helps, and plenty of good players take this flop. You'd like the button to have folded first.",
              },
              {
                id: "raise",
                act: "raise",
                to: 36,
                verdict: "wrong",
                why: "What worse hand calls? And A-Q isn't folding. It puts $36 in to find out you're behind.",
              },
            ],
            explain:
              "Ace-jack suited is a hand people play without looking up. Look up. The question isn't whether it's a good hand, it's whether it's good against *his* raise.",
          },
        },
      ],
    },
    {
      id: "count-his-raise",
      title: "Lay out his raise",
      table: { spot: aceJackNit },
      blocks: [
        {
          kind: "text",
          text: "Give him nines and up, ace-jack suited and up, king-queen suited and ace-queen offsuit. That's generous for someone with his record.",
        },
        {
          kind: "question",
          question: {
            id: "nit-sort",
            think: "read",
            concepts: ["range", "combo", "domination"],
            kind: "sort",
            prompt: "Before any flop, where is each of these compared with your A-J?",
            buckets: [
              { id: "ahead", label: "Ahead of you" },
              { id: "same", label: "Same hand" },
              { id: "behind", label: "Behind you" },
            ],
            items: [
              { id: "big-aces", label: "A-K and A-Q", hands: "AK, AQ", in: "ahead" },
              { id: "big-pairs", label: "J-J and up", hands: "JJ+", in: "ahead" },
              {
                id: "nines-tens",
                label: "T-T and 9-9",
                hands: "TT, 99",
                in: "ahead",
                why: "Only just: you win about 47% of the time against those. Ahead is ahead, though.",
              },
              { id: "aj", label: "A-J suited", hands: "AJs", in: "same" },
              { id: "kq", label: "K-Q suited", hands: "KQs", in: "behind" },
            ],
            explain:
              "Fifty-four combos ahead of you and four behind. Over all of it you win about 36%, and that's before you've had to play it with a reg sitting behind you.",
          },
        },
      ],
    },
    {
      id: "flop-you-wanted",
      title: "The flop you were hoping for",
      table: { spot: aceJackFlop },
      blocks: [
        {
          kind: "text",
          text: "Say you'd called, and everyone else got out of the way. [Ad 8c 3s]. An ace! This is the good outcome, the one the $12 was for. He bets $20.",
        },
        {
          kind: "question",
          question: {
            id: "flop-sort",
            think: "read",
            concepts: ["domination", "combo", "reverse-implied-odds"],
            kind: "sort",
            prompt: "Same raising range as before. Where do his hands stand now?",
            buckets: [
              { id: "beats", label: "Beats you" },
              { id: "same", label: "Same hand" },
              { id: "behind", label: "You're ahead" },
            ],
            items: [
              { id: "ak", label: "A-K and A-Q", hands: "AK, AQ", in: "beats" },
              { id: "aa", label: "A-A", hands: "AA", in: "beats" },
              { id: "ajs", label: "A-J suited", hands: "AJs", in: "same" },
              { id: "pairs", label: "9-9 up to K-K", hands: "99-KK", in: "behind" },
              { id: "kqs", label: "K-Q suited", hands: "KQs", in: "behind" },
            ],
            explain:
              "You're ahead of 31 and behind 17. But those are the hands he *raised* with, and now he's bet $20. You need 30% to call. If he only bets when he has an ace, you're at 16% and it's a fold. You've seen him bet queens once on a flop like this. Put his kings and queens in the bet as well and you're at 45%, so here you call.\n\nThen think about the next two bets. He checked those queens on the turn. The hands that bet again are ace-king and ace-queen. So you win a small pot from the pairs and lose a big one to the aces. That's what being dominated costs, even on the flop you wanted.",
          },
        },
      ],
    },
    {
      id: "how-often",
      title: "Ask how often, before you ask where from",
      blocks: [
        {
          kind: "range",
          title: "Two people who both “made it $12”",
          layers: [
            { label: "Raises 1 hand in 3", range: LOOSE_RAISE, tone: "air" },
            { label: "Raises 1 hand in 17", range: TIGHT_RAISE, tone: "value" },
          ],
          note: "Your ace-jack suited has about 36% against the small one and 60% against the big one.",
        },
        {
          kind: "text",
          text: "Books teach you to read a raise by the seat it came from, because good players widen as the button gets closer. Most people at our tables don't. They raise the same hands from everywhere: the ones that make them sit up.\n\nSo the useful number is how often this person raises at all. It's easy to collect, too. You don't need a showdown, only to be awake while you're folding.",
        },
        {
          kind: "question",
          question: {
            id: "best-clue",
            think: "read",
            concepts: ["population-read", "range"],
            kind: "choice",
            prompt: "Somebody raises. Which of these would you most like to know?",
            options: [
              {
                id: "often",
                label: "How many hands he's raised in the last hour",
                verdict: "best",
                why: "Two in thirty and ten in thirty are different sports.",
              },
              {
                id: "seat",
                label: "Which seat he's raising from",
                verdict: "fine",
                why: "Useful against a reg, who changes with the seat. Many recs don't.",
              },
              {
                id: "stack",
                label: "Whether he's up or down tonight",
                verdict: "wrong",
                why: "A little, sometimes, if he's steaming. You'd see that in how often he's raising.",
              },
            ],
            explain:
              "Against the regs, look at the seat too. For everybody else, count raises and let the seat break ties.",
          },
        },
      ],
    },
    {
      id: "the-middle",
      title: "Who's still to come?",
      table: { spot: jackTenManiacBehind },
      blocks: [
        {
          kind: "text",
          text: "So much for the raiser. The other half of the decision hasn't acted yet.\n\nYou've got [Js Ts] in the hijack and a reg has raised. A {cold-call|call} looks careful: small pot, nice hand, see a flop. Look at who's left, though. A {maniac}, the button and both blinds.",
        },
        {
          kind: "question",
          question: {
            id: "call-dangers",
            think: "predict",
            concepts: ["cold-call", "squeeze", "out-of-position"],
            kind: "pick",
            prompt: "You call $10. Which of these are real problems?",
            options: [
              {
                id: "reraised",
                label: "The maniac re-raises and I've paid $10 to fold",
                right: true,
              },
              {
                id: "position",
                label: "The button calls, and now someone acts after me all hand",
                right: true,
              },
              {
                id: "ugly",
                label: "J-T suited isn't a good enough hand to be in here",
                right: false,
                why: "The hand's fine. Give it the button and the same call is easy.",
              },
              {
                id: "committed",
                label: "I'll have to keep calling because I've started",
                right: false,
                why: "Only if you let yourself. The $10 is gone either way.",
              },
            ],
            explain:
              "Neither has anything to do with your cards, or with the reg who raised. The second is a nuisance. The first is the expensive one, and how often it happens depends on who's sitting there.",
          },
        },
      ],
    },
    {
      id: "how-often-squeezed",
      title: "How often does it go wrong?",
      table: { spot: jackTenQuiet },
      blocks: [
        {
          kind: "compare",
          head: ["Still behind you", "Re-raises an early raise"],
          rows: [
            ["Nit, rec, station, whale", "1 to 3 hands in 100"],
            ["Reg", "about 7"],
            ["Maniac", "about 18"],
          ],
          note: "Our rough guesses for each type, to show the sum. Count your own table's when you can.",
        },
        {
          kind: "math",
          title: "At least one of them raises",
          lines: [
            {
              say: "Four ordinary people behind: cutoff, button and both blinds",
              sum: "1 - 0.976 ^ 4",
              is: 9,
              unit: "%",
            },
            {
              say: "Swap one for the maniac",
              sum: "1 - 0.82 * 0.976 ^ 3",
              is: 24,
              unit: "%",
            },
          ],
        },
        {
          kind: "text",
          text: "You'll have read that you should re-raise or fold from the middle seats and never just call. That's good advice in a room where the house takes a cut of every flop and two regs are waiting to {squeeze}. With four quiet people behind you it's more like nine times in a hundred, and nobody's taking a cut.",
        },
        {
          kind: "question",
          question: {
            id: "quiet-move",
            think: "choose",
            concepts: ["cold-call", "implied-odds"],
            kind: "act",
            prompt:
              "Same hand, same $10. The seat on your left belongs to a rec who hasn't re-raised all night. $300 each.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "fine",
                why: "Tidy, and a bit tight. You've got $290 behind and nobody back there who raises.",
              },
              {
                id: "call",
                act: "call",
                verdict: "best",
                why: "You'll see the flop for $10 nine times in ten, and if the rec comes too, he's welcome.",
              },
              {
                id: "raise",
                act: "raise",
                to: 32,
                verdict: "wrong",
                why: "The reg's best hands don't fold, and you've charged the rec $32 to give you action.",
              },
            ],
            explain:
              "Pairs and good suited hands can call from any seat when it's quiet behind and there's money to win. Big offsuit cards still can't: with K-J or A-T you want fewer people, and calling brings more.",
          },
        },
      ],
    },
    {
      id: "the-default",
      title: "Somewhere to stand",
      blocks: [
        {
          kind: "text",
          text: "Against an ordinary raise, say 1 hand in 7, here's where we start. You've met the first list. It's the strong one from the opening lesson: the hands you didn't want to wake up behind you. Now you're the one waking up.",
        },
        {
          kind: "range",
          title: "Facing an ordinary raise",
          layers: [
            { label: "Call too, if you're on the button", range: BUTTON_CALLS, tone: "draw" },
            { label: "Re-raise, from any seat", range: STRONG, tone: "value" },
          ],
          note: "Not on the button? Check who's behind first. Somebody back there who re-raises a lot: gold squares or fold. Quiet people and $250 or more: the pairs and suited hands can still call. A small pair needs less: 15 times the call behind and a raiser who can't fold aces. The big blind gets its own lesson.",
        },
        {
          kind: "compare",
          head: ["They raise", "Re-raise", "Call, if it's quiet behind"],
          rows: [
            [
              "1 in 15",
              "Queens and up, A-K",
              "J-J, T-T, A-Q suited, and other pairs hoping for a set",
            ],
            ["1 in 7", "The strong list", "Pairs, suited cards that touch"],
            ["1 in 3", "The stretched list", "The same, plus more of it"],
          ],
          note: "Strong: tens and up, A-J suited and up, K-Q suited, A-Q. Stretched: sevens and up, A-9 suited, K-T suited, Q-J suited, A-J, K-Q.",
        },
        {
          kind: "text",
          text: "You already know both lists from the limpers. They work here for the same reason: they're built to be ahead of what the other person's holding. When he raises more, use the longer one. When he raises less, even the short one's too long. If they're wide, A-J is one of the best hands at the table. If they're tight, it's the hand that costs you $80 on an ace-high flop.",
        },
      ],
    },
    {
      id: "company",
      title: "When you'd like some company",
      table: { spot: eightSevenWhale },
      blocks: [
        {
          kind: "text",
          text: "The reg opens to $10 and you're on the button with [8s 7s]. Before you do anything, look past the raiser. There's a {whale} in the big blind.",
        },
        {
          kind: "question",
          question: {
            id: "invite-whale",
            think: "choose",
            concepts: ["cold-call", "whale", "implied-odds"],
            kind: "act",
            prompt: "$300 each.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "wrong",
                why: "Best seat, a hand that makes straights and flushes, and someone who pays them off.",
              },
              {
                id: "call",
                act: "call",
                verdict: "best",
                why: "The whale comes along nearly every time, and he's the one you want to hit a flop with.",
              },
              {
                id: "raise",
                act: "raise",
                to: 32,
                verdict: "fine",
                why: "It can work on the reg. It also charges the whale $30 to stay, and he's the reason to be here.",
              },
            ],
            explain:
              "A call that lets a weak player in can beat a re-raise that keeps him out. Two conditions: you act last, and your hand likes a crowd. Eight-seven suited does, small pairs do. With ace-queen you'd re-raise and take the reg on alone.",
          },
        },
        {
          kind: "callout",
          tone: "trap",
          title: "Calling because the hand's too pretty to fold",
          text: "“It's suited” isn't a plan. If you call, say who you'd like in the pot and who you wouldn't. If you can't name anybody, you're calling because folding is boring.",
        },
      ],
    },
    {
      id: "what-if",
      title: "Same ace-jack, different trouble",
      blocks: [
        {
          kind: "what-if",
          whatIf: {
            id: "ace-jack",
            title: "Ace-jack of hearts, facing $12",
            start: {
              table: { spot: aceJackNit },
              question: {
                id: "start",
                think: "choose",
                concepts: ["domination"],
                kind: "act",
                prompt: "The nit's raise, you in the cutoff, a reg behind.",
                options: [
                  { id: "fold", act: "fold", verdict: "best", why: "54 combos to 4." },
                  {
                    id: "call",
                    act: "call",
                    verdict: "fine",
                    why: "Playable, just not with a reg waiting behind you.",
                  },
                  {
                    id: "raise",
                    act: "raise",
                    to: 36,
                    verdict: "wrong",
                    why: "Folds nothing you're losing to.",
                  },
                ],
                explain: "A good hand against most people. Not against two raises in two hours.",
              },
            },
            twists: [
              {
                id: "loose",
                changes: "player",
                from: "start",
                say: "The raiser is a {maniac} now. He raises about every third hand from wherever he happens to be sitting.",
                table: { spot: aceJackLoose },
                question: {
                  id: "loose",
                  think: "choose",
                  concepts: ["3-bet", "value-target"],
                  kind: "act",
                  prompt: "Same $12.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "wrong",
                      why: "You're a 60% favorite against what he raises.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "fine",
                      why: "Fine cards for it, and he'll keep betting for you. But a reg and two blinds can still join, and he'd often have paid $36.",
                    },
                    {
                      id: "raise",
                      act: "raise",
                      to: 36,
                      verdict: "best",
                      why: "A-T, K-J, Q-J suited and sixes mostly call, the reg gets out of the way, and you've got position.",
                    },
                  ],
                  explain:
                    "The re-raise is for value. He raised with worse aces and worse jacks. He lets some of the real rubbish go, and against what's left you're still about 58%.",
                },
                shift:
                  "Your cards are the same and the seat he raised from is the same. How often he does it went from 1 in 17 to 1 in 3, and everything followed.",
              },
              {
                id: "button",
                changes: "position",
                from: "start",
                say: "Back to the nit. You're on the **button**, and the reg folded in front of you.",
                table: { spot: aceJackButton },
                question: {
                  id: "button",
                  think: "choose",
                  concepts: ["cold-call", "in-position"],
                  kind: "act",
                  prompt: "Just the blinds left.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "fine",
                      why: "Nobody's going to call you a coward. He has it.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "best",
                      why: "Last to act, $288 behind, and hearts and straights he won't see coming. Go quietly if an ace flops and he keeps betting.",
                    },
                    {
                      id: "raise",
                      act: "raise",
                      to: 36,
                      verdict: "wrong",
                      why: "Position doesn't make him fold queens.",
                    },
                  ],
                  explain:
                    "You're still behind his range. But the reg, the one most likely to re-raise, is already out. That leaves the two blinds, and they'd need a big hand of their own. You act last on every street, and he plays big pairs very honestly.",
                },
                shift:
                  "He didn't get any weaker. What changed is who's left: two blinds where there was a reg and two blinds, and nobody who can call and act after you.",
              },
            ],
            lesson:
              "Who raised decides if your hand's any good. Who's behind you decides if you can just call with it.",
          },
        },
      ],
    },
  ],
  takeaways: [
    "Count how often they raise. A-J suited has about 36% against a nit's raise and 60% against somebody who raises a third of his hands.",
    "Before you call, look behind you. A maniac or a reg who re-raises a lot: re-raise or fold. Quiet people and money behind: pairs and good suited hands can call from any seat.",
    "The strong list re-raises an ordinary raise. Use the stretched one for somebody who raises every third hand, and queens, kings, aces and A-K for a nit.",
  ],
  drills: [
    {
      id: "raise-frequency",
      tags: { level: 1 },
      questions: [
        {
          id: "count-raises",
          think: "read",
          concepts: ["range", "population-read"],
          kind: "number",
          prompt:
            "You've watched somebody for 40 hands and he's raised six of them. What share is that?",
          answer: 15,
          within: 1,
          unit: "%",
          explain:
            "15%, about 1 in 7. An ordinary raiser. Forty hands is roughly an hour and a half, so you can have this number on most of the table by the second drink.",
        },
        {
          id: "what-it-means",
          think: "read",
          concepts: ["range"],
          kind: "choice",
          prompt: "He raises again. Which picture fits best?",
          options: [
            {
              id: "tight",
              label: "Queens and up, ace-king",
              verdict: "wrong",
              why: "That's 1 hand in 40. He'd have raised once.",
            },
            {
              id: "ordinary",
              label: "Pairs from sevens or so, good aces, suited big cards",
              verdict: "best",
              why: "That comes to around 15%.",
            },
            {
              id: "wide",
              label: "Any ace, any two face cards, anything suited that touches",
              verdict: "wrong",
              why: "That's one hand in three or more. He'd have raised thirteen or so.",
            },
          ],
          explain:
            "Go backwards from the count to the cards. It's rough, and it's much better than “he raised, so he's got it”.",
        },
      ],
    },
    {
      id: "king-queen-off",
      table: { spot: kingQueenNit },
      tags: { level: 1, players: ["nit"], street: "pre", depth: "normal" },
      questions: [
        {
          id: "move",
          think: "choose",
          concepts: ["domination", "nit"],
          kind: "act",
          prompt: "You're on the button. $12 to call.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "When you flop a king you're up against A-K. When you flop a queen, A-Q. When you flop nothing, everything.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "The button's lovely. It doesn't fix 31% against his hands.",
            },
            {
              id: "raise",
              act: "raise",
              to: 38,
              verdict: "wrong",
              why: "He raised once an hour for this. He isn't leaving.",
            },
          ],
          explain:
            "K-Q offsuit makes top pairs, and his whole range is better top pairs and pairs bigger than that. Suited, on the button, with more behind, you could take a flop.",
        },
      ],
    },
    {
      id: "ace-queen-maniac",
      table: { spot: aceQueenManiac },
      tags: { level: 1, players: ["maniac"], street: "pre", depth: "normal" },
      questions: [
        {
          id: "move",
          think: "choose",
          concepts: ["3-bet", "maniac"],
          kind: "act",
          prompt: "He makes it $12 under the gun. You're in the cutoff.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "wrong",
              why: "You're waiting for a better hand against a man who raises J-4?",
            },
            {
              id: "call",
              act: "call",
              verdict: "fine",
              why: "It keeps him betting, which he'll do anyway. It also lets three other people in.",
            },
            {
              id: "raise",
              act: "raise",
              to: 38,
              verdict: "best",
              why: "Him, alone, for more money, with a hand far ahead of his.",
            },
          ],
          explain:
            "“Under the gun” means something when a nit does it. Nine raises in twenty hands means more.",
        },
      ],
    },
    {
      id: "sevens-on-button",
      table: { spot: sevensButton },
      tags: { level: 1, players: ["reg"], street: "pre", depth: "deep" },
      questions: [
        {
          id: "move",
          think: "choose",
          concepts: ["cold-call", "set-mining"],
          kind: "act",
          prompt: "A reg opens to $10. $300 each.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "wrong",
              why: "A pair, the button, and 29 times the call behind.",
            },
            {
              id: "call",
              act: "call",
              verdict: "best",
              why: "Often good as it is on a low flop, big when a seven comes, and last to act the whole way.",
            },
            {
              id: "raise",
              act: "raise",
              to: 32,
              verdict: "wrong",
              why: "Better pairs continue, most worse hands fold, and you've made it expensive to flop a seven.",
            },
          ],
          explain:
            "Medium pairs are the classic button call. Too good to fold, and a re-raise mostly gets action from hands that beat them.",
        },
      ],
    },
    {
      id: "jack-ten-in-the-middle",
      table: { spot: jackTenManiacBehind },
      tags: { level: 2, players: ["reg", "maniac"], street: "pre", depth: "deep" },
      questions: [
        {
          id: "move",
          think: "choose",
          concepts: ["cold-call", "maniac"],
          kind: "act",
          prompt: "The reg raises, you're next, and the maniac's behind you.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "It needs a cheap flop, and he's in charge of the price.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "Three raises in ten got re-raised by that seat. Your $10 is a deposit you don't get back.",
            },
            {
              id: "raise",
              act: "raise",
              to: 32,
              verdict: "fine",
              why: "It takes the maniac's toy away. You need the reg to fold a fair amount, and with that note you'd like to know that first.",
            },
          ],
          explain:
            "Give this hand the button, or the sleepy cutoff from the lesson, and it's a call. The person behind you made this decision.",
        },
      ],
    },
    {
      id: "queens-and-nit",
      table: { spot: queensNit },
      tags: { level: 2, players: ["nit"], street: "pre", depth: "deep" },
      questions: [
        {
          id: "nit-equity",
          think: "predict",
          concepts: ["equity", "range"],
          kind: "number",
          prompt:
            "Say his raise is nines and up, A-J suited and up, K-Q suited and A-Q. How often do your queens win? Take a guess.",
          hint: "Kings and aces beat you. Everything else is behind.",
          answer: 59,
          within: 6,
          unit: "%",
          explain:
            "59%. Only twelve combos are ahead of you, and jacks, tens, nines and A-Q are well behind.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["3-bet", "nit"],
          kind: "act",
          prompt: "$12 to you in the hijack, four people behind.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "wrong",
              why: "Too much respect. He has twelve combos of kings and aces and a lot else.",
            },
            {
              id: "call",
              act: "call",
              verdict: "fine",
              why: "Keeps his jacks in. Also keeps the cutoff, the button and both blinds in.",
            },
            {
              id: "raise",
              act: "raise",
              to: 36,
              verdict: "best",
              why: "Jacks, tens and A-K call. If he raises again you can believe him, cheaply.",
            },
          ],
          explain:
            "You still re-raise nits. The list is just short: queens and up, and ace-king. A second raise from him is the end of the story, and that information's worth having for $36.",
        },
      ],
    },
    {
      id: "king-ten-out",
      table: { spot: kingTenReg },
      tags: { level: 1, players: ["reg", "rec"], street: "pre", depth: "normal" },
      questions: [
        {
          id: "move",
          think: "choose",
          concepts: ["domination", "cold-call"],
          kind: "act",
          prompt: "A reg raises under the gun. You haven't played a hand in forty minutes.",
          options: [
            { id: "fold", act: "fold", verdict: "best", why: "Forty-one minutes." },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "K-T flops a king and loses to K-Q, or flops a ten and loses to jacks.",
            },
            {
              id: "raise",
              act: "raise",
              to: 32,
              verdict: "wrong",
              why: "If you want to bluff him, pick a hand that isn't miserable when he calls.",
            },
          ],
          explain:
            "You'd open K-T offsuit from the cutoff if everyone folded. They didn't. Calling a raise needs a better hand than making one, because he's already told you he has something.",
        },
      ],
    },
    {
      id: "button-sort",
      tags: { level: 2 },
      questions: [
        {
          id: "sort-hands",
          think: "goal",
          concepts: ["3-bet", "cold-call"],
          kind: "sort",
          prompt:
            "On the button, an ordinary raiser opens to $10, $300 stacks. Which way does each hand go?",
          buckets: [
            { id: "reraise", label: "Re-raise" },
            { id: "call", label: "Call" },
            { id: "fold", label: "Fold" },
          ],
          items: [
            { id: "jj", label: "J-J", in: "reraise" },
            { id: "44", label: "4-4", in: "call" },
            { id: "98s", label: "9-8 suited", in: "call" },
            { id: "ako", label: "A-K", in: "reraise" },
            {
              id: "a9o",
              label: "A-9 offsuit",
              in: "fold",
              why: "One pair with a bad kicker, against a range full of good ones.",
            },
            { id: "kjs", label: "K-J suited", in: "call" },
            {
              id: "qjo",
              label: "Q-J offsuit",
              in: "fold",
              why: "Same cards as a hand you'd open from the cutoff. He raised, so the bar moved.",
            },
          ],
          explain:
            "Best hands raise. Hands that can turn into something big call. Hands that make a second-best pair fold, however nice they look.",
        },
      ],
    },
    {
      id: "eights-three-ways",
      tags: { level: 3, players: ["maniac"], street: "pre", depth: "normal" },
      questions: [],
      whatIf: {
        id: "eights",
        title: "Eights in the cutoff",
        start: {
          table: { spot: eightsCutoff },
          question: {
            id: "rec",
            think: "choose",
            concepts: ["3-bet", "rec"],
            kind: "act",
            prompt: "$1/$2, $200 each. The maniac makes it $10 and you're next.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "wrong",
                why: "Eights beat most of a range that wide.",
              },
              {
                id: "call",
                act: "call",
                verdict: "fine",
                why: "Reasonable, but it invites the reg and both blinds in, and eights don't want a crowd that size.",
              },
              {
                id: "raise",
                act: "raise",
                to: 32,
                verdict: "best",
                why: "He calls with worse pairs and any ace, and nobody else comes.",
              },
            ],
            explain:
              "You're 58% against what he raises. This is what the stretched list is for: it goes down to sevens.",
          },
        },
        twists: [
          {
            id: "nit",
            changes: "player",
            from: "start",
            say: "Now the raiser's a nit with three raises since dinner.",
            table: { spot: eightsNit },
            question: {
              id: "nit",
              think: "choose",
              concepts: ["nit", "set-mining"],
              kind: "act",
              prompt: "$10 to you, $190 behind it.",
              options: [
                {
                  id: "fold",
                  act: "fold",
                  verdict: "fine",
                  why: "Perfectly good. The reg behind you makes the call worth less.",
                },
                {
                  id: "call",
                  act: "call",
                  verdict: "best",
                  why: "You're hoping for an eight, there's 19 times your call behind, and he won't fold an overpair.",
                },
                {
                  id: "raise",
                  act: "raise",
                  to: 32,
                  verdict: "wrong",
                  why: "Folds nothing that beats you, which is most of it.",
                },
              ],
              explain:
                "The reg hasn't been re-raising, so you'll nearly always get your flop. Put somebody there who re-raises every orbit and you'd fold. It's a call for one reason, a set. If there's no eight and he bets, you're gone.",
            },
            shift:
              "Eights went from “probably the best hand” to “hoping to become it”. Same cards, same price.",
          },
          {
            id: "deep",
            changes: "depth",
            from: "last",
            say: "Same nit. It's midnight, and everybody has **$600**.",
            table: { spot: eightsNitDeep },
            question: {
              id: "deep",
              think: "predict",
              concepts: ["set-mining", "deep"],
              kind: "choice",
              prompt: "What does the extra money do for your eights?",
              options: [
                {
                  id: "raise-now",
                  label: "Lets you re-raise and push him around",
                  verdict: "wrong",
                  why: "He's raised three times since dinner. He isn't for pushing.",
                },
                {
                  id: "better-call",
                  label: "Makes the call clearly good, and changes nothing about a raise",
                  verdict: "best",
                  why: "Three times as much to win when the eight comes, from the same stubborn kings.",
                },
                {
                  id: "worse",
                  label: "Makes it worse, because you can lose more",
                  verdict: "wrong",
                  why: "Only if you go broke without an eight. The plan is to fold when it misses.",
                },
              ],
              explain:
                "Deep stacks reward the hand that turns into a monster. The pot he builds with aces is the prize.",
            },
            shift:
              "The reason to call stayed the same and got three times bigger. Eights still aren't raising him.",
          },
        ],
        lesson:
          "Against a wide raiser a pair is worth something as it is. Against a tight one it's a ticket, and the price of tickets depends on the stacks.",
      },
    },
    {
      id: "same-seat-two-people",
      tags: { level: 2 },
      questions: [
        {
          id: "say-it",
          think: "read",
          concepts: ["range", "3-bet"],
          kind: "say",
          prompt:
            "Two people raise to $10 from the hijack. One's a reg, one's a rec you've barely seen raise. You have A-J offsuit on the button. Say how you'd think about each.",
          model:
            "The reg opens the hijack with maybe one hand in five, so A-J is fine and I can re-raise or call, depending on how he takes it. The rec hardly raises, so when he does it's a big pair or a better ace. I fold, and it isn't close.",
          points: [
            "You estimated how often each one raises there",
            "You named better aces as the danger",
            "You ended up doing different things, or said why not",
          ],
          explain:
            "Same seat, same size, same cards in your hand. The only thing left to look at is who.",
        },
      ],
    },
  ],
};

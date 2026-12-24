import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";

/**
 * The triple barrel is counted three ways. Everyone's value: A-K, K-Q, A-A, 9-9, 8-8, 5-5, 3-3,
 * K-9 and K-8 suited, 7-6 suited. The thin bettor adds K-T, Q-Q, J-J, T-T. The bluffer adds the
 * unpaired Q-J, Q-T, J-T and small suited aces instead. K-J has 6%, 37% and 57% against the three;
 * 8-7 has 0%, 0% and 52%.
 */
const TRIPLE = {
  stack: 300,
  hero: "BTN" as const,
  cards: "Kh Jh",
  line: {
    pre: "CO raise 10, BTN call, SB fold, BB fold",
    flop: { cards: "Kc 8d 5s", acts: "CO bet 11, BTN call" },
    turn: { card: "3h", acts: "CO bet 30, BTN call" },
    river: { card: "9c", acts: "CO bet 80" },
  },
};

export const tripleNoRead: Spot = {
  ...TRIPLE,
  id: "players.reg-three-bets",
  villains: {
    CO: {
      type: "reg",
      notes:
        "An hour together. Raises most hands they play, always about the same amount. No rivers seen.",
    },
  },
};
const tripleHonest = vary(tripleNoRead, {
  id: "players.reg-honest",
  villains: {
    CO: {
      tendencies: ["underbluffs-rivers"],
      notes:
        "Two rivers seen. Bet one with a set. Checked the other with king-ten on a king-high board.",
    },
  },
});
const tripleThin = vary(tripleNoRead, {
  id: "players.reg-thin",
  villains: {
    CO: {
      tendencies: [],
      notes:
        "Two rivers seen, both after betting all three streets, both for real money: pocket tens on a king-high board, and jacks on a queen-high one.",
    },
  },
});
const tripleThinEight = vary(tripleThin, { id: "players.reg-thin-eight", cards: "8h 7h" });
const tripleBluffyEight = vary(tripleThinEight, {
  id: "players.reg-bluffy-eight",
  villains: {
    CO: {
      tendencies: ["barrels-too-much"],
      notes:
        "Two rivers seen, three bets each time. Called on both, and showed queen-ten high and a missed flush draw.",
    },
  },
});

/** Two bets, then a check. From a reg and from a rec it means opposite things. */
export const regChecksRiver: Spot = {
  id: "players.reg-checks-river",
  stack: 300,
  hero: "BTN",
  cards: "9h 8h",
  villains: {
    CO: {
      type: "reg",
      notes:
        "Bets thin on rivers: second pair, for value, an hour ago. When they check one, they usually let it go.",
    },
  },
  line: {
    pre: "CO raise 10, BTN call, SB fold, BB fold",
    flop: { cards: "Qh 7h 2c", acts: "CO bet 12, BTN call" },
    turn: { card: "4s", acts: "CO bet 30, BTN call" },
    river: { card: "Kd", acts: "CO check" },
  },
};
const recChecksRiver = vary(regChecksRiver, {
  id: "players.rec-checks-river",
  villains: {
    CO: {
      type: "rec",
      notes: "Checked top pair on a river an hour ago, then called a bet with it.",
    },
  },
});

/** Top set, first to act, and the reg is waiting for the usual bet. */
export const offScript: Spot = {
  id: "players.reg-off-script",
  stack: 300,
  hero: "CO",
  cards: "Jd Js",
  villains: {
    BTN: {
      type: "reg",
      tendencies: ["stabs-when-checked-to"],
      notes: "Hardly ever lets a flop go by when the raiser has checked it to them.",
    },
  },
  line: {
    pre: "CO raise 10, BTN call, SB fold, BB fold",
    flop: { cards: "Jh 7c 3d", acts: "" },
  },
};
const offScriptTurn = vary(offScript, {
  id: "players.reg-off-script-turn",
  line: {
    flop: { cards: "Jh 7c 3d", acts: "CO check, BTN bet 15, CO call" },
    turn: { card: "2s", acts: "" },
  },
});

const acesJackReg: Spot = {
  id: "players.reg-thin-river",
  stack: 300,
  hero: "BTN",
  cards: "Ah Jd",
  villains: {
    BB: { type: "reg", notes: "Tops up after every small loss. Folds rivers without fuss." },
  },
  line: {
    pre: "BTN raise 8, BB call",
    flop: { cards: "Jc 7h 3d", acts: "BB check, BTN bet 8, BB call" },
    turn: { card: "9s", acts: "BB check, BTN bet 25, BB call" },
    river: { card: "2h", acts: "BB check" },
  },
};

const regGaveUp: Spot = {
  id: "players.reg-gave-up",
  stack: 300,
  hero: "BTN",
  cards: "Js Ts",
  villains: {
    CO: {
      type: "reg",
      notes: "Bets top pair on every street.",
    },
  },
  line: {
    pre: "CO raise 10, BTN call, SB fold, BB fold",
    flop: { cards: "Ks 8d 5s", acts: "CO bet 11, BTN call" },
    turn: { card: "3h", acts: "CO check, BTN check" },
    river: { card: "2c", acts: "CO check" },
  },
};

const regReRaises: Spot = {
  id: "players.reg-re-raises",
  stack: 250,
  hero: "HJ",
  cards: "Kd Tc",
  villains: {
    BTN: { type: "reg", notes: "Has re-raised you twice tonight. You folded both times." },
  },
  line: { pre: "HJ raise 10, CO fold, BTN raise 32, SB fold, BB fold" },
};

export const THE_REG: Lesson = {
  id: "players.the-reg",
  title: "The one who's thinking about you",
  asks: "They know what they're doing. Now what?",
  summary: "Move less, find out which half of the game they skip, and step off the script.",
  teaches: ["reg", "balance", "table-image"],
  steps: [
    {
      id: "three-bets",
      title: "Three bets from somebody good",
      table: { spot: tripleNoRead },
      blocks: [
        {
          kind: "text",
          text: "Headphones, neat stack. They raise the cutoff, you call with [Kh Jh] and flop top pair on [Kc 8d 5s]. They bet $11. The [3h]: they bet $30. The [9c]: $80.\n\nAgainst the nit you'd be gone. Against the maniac you'd be calling before they'd finished. This one could be doing it for real, or thinly, or with nothing at all.",
        },
        {
          kind: "question",
          question: {
            id: "which-fact",
            think: "read",
            concepts: ["reg", "bluff-catcher", "read"],
            kind: "choice",
            prompt: "You need 30% to call. Which single fact would help you most right now?",
            options: [
              {
                id: "preflop",
                label: "How many hands they raise from the cutoff",
                verdict: "wrong",
                why: "It sets the scene. Four streets of deciding have happened since.",
              },
              {
                id: "rivers",
                label: "What they turned over the last two times they bet a river",
                verdict: "best",
                why: "Same street, same action. One look at that and this stops being a guess.",
              },
              {
                id: "winning",
                label: "Whether they're winning tonight",
                verdict: "wrong",
                why: "Might matter a bit. A good player with less in front of them mostly plays the same.",
              },
              {
                id: "image",
                label: "What they think of you",
                verdict: "fine",
                why: "This is the one player for whom that's a real question. You'll seldom know the answer, though.",
              },
            ],
            explain:
              "King-jack is a {bluff-catcher} here: it beats nothing they'd call a big bet *for*, and all of their bluffs. So it hangs on what they do on rivers. Which is lucky, because low-stakes regs mostly come in two kinds.",
          },
        },
      ],
    },
    {
      id: "two-kinds",
      title: "Two kinds, hardly ever both",
      blocks: [
        {
          kind: "text",
          text: "Playing rivers well takes two sorts of nerve. Betting one pair for value when you could be beaten. And betting nothing when you could be called.\n\nMost {reg|regs} at these stakes have one of the two. Some haven't got either and just bet their good hands. Hardly anybody has both.",
        },
        {
          kind: "compare",
          head: ["", "Bets thin", "Bluffs plenty"],
          rows: [
            [
              "You've seen",
              "One pair, three streets, for value",
              "Queen-high turned over on a river",
            ],
            ["Their river bet", "Real, sometimes only just", "Big hand or nothing"],
            ["Their river check", "Weak: a decent pair would have bet", "Often a decent pair"],
            ["So you", "Bluff when they check", "Call when they bet, bet thin when they check"],
          ],
          note: "The third row is the trick from the last few hands: if a hand goes in the bet, it isn't in the check.",
        },
        {
          kind: "text",
          text: "The quickest test: **have I seen them bet one pair on a river, for value?** One yes leans them to the left. One missed draw, shown because somebody paid, leans them to the right.",
        },
      ],
    },
    {
      id: "count-it",
      title: "One river, three regs",
      table: { spot: tripleNoRead },
      blocks: [
        {
          kind: "text",
          text: "Put numbers on it. Everybody bets three streets with the same strong hands. What they add to those is what makes them different.",
        },
        {
          kind: "question",
          question: {
            id: "who-adds-what",
            think: "read",
            concepts: ["reg", "combo", "range"],
            kind: "sort",
            prompt: "Whose river bet is each of these in?",
            buckets: [
              { id: "all", label: "All of them" },
              { id: "thin", label: "The thin bettor" },
              { id: "bluff", label: "The bluffer" },
            ],
            items: [
              { id: "big-kings", label: "A-K and K-Q", hands: "AK, KQ", in: "all" },
              { id: "sets", label: "A-A and the sets", hands: "AA, 99, 88, 55, 33", in: "all" },
              {
                id: "two-pair",
                label: "K-9, K-8 and 7-6 suited",
                hands: "K9s, K8s, 76s",
                in: "all",
              },
              {
                id: "thin",
                label: "K-T, Q-Q, J-J, T-T",
                hands: "KT, QQ, JJ, TT",
                in: "thin",
                why: "One pair that hopes you've got a smaller one. Most people check these by the river.",
              },
              {
                id: "air",
                label: "Q-J, Q-T, J-T and small suited aces",
                hands: "QJ, QT, JT, A4s, A3s, A2s",
                in: "bluff",
              },
            ],
            explain:
              "Everyone has the same 41 good hands. The thin bettor adds 23 you beat, and the bluffer has up to 51.\n\nWith king-jack (and the odd chop) you win about 6% against somebody who adds neither, 37% against the thin one, and over half against somebody who fires all of that air. If they only fire half of it, still about 40%. You need 30%.\n\nReal people bet some of these and check the rest. A thin bettor who only goes with half of their queens, jacks and tens leaves you at 25%, and that's a fold. So “bets thin” is a start, and “bet tens on a king-high board” is a lot better.",
          },
        },
        {
          kind: "callout",
          tone: "key",
          title: "Same call, two reasons",
          text: "You call the thin bettor because king-jack beats their *value*. You call the bluffer because it beats their *nothing*. Swap in a worse hand and only one of those reasons survives.",
        },
        {
          kind: "text",
          text: "And if you haven't seen a river yet? Then you've got a bit of all three regs in that chair, and king-jack lands close to the 30%. Call or fold, neither is a mistake. This is one of the rare hands where calling buys something as well: you get to see what they do here, and you'll use that all night.",
        },
      ],
    },
    {
      id: "their-check",
      title: "And when they stop",
      table: { spot: regChecksRiver },
      blocks: [
        {
          kind: "text",
          text: "Different hand. They bet the flop, bet the turn, and now a king comes and they check. You have [9h 8h] and a flush that never arrived.\n\nThis person bets second pair for value on rivers. You've seen it. A queen is second pair now, so there are fewer queens in this check than there'd be from most people, and hardly any better.",
        },
        {
          kind: "question",
          question: {
            id: "bluff-the-check",
            think: "choose",
            concepts: ["bluff", "reg", "scare-card"],
            kind: "act",
            prompt: "$107 in the middle.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "fine",
                why: "It costs nothing, and you could be wrong about them. But nine-high never wins, and this looks like somebody who's finished.",
              },
              {
                id: "small",
                act: "bet",
                size: 0.25,
                verdict: "wrong",
                why: "Pocket tens and the odd queen can find $25 out of curiosity.",
              },
              {
                id: "good",
                act: "bet",
                size: 0.67,
                verdict: "best",
                why: "Ace-high, small pairs, a queen that hates the king. It has to work two times in five.",
              },
            ],
            explain:
              "They planned to bet good hands and they didn't bet. The king's one of yours as far as they can tell: you called two streets and king-queen looks just like that. And once they've checked, this one lets go.\n\nBetting thin, firing the misses and folding after a check are three different habits. Plenty of people have one of them and not the others, so don't read all three off a single hand.",
          },
        },
        {
          kind: "text",
          text: "Now try it on the friend who checks top pair on rivers “to be safe”, then calls. Same two bets, same check, opposite hand. That one's checking *to call*, and bluffing them here is about the worst thing you can do with $70.",
        },
      ],
    },
    {
      id: "off-script",
      title: "Off the script",
      table: { spot: offScript },
      blocks: [
        {
          kind: "text",
          text: "Regs have studied. What they've studied is the usual line: you raise, you bet the flop, they know what to do. They've thought much less about the lines nobody takes.\n\nYou raise from the cutoff, the reg calls on the button, and you flop three jacks on [Jh 7c 3d]. You're first.",
        },
        {
          kind: "question",
          question: {
            id: "top-set",
            think: "choose",
            concepts: ["slowplay", "giving-rope", "reg"],
            kind: "act",
            prompt: "$23 in the middle. Your move.",
            options: [
              {
                id: "bet",
                act: "bet",
                size: 0.6,
                verdict: "fine",
                why: "Standard, and they know the standard answer: fold everything that missed. You've got the jacks, so most of it did.",
              },
              {
                id: "check",
                act: "check",
                verdict: "best",
                why: "A checked flop is something this one can't leave alone. Let their ten-nine and ace-five put money in.",
              },
              {
                id: "huge",
                act: "bet",
                size: 1.5,
                verdict: "wrong",
                why: "You're holding two jacks and the third is on the board. Who's calling?",
              },
            ],
            explain:
              "Against a caller you'd just bet: they call anyway. Against somebody who thinks, a check says “I missed”, and they've been taught to punish it. On a flop this dry you aren't risking much. With two hearts and a ten out there, bet.",
          },
        },
        {
          kind: "text",
          text: "One warning. If you check *only* your sets here, a reg will work it out by next month. Check a few ordinary hands too. That's what {balance|balanced} means at this table: having enough of both that your check doesn't give you away. It costs you a little, and this is the only person worth paying it for.",
        },
      ],
    },
    {
      id: "move-less",
      title: "Smaller moves",
      blocks: [
        {
          kind: "text",
          text: "Against a rec, if your read is wrong you find out straight away: they call the bluff. Against a reg nobody tells you anything. You start raising their blinds wider, and three weeks ago they started re-raising you lighter, and all you've noticed is that you keep getting bad flops.\n\nSo move away from the plain answer by a little, on something you've seen, and check now and then whether it's still true.",
        },
        {
          kind: "text",
          text: "This is where the solver earns its keep. {gto|The balanced answer} is the one that can't be taken advantage of. With no read, against somebody who'd notice, play close to that.\n\nOr just play fewer pots with them. They're good, there are seven other people here, and nobody's giving out medals.",
        },
        {
          kind: "callout",
          tone: "trap",
          title: "“They're good, so they can fold”",
          text: "They can. With queen-high, with a pair under the board, with a hand they already dislike. With $200 stacks and top pair they call like everyone else. Bluff their weak ranges, not their good hands.",
        },
      ],
    },
    {
      id: "one-page",
      title: "The reg on one page",
      blocks: [
        {
          kind: "text",
          text: "**How you'd know.** Raises nearly every hand they play, to about the same amount. Plays more from the button than from up front. Tops up after losing a little.",
        },
        {
          kind: "compare",
          head: ["Street", "What they usually do"],
          rows: [
            [
              "Before the flop",
              "Raises or folds. Tight early, wide on the button. Some light re-raises",
            ],
            [
              "Flop",
              "Bets often after raising. The size goes with the board, so it tells you little",
            ],
            ["Turn", "Carries on with good hands, good draws and some scary cards"],
            ["River", "Good hands, plus thin bets *or* bluffs, depending which kind"],
          ],
        },
        {
          kind: "compare",
          head: ["You", "What changes"],
          rows: [
            ["Value bets", "Normal. A bit thinner against the kind that bluffs"],
            ["Size", "Medium. They listen to the price"],
            ["Bluffs", "When they've checked twice, or against the kind that bets thin"],
            ["They bet", "Call if your pair beats what they add"],
            ["They raise", "Flop: hands and draws. River: mostly hands"],
          ],
        },
        {
          kind: "text",
          text: "**How sure?** That they're a reg: twenty hands will do. Which kind: wait for two rivers they bet. One bluff shown tells you they can, and nothing about how often.",
        },
      ],
    },
    {
      id: "what-if",
      title: "Same bets, different nerve",
      blocks: [
        {
          kind: "what-if",
          whatIf: {
            id: "triple",
            title: "$11, $30, $80",
            start: {
              table: { spot: tripleHonest },
              question: {
                id: "honest",
                think: "choose",
                concepts: ["reg", "underbluff"],
                kind: "act",
                prompt:
                  "You've got [Kh Jh]. You've seen two rivers from this reg: a bet with a set, and a check with king-ten. $80 to call.",
                options: [
                  {
                    id: "fold",
                    act: "fold",
                    verdict: "best",
                    why: "King-ten checks. So this is better than king-ten, and king-jack isn't by much.",
                  },
                  {
                    id: "call",
                    act: "call",
                    verdict: "fine",
                    why: "Not crazy, on two rivers' evidence. A call needs bluffs or thin bets, though, and so far you've seen neither.",
                  },
                  {
                    id: "raise",
                    act: "allin",
                    verdict: "wrong",
                    why: "A second good player could make this work somewhere else, some other day.",
                  },
                ],
                explain:
                  "A solid player who has neither kind of nerve. There are plenty of those: brave for two streets, then sensible. You win about 6% against their good hands, plus whatever they bluff. Two rivers is thin evidence, so if they show you a missed draw next week, move them.",
              },
            },
            twists: [
              {
                id: "thin",
                changes: "player",
                from: "start",
                say: "Same cards, same bets. You've watched this reg bet all three streets twice: with pocket tens on a king-high board, and with jacks on a queen-high one.",
                table: { spot: tripleThin },
                question: {
                  id: "thin",
                  think: "choose",
                  concepts: ["reg", "thin-value"],
                  kind: "act",
                  prompt: "$80 to call.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "fine",
                      why: "You've seen two hands, not a habit. If queens, jacks and tens only sometimes come this far, folding is right.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "best",
                      why: "King-ten, queens, jacks and tens are all in there now, and you beat them.",
                    },
                    {
                      id: "raise",
                      act: "allin",
                      verdict: "wrong",
                      why: "The hands you beat are thin bets. They fold to a raise.",
                    },
                  ],
                  explain:
                    "You win about 37% if they bet queens, jacks and tens like this every time, and you need 30%, so they have to do it about seven times in ten, or a bit less if they throw in the odd bluff. The tens on a king-high board are what make it a call. If all you knew was “bets a lot of rivers”, I'd fold. They aren't bluffing you, either. You're just ahead of a good part of what they think is value.",
                },
                shift:
                  "The strong hands are the same 41. They've added worse ones to the bottom, and king-jack sits above the new line.",
              },
              {
                id: "eight",
                changes: "cards",
                from: "last",
                say: "Still the thin bettor. Now you have [8h 7h]: a pair of eights.",
                table: { spot: tripleThinEight },
                question: {
                  id: "eight",
                  think: "choose",
                  concepts: ["bluff-catcher", "thin-value"],
                  kind: "act",
                  prompt: "$80 to call.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "best",
                      why: "Their thinnest bet is a pair of tens. You can't beat the *worst* hand they do this with.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "wrong",
                      why: "“They bet a lot” is true, and every one of those bets has you beaten.",
                    },
                    {
                      id: "raise",
                      act: "allin",
                      verdict: "wrong",
                      why: "It folds tens and gets called by everything better.",
                    },
                  ],
                  explain:
                    "Calling with third pair is how thin bettors get rich. They look aggressive, everyone decides they must be bluffing, and everyone's wrong.",
                },
                shift:
                  "The same read that made king-jack a call makes the eights a fold. It told you where their bets stop, and your hand moved to the other side of it.",
              },
              {
                id: "bluffer",
                changes: "player",
                from: "last",
                say: "Keep the eights. This reg has been called on two rivers tonight and showed queen-ten high and a missed flush draw.",
                table: { spot: tripleBluffyEight },
                question: {
                  id: "bluffer",
                  think: "choose",
                  concepts: ["bluff-catcher", "reg"],
                  kind: "act",
                  prompt: "$80 to call.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "wrong",
                      why: "King-jack and eights are nearly the same hand now. Both beat a bluff and neither beats a king.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "best",
                      why: "Queen-jack, queen-ten, jack-ten and small aces all missed. They only need to fire a bit under half of those.",
                    },
                    {
                      id: "raise",
                      act: "allin",
                      verdict: "wrong",
                      why: "You'd fold the hands you beat.",
                    },
                  ],
                  explain:
                    "It isn't comfortable, and you'll be shown ace-king some of the time. You need three wins in ten.",
                },
                shift: "They bet just as often as the thin one. The money's in *what with*.",
              },
            ],
            lesson:
              "“Aggressive” described two of these three, and it would have cost you money against one of them. What they've turned over on rivers did the work.",
          },
        },
      ],
    },
  ],
  takeaways: [
    "Ask one thing: have I seen them bet one pair on a river for value?",
    "Bets thin: call with better pairs, bluff when they check. Bluffs a lot: call with any decent pair, bet thin when they check.",
    "Take the line they haven't practised. A check with a big hand does more than a bigger bluff.",
    "Move a little, not a lot. This is the one player who moves back and doesn't tell you.",
  ],
  drills: [
    {
      id: "which-kind",
      tags: { level: 1, players: ["reg"] },
      questions: [
        {
          id: "which-kind",
          think: "read",
          concepts: ["reg", "showdown"],
          kind: "choice",
          prompt:
            "Three rivers from the same reg. Bet $90 with pocket jacks on a queen-high board, got called by a queen. Checked behind with ten-high. Bet $60 with ace-eight on an eight-high board, got paid. Which kind is this?",
          options: [
            {
              id: "thin",
              label: "Bets thin, doesn't bluff much",
              verdict: "best",
              why: "Two one-pair value bets, and when they had nothing they gave up.",
            },
            {
              id: "bluffy",
              label: "Bluffs plenty, doesn't bet thin",
              verdict: "wrong",
              why: "They had a perfect chance to bluff with ten-high and checked it.",
            },
            {
              id: "both",
              label: "Does both well: stay away",
              verdict: "wrong",
              why: "It'd take a river bluff to say that, and you've seen the opposite.",
            },
            {
              id: "neither",
              label: "Plays it safe on rivers",
              verdict: "wrong",
              why: "Jacks on a queen-high board for $90 isn't safe.",
            },
          ],
          explain:
            "The ten-high check is the hand most people wouldn't notice. It's half of the read.",
        },
      ],
    },
    {
      id: "reg-then-rec",
      tags: {
        level: 3,
        players: ["reg"],
        street: "river",
        depth: "deep",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [],
      whatIf: {
        id: "reg-then-rec",
        title: "Bet, bet, check",
        start: {
          table: { spot: regChecksRiver },
          question: {
            id: "reg",
            think: "read",
            concepts: ["reg", "line"],
            kind: "choice",
            prompt:
              "They bet $12 and $30, and check the king. This reg bets one pair for value on rivers. What's in the check?",
            options: [
              {
                id: "queens",
                label: "Mostly queens, waiting for you to bet",
                verdict: "wrong",
                why: "You watched them bet second pair on a river. The king makes them slower, but most good queens would have had a go.",
              },
              {
                id: "weak",
                label: "Mostly ace-high and middling pairs",
                verdict: "best",
                why: "What bluffed twice and quit, plus pairs that never liked it.",
              },
              {
                id: "monsters",
                label: "Sets, hoping you'll bluff",
                verdict: "wrong",
                why: "A set bets. It wants to be called by exactly the hands you'd have.",
              },
            ],
            explain: "Whatever would have bet, didn't. For this person that's a lot of hands.",
          },
        },
        twists: [
          {
            id: "rec",
            changes: "player",
            from: "start",
            say: "Now it's a {rec}, and an hour ago you saw them check top pair on a river and call a bet with it.",
            table: { spot: recChecksRiver },
            question: {
              id: "rec",
              think: "choose",
              concepts: ["rec", "bluff"],
              kind: "act",
              prompt: "The same two bets and the same check. You have nine-high.",
              options: [
                {
                  id: "check",
                  act: "check",
                  verdict: "best",
                  why: "Recs who bet twice usually have a hand. It's got nervous about the king, and it's going to call.",
                },
                {
                  id: "small",
                  act: "bet",
                  size: 0.33,
                  verdict: "wrong",
                  why: "Queens call this without looking up.",
                },
                {
                  id: "big",
                  act: "bet",
                  size: 0.67,
                  verdict: "wrong",
                  why: "The bluff that was good against the reg. Here most of what's left is a queen that's decided to see it.",
                },
              ],
              explain:
                "Their two bets were stronger than the reg's to begin with, and they don't bet one pair on the river, so it's all still sitting in the check.",
            },
            shift:
              "Identical action, opposite hand. The reg would have bet a queen. The rec checks it and calls.",
          },
        ],
        lesson: "Before you read a check, ask what this person bets.",
      },
    },
    {
      id: "off-script-turn",
      table: { spot: offScriptTurn },
      tags: {
        level: 2,
        players: ["reg"],
        street: "turn",
        depth: "deep",
        position: "out",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "off-script-turn",
          think: "choose",
          concepts: ["giving-rope", "reg", "slowplay"],
          kind: "act",
          prompt:
            "You checked top set, they bet $15, you called. The turn is the [2s] and you're first. $53 in the middle.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "best",
              why: "The story's still “I've got a pair I'm not proud of”. If they bluff, they'll do it again. If they have a jack-something, they'll bet that.",
            },
            {
              id: "small",
              act: "bet",
              size: 0.35,
              verdict: "fine",
              why: "It gets a call from sevens. It also ends the show.",
            },
            {
              id: "big",
              act: "bet",
              size: 1.2,
              verdict: "wrong",
              why: "Check, call, then a huge bet. They've read the book where that's a set.",
            },
          ],
          explain:
            "No draws have shown up and they do the betting for you. Come alive on the river, or when they do.",
        },
      ],
    },
    {
      id: "aj-size",
      table: { spot: acesJackReg },
      tags: {
        level: 2,
        players: ["reg"],
        street: "river",
        depth: "deep",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "aj-size",
          think: "choose",
          concepts: ["thin-value", "elastic", "reg"],
          kind: "size",
          prompt: "[Ah Jd] on [Jc 7h 3d 9s 2h]. They've called twice and check. $83 in the middle.",
          from: 0.2,
          to: 1.6,
          bands: [
            {
              upTo: 0.65,
              verdict: "best",
              why: "Worse jacks and some nines can call this, and it looks like a bet you'd make with anything.",
            },
            { upTo: 0.9, verdict: "fine", why: "Jacks are still thinking. Nines have gone." },
            {
              upTo: 1.6,
              verdict: "wrong",
              why: "They fold everything you beat. That's a skill, and they have it.",
            },
          ],
          explain:
            "You'd bet the pot against a caller. A reg knows what a third big bet from most people means, so the size has to leave the door open.",
        },
      ],
    },
    {
      id: "gave-up",
      table: { spot: regGaveUp },
      tags: {
        level: 2,
        players: ["reg"],
        street: "river",
        depth: "deep",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "who-is-left",
          think: "read",
          concepts: ["reg", "range"],
          kind: "choice",
          prompt:
            "They bet the flop, checked the turn, and check the river. This reg bets top pair on every street. Which hand don't they have?",
          options: [
            {
              id: "king",
              label: "A decent king",
              verdict: "best",
              why: "You've seen where kings go. They'd have bet the turn, and if not the turn, this.",
            },
            {
              id: "tens",
              label: "Pocket tens",
              verdict: "wrong",
              why: "Bets once, checks twice. It fits perfectly.",
            },
            {
              id: "ace-queen",
              label: "Ace-queen",
              verdict: "wrong",
              why: "The usual flop bet with nothing, then a sensible stop.",
            },
          ],
          explain: "Two chances to bet a king, and neither one taken.",
        },
        {
          id: "act",
          think: "choose",
          concepts: ["bluff", "fold-equity"],
          kind: "act",
          prompt: "Your spades missed. $45 in the middle.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "wrong",
              why: "Jack-high beats close to nothing.",
            },
            {
              id: "half",
              act: "bet",
              size: 0.6,
              verdict: "best",
              why: "Ace-high and small pairs are most of what's here, and this person folds them.",
            },
            {
              id: "huge",
              act: "bet",
              size: 2.5,
              verdict: "wrong",
              why: "You'd be paying four times as much to fold the same ace-queen.",
            },
          ],
          explain:
            "$25 to win $45, so it has to work a bit more than a third of the time. Without a king in there it works most of the time. Pick the moment they've already let go.",
        },
      ],
    },
    {
      id: "adjusted-or-had-it",
      table: { spot: regReRaises },
      tags: { level: 2, players: ["reg"], street: "pre", depth: "normal" },
      questions: [
        {
          id: "adjusted-or-had-it",
          think: "read",
          concepts: ["reg", "3-bet", "read"],
          kind: "choice",
          prompt:
            "Third time tonight the reg on the button has re-raised you. Are they picking on you?",
          options: [
            {
              id: "yes",
              label: "Yes: three times is a pattern",
              verdict: "wrong",
              why: "Three good hands in an evening isn't strange either. You haven't seen a card.",
            },
            {
              id: "no",
              label: "No: a re-raise is a re-raise",
              verdict: "wrong",
              why: "From the nit, sure. A reg on the button does this with some lighter hands.",
            },
            {
              id: "unsure",
              label: "Can't tell yet: wait until you've seen one",
              verdict: "best",
              why: "It'll cost you nothing to wait with king-ten.",
            },
          ],
          explain:
            "“They're doing it to me” is the feeling that makes people play king-ten offsuit out of position for $250.",
        },
        {
          id: "act",
          think: "choose",
          concepts: ["3-bet", "domination"],
          kind: "act",
          prompt: "You have [Kd Tc].",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "You're behind their good hands, first to act, and even if they are picking on you this isn't the hand to prove it with.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "You'll flop a ten and not know, or flop a king and wish you didn't.",
            },
            {
              id: "raise",
              act: "raise",
              to: 85,
              verdict: "wrong",
              why: "To send a message. They can read, and they've got position.",
            },
          ],
          explain:
            "If they really are doing it light, you'll fight back with ace-king, queens and the odd suited ace. There's no hurry.",
        },
      ],
    },
    {
      id: "balance-or-not",
      tags: { level: 2 },
      questions: [
        {
          id: "balance-or-not",
          think: "goal",
          concepts: ["balance", "table-image", "exploit"],
          kind: "sort",
          prompt:
            "You size your river bets big with monsters and small with one pair. Who's going to notice?",
          buckets: [
            { id: "relax", label: "Keep doing it" },
            { id: "mix", label: "Mix it up a bit" },
          ],
          items: [
            { id: "station", label: "The station who's calling either way", in: "relax" },
            { id: "weekly-reg", label: "The reg you play with every Friday", in: "mix" },
            { id: "whale", label: "The whale on their third buy-in", in: "relax" },
            { id: "stranger", label: "A rec passing through tonight", in: "relax" },
            {
              id: "group",
              label: "Your own group, five years in",
              in: "mix",
              why: "They're not studying you. They've just been there every time. What your own friends know about you gets a lesson to itself in Our Game.",
            },
          ],
          explain: "Mixing it up is a price you pay for being watched. No audience, no price.",
        },
      ],
    },
    {
      id: "avoid",
      tags: { level: 1, players: ["reg"] },
      questions: [
        {
          id: "avoid",
          think: "goal",
          concepts: ["reg", "in-position"],
          kind: "choice",
          prompt:
            "Your seat's to the reg's right, so they act after you all night. What's the best plan?",
          options: [
            {
              id: "war",
              label: "Play back at them, or they'll run you over",
              verdict: "wrong",
              why: "Out of position, against the best player here, for pride.",
            },
            {
              id: "fewer",
              label: "Fewer hands when they're likely to come along, and move if a seat opens",
              verdict: "best",
              why: "The easy money's in the other chairs. You don't need theirs.",
            },
            {
              id: "nothing",
              label: "Play the same as always",
              verdict: "wrong",
              why: "Then your loosest hands are getting played in the worst seat against the wrong person.",
            },
            {
              id: "fold",
              label: "Fold everything but the top few hands",
              verdict: "wrong",
              why: "And give up on the station in seat three as well? Tighten where the reg is, not everywhere.",
            },
          ],
          explain:
            "There are easier people here to win from, and all of them are sitting still. Save your loose hands for when the reg has folded.",
        },
      ],
    },
  ],
};

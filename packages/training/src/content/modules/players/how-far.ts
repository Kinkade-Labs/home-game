import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";

/**
 * The early raiser's hands, with your ten and nine out: A-A to 9-9 (30 combos), 8-8 and 6-6 (6),
 * the big cards that missed 8-6-3 (89), 7-7 and 9-8 suited. About two in three have no pair.
 */
export const rangeBettor: Spot = {
  id: "players.bets-every-flop",
  stack: 300,
  hero: "BB",
  cards: "Th 9h",
  villains: {
    UTG: {
      type: "reg",
      notes:
        "Raised up front and bet the flop nine times out of nine, on all sorts of boards. One got shown: ace-king, on nine-seven-two. Raised twice, folded twice.",
    },
  },
  line: {
    pre: "UTG raise 10, HJ fold, CO fold, BTN fold, SB fold, BB call",
    flop: { cards: "8h 6h 3c", acts: "BB check, UTG bet 12" },
  },
};
const rangeBettorAceKing = vary(rangeBettor, {
  id: "players.bets-every-flop-ace-king",
  line: { flop: { cards: "As Kd 4h", acts: "BB check, UTG bet 12" } },
});
const rangeBettorOnce = vary(rangeBettor, {
  id: "players.bet-one-flop",
  villains: {
    UTG: { notes: "Raised up front once before, and bet that flop. You folded and saw nothing." },
  },
});
const rangeBettorAceDeuce = vary(rangeBettor, {
  id: "players.bets-every-flop-ace-deuce",
  cards: "Ad 2d",
});

/** Nines, a jack out there, and a second bet from somebody you half know. */
export const notSure: Spot = {
  id: "players.not-sure",
  stack: 300,
  hero: "BB",
  cards: "9s 9c",
  villains: {
    CO: { type: "rec", notes: "Plays a lot of hands. You haven't seen what they bet turns with." },
  },
  line: {
    pre: "CO raise 12, BTN fold, SB fold, BB call",
    flop: { cards: "Jd 7h 3c", acts: "BB check, CO bet 15, BB call" },
    turn: { card: "2s", acts: "BB check, CO bet 40" },
  },
};

const quitsTurns: Spot = {
  id: "players.quits-turns",
  stack: 300,
  hero: "BTN",
  cards: "Qs Js",
  villains: {
    HJ: {
      type: "reg",
      tendencies: ["gives-up-turns"],
      notes:
        "Bets every flop after raising. Usually gives up on the turn if somebody's still there.",
    },
  },
  line: {
    pre: "HJ raise 10, CO fold, BTN call, SB fold, BB fold",
    flop: { cards: "Ts 6d 2c", acts: "HJ bet 12, BTN call" },
    turn: { card: "4h", acts: "HJ check" },
  },
};
const quitsTurnsBets = vary(quitsTurns, {
  id: "players.quits-turns-but-bets",
  line: { turn: { card: "4h", acts: "HJ bet 32" } },
});

const wrongStreet: Spot = {
  id: "players.wrong-street",
  stack: 240,
  hero: "BTN",
  cards: "7c 6c",
  villains: {
    BB: {
      type: "station",
      notes: "Folds their big blind more than you'd think. Hasn't folded a pair after the flop.",
    },
  },
  line: {
    pre: "BTN raise 8, SB fold, BB call",
    flop: { cards: "Kd 9s 5h", acts: "BB check, BTN bet 10, BB call" },
    turn: { card: "2d", acts: "BB check" },
  },
};

const thinTry: Spot = {
  id: "players.cheap-to-try",
  hero: "BTN",
  cards: "Kc Tc",
  villains: {
    BB: {
      type: "rec",
      notes: "An hour in. Called one river tonight, with a pair of sevens on a king-high board.",
    },
  },
  line: {
    pre: "BTN raise 10, SB fold, BB call",
    flop: { cards: "Kh 7d 4s", acts: "BB check, BTN bet 12, BB call" },
    turn: { card: "9c", acts: "BB check, BTN bet 30, BB call" },
    river: { card: "3d", acts: "BB check" },
  },
};

export const HOW_FAR: Lesson = {
  id: "players.how-far",
  title: "How far do I go?",
  asks: "I think I know something. How much should I change?",
  summary: "Ask what it costs if you're wrong, and whether you'd ever find out.",
  teaches: ["exploit", "gto", "node"],
  steps: [
    {
      id: "nine-of-nine",
      title: "Nine flops out of nine",
      table: { spot: rangeBettor },
      blocks: [
        {
          kind: "text",
          text: "This reg raises up front and bets the flop. Every flop. Nine for nine tonight, and the one time you saw the cards it was ace-king on a board of small stuff.\n\nHere they go again: $10, you call with [Th 9h], the flop's [8h 6h 3c], and before you've finished checking it's $12.",
        },
        {
          kind: "question",
          question: {
            id: "what-hit",
            think: "read",
            concepts: ["range", "combo", "c-bet"],
            kind: "sort",
            prompt:
              "Think back to before the flop. What does somebody raise from first position, and what did 8-6-3 do for it?",
            buckets: [
              { id: "good", label: "Happy with this flop" },
              { id: "missed", label: "Missed it" },
            ],
            items: [
              {
                id: "overpairs",
                label: "A-A down to 9-9",
                hands: "AA, KK, QQ, JJ, TT, 99",
                in: "good",
              },
              { id: "sets", label: "8-8 and 6-6", hands: "88, 66", in: "good" },
              {
                id: "big-aces",
                label: "A-K, A-Q, A-J, K-Q",
                hands: "AK, AQ, AJ, KQ",
                in: "missed",
              },
              {
                id: "suited",
                label: "Suited broadways and small suited aces",
                hands: "ATs, KJs, KTs, QJs, JTs, A5s, A4s",
                in: "missed",
              },
            ],
            explain:
              "36 like it, 89 missed. Most people would bet the 36 and check a good part of the 89. This person bets all 125. So seven bets out of ten are ace-high or worse, and they've got no idea you know.",
          },
        },
      ],
    },
    {
      id: "two-questions",
      title: "Not “how sure am I?”",
      blocks: [
        {
          kind: "text",
          text: "Now you want to do something about it. The usual question is “am I sure enough?” It's a bad one, because the answer's always “sort of”.\n\nTwo better ones:\n\n**What does it cost if I'm wrong?** One bet? A pot? A stack?\n\n**Would I find out?** If they call and show you a set, you've found out. If they quietly start calling you lighter for a month, you haven't.",
        },
        {
          kind: "text",
          text: "Cheap, and you'd find out: go now. Tonight, on one hand's evidence if that's all you've got. Betting $60 instead of $40 at someone who seems to call? Nothing to wait for.\n\nExpensive, or you'd never know: go slowly. A stack-sized bluff at a person you once saw fold is the first kind of expensive. Changing how you play against a reg is the second.",
        },
        {
          kind: "question",
          question: {
            id: "now-or-wait",
            think: "predict",
            concepts: ["exploit", "read"],
            kind: "sort",
            prompt: "One hand's evidence for each of these. Start tonight, or wait for more?",
            buckets: [
              { id: "now", label: "Start now" },
              { id: "wait", label: "Wait for more" },
            ],
            items: [
              {
                id: "bigger",
                label: "Bet the river $20 bigger at a rec who called with third pair",
                in: "now",
                why: "Costs a bet at worst, and they show you the answer.",
              },
              { id: "steal", label: "Raise a tight player's blind a little wider", in: "now" },
              {
                id: "shove",
                label: "Shove $250 as a bluff at someone who folded top pair once",
                in: "wait",
                why: "One fold bought you a guess. $250 is a lot for a guess.",
              },
              {
                id: "call-reg",
                label: "Call a reg's river bets lighter all month because you saw one bluff",
                in: "wait",
                why: "You'd lose it a bit at a time and call it bad luck.",
              },
              {
                id: "iso",
                label: "Raise a limper bigger after they called $15 with nothing much",
                in: "now",
              },
              {
                id: "fold-less",
                label: "Stop folding one pair to a nit's raise because they showed a bluff once",
                in: "wait",
                why: "Expensive every time it's wrong, and it usually is.",
              },
            ],
            explain:
              "Same amount of evidence in every row. What's different is the bill, and whether it ever arrives with your name on it.",
          },
        },
      ],
    },
    {
      id: "right-street",
      title: "Is it about this street?",
      table: { spot: rangeBettor },
      blocks: [
        {
          kind: "text",
          text: "One more check. Say where the money comes from, and then see whether your read's about *that*.\n\nHere: you raise, and they fold ace-high right now, on this flop. That's where it comes from. And what have you watched nine times? This flop bet. Twice somebody raised it, and twice it went away. It fits.",
        },
        {
          kind: "math",
          title: "Raising to $42",
          lines: [
            { say: "You risk $42 to win what's out there", sum: "21 + 12", is: 33, unit: "$" },
            {
              say: "With no help from your cards it has to work",
              sum: "42 / (42 + 33)",
              is: 56,
              unit: "%",
            },
            { say: "Hands that missed, out of what they bet", sum: "89 / 125", is: 71, unit: "%" },
            {
              say: "Leave out the 8 with two hearts, which won't fold",
              sum: "81 / 125",
              is: 65,
              unit: "%",
            },
          ],
        },
        {
          kind: "question",
          question: {
            id: "raise-it",
            think: "choose",
            concepts: ["check-raise", "semi-bluff", "exploit", "combo-draw"],
            kind: "act",
            prompt:
              "And your cards do help: nine hearts, three more sevens, and tens and nines if you need them. $12 to you.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "wrong",
                why: "You'd have a call here against anyone alive.",
              },
              {
                id: "call",
                act: "call",
                verdict: "fine",
                why: "A solid play. It waits to hit, and lets seven missed hands out of ten see the turn for nothing.",
              },
              {
                id: "raise",
                act: "raise",
                to: 42,
                verdict: "best",
                why: "The ace-highs go now. When an overpair calls, you've still got a very big draw.",
              },
            ],
            explain:
              "They'll have aces some of the time and you'll be glad of the hearts. It cost $42 to try, you'll see the answer in ten seconds, and the read was about this exact bet.",
          },
        },
      ],
    },
    {
      id: "wrong-street",
      title: "The read that doesn't fit",
      table: { spot: wrongStreet },
      blocks: [
        {
          kind: "text",
          text: "And here's how a perfectly true read loses money.\n\nYou've noticed this person folds their big blind a lot. You raise [7c 6c], they call this time. You bet the flop and they call again. The turn's a deuce, they check, and a voice says: “They fold a lot. Fire.”",
        },
        {
          kind: "question",
          question: {
            id: "fire-again",
            think: "choose",
            concepts: ["node", "station", "bluff"],
            kind: "act",
            prompt: "$37 in the middle. You have seven-high and a {gutshot}.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "best",
                why: "They fold *blinds*. About turns you've got a different note: no pair has ever gone away.",
              },
              {
                id: "half",
                act: "bet",
                size: 0.5,
                verdict: "wrong",
                why: "Kings and nines call. You'd be spending a preflop read on a turn.",
              },
              {
                id: "big",
                act: "bet",
                size: 1,
                verdict: "wrong",
                why: "You were right about something else, for $35.",
              },
            ],
            explain:
              "When one of these goes wrong it's hardly ever because you saw it wrong. You saw something true about one street and spent it on another.",
          },
        },
      ],
    },
    {
      id: "drop-it",
      title: "When to drop it",
      blocks: [
        {
          kind: "text",
          text: "Decide what would prove you wrong before you act on it. “They never raise a turn without a big hand. If I ever see one with nothing, I'm done with that.” If you can't think of anything that would change your mind, it isn't a read. You just don't like them.\n\nThen it's simple. They do the opposite, in the very spot your read was about: **drop it.** They do something strange somewhere else: the read's fine, and you've got a new note. And sometimes you'll find the read never covered this spot at all. You haven't lost one. You never had one here.",
        },
        {
          kind: "question",
          question: {
            id: "keep-or-drop",
            think: "read",
            concepts: ["read", "node"],
            kind: "sort",
            prompt:
              "Your read is: “This one gives up on turns. Bets the flop, checks the turn, folds.” Then you see each of these.",
            buckets: [
              { id: "keep", label: "Keep it" },
              { id: "drop", label: "Drop it" },
              { id: "none", label: "It doesn't cover this" },
            ],
            items: [
              {
                id: "bluffs-turn",
                label: "They bet a turn with ten-high and show it",
                in: "drop",
                why: "The exact spot, the exact opposite.",
              },
              {
                id: "sets-turn",
                label: "They bet a turn and show a set",
                in: "keep",
                why: "Giving up is about the hands that missed. This one hadn't.",
              },
              { id: "limps", label: "They limp ace-king", in: "none" },
              { id: "checks-again", label: "They bet a flop, check a turn, fold", in: "keep" },
              {
                id: "river-bluff",
                label: "They check a turn, then bluff the river",
                in: "none",
                why: "Your read stops at the turn. Now you know something about rivers too.",
              },
            ],
            explain:
              "Most of what you see won't touch the read at all. It takes the same street and the same kind of hand.",
          },
        },
      ],
    },
    {
      id: "not-sure",
      title: "“I wasn't sure, so I folded”",
      table: { spot: notSure },
      blocks: [
        {
          kind: "text",
          text: "Nines on [Jd 7h 3c], then a deuce. A rec you don't know much about bets $15 and now $40. Lots of people fold here and say “I wasn't sure”.\n\nThat's a sentence about *you*. It says nothing about what they've got, so it can't be a reason to fold. It isn't a reason to call either.",
        },
        {
          kind: "question",
          question: {
            id: "real-reason",
            think: "read",
            concepts: ["population-read", "rec"],
            kind: "choice",
            prompt: "What do you actually know that's about this bet?",
            options: [
              {
                id: "loose",
                label: "They play a lot of hands, so they can have anything",
                verdict: "wrong",
                why: "True before the flop. It's the wrong street again.",
              },
              {
                id: "second",
                label: "Most recs don't bet twice without a jack or better",
                verdict: "best",
                why: "You haven't got a read on them, so you use the one you've got on the room.",
              },
              {
                id: "nines",
                label: "Nines are a good hand",
                verdict: "wrong",
                why: "They were, on the flop. They beat a bluff now and not much else.",
              },
              {
                id: "nothing",
                label: "Nothing, so go with your gut",
                verdict: "wrong",
                why: "Your gut's read the same number of their turn bets as you have.",
              },
            ],
            explain:
              "So you fold, and it's the same fold as before, but now you could tell someone why. You need about 30% and against the usual second bet you have more like 11%. On a different day, against a maniac, the honest reason would've made you call.",
          },
        },
        {
          kind: "callout",
          tone: "key",
          title: "When you don't know this person",
          text: "Reach for what people like them do in this spot. That's your default. It doesn't have to be perfect. It has to be the same each time, so you notice when you've left it, and why.",
        },
      ],
    },
    {
      id: "what-if",
      title: "Change what the read rests on",
      blocks: [
        {
          kind: "what-if",
          whatIf: {
            id: "range-bettor",
            title: "They bet every flop",
            start: {
              table: { spot: rangeBettor },
              question: {
                id: "start",
                think: "predict",
                concepts: ["exploit", "read"],
                kind: "choice",
                prompt:
                  "You raised to $42 on [8h 6h 3c] and they folded. What did the raise need that a plain call didn't?",
                options: [
                  {
                    id: "draw",
                    label: "A good draw",
                    verdict: "fine",
                    why: "It helped. The call needed that too, though.",
                  },
                  {
                    id: "folds",
                    label: "Them to have nothing, most of the time",
                    verdict: "best",
                    why: "That's the part that came from watching nine flops.",
                  },
                  {
                    id: "nerve",
                    label: "Nerve",
                    verdict: "wrong",
                    why: "Plenty of people with nerve are raising ace-king-four right now.",
                  },
                ],
                explain:
                  "Three things were propping it up: the habit, the board and your cards. Next we knock them out one at a time.",
              },
            },
            twists: [
              {
                id: "ace-king",
                changes: "board",
                from: "start",
                say: "Same person, same habit. The flop is [As Kd 4h].",
                table: { spot: rangeBettorAceKing },
                question: {
                  id: "ace-king",
                  think: "choose",
                  concepts: ["exploit", "range"],
                  kind: "act",
                  prompt: "They bet $12, like they always do.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "best",
                      why: "You've got ten-high. Their habit costs them nothing on this board.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "wrong",
                      why: "Hoping for what? Two hearts in a row?",
                    },
                    {
                      id: "raise",
                      act: "raise",
                      to: 42,
                      verdict: "wrong",
                      why: "This is the flop that *hit* an early raiser. More than half of those hands have an ace or a king in them now.",
                    },
                  ],
                  explain:
                    "Out of about 100 hands, 63 have at least a pair of kings. A bad habit on eight-high is a fine habit on ace-king.",
                },
                shift:
                  "The read's just as true. It's only worth something on boards that missed them.",
              },
              {
                id: "once",
                changes: "player",
                from: "start",
                say: "Back to [8h 6h 3c]. But you've only seen them do it once, and nobody showed.",
                table: { spot: rangeBettorOnce },
                question: {
                  id: "once",
                  think: "choose",
                  concepts: ["exploit", "read"],
                  kind: "act",
                  prompt: "$12 to you.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "wrong",
                      why: "With this hand? You're about even money with their whole range.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "best",
                      why: "It doesn't need a read. And you get to watch what they do on the turn, which is a second look for $12.",
                    },
                    {
                      id: "raise",
                      act: "raise",
                      to: 42,
                      verdict: "fine",
                      why: "Still a decent play with twelve outs and overcards. It's just the ordinary version, without the extra folds.",
                    },
                  ],
                  explain:
                    "One bet on one flop is what everybody does. Your hand's good enough to keep going without knowing anything about them.",
                },
                shift:
                  "The board and your cards say “continue” by themselves. What the nine flops added was the *raise*.",
              },
              {
                id: "ace-deuce",
                changes: "cards",
                from: "start",
                say: "Nine for nine again, and [8h 6h 3c]. You have [Ad 2d].",
                table: { spot: rangeBettorAceDeuce },
                question: {
                  id: "ace-deuce",
                  think: "choose",
                  concepts: ["exploit", "semi-bluff"],
                  kind: "act",
                  prompt: "They've probably got nothing. So have you.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "best",
                      why: "It only works if ace-king and ace-queen both fold. If they just call once to see, you're losing money and holding ace-high.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "wrong",
                      why: "Ace-high's in front of some of it. You'll have to guess on the turn and the river, first to act.",
                    },
                    {
                      id: "raise",
                      act: "raise",
                      to: 42,
                      verdict: "fine",
                      why: "If everything that missed folds except the heart draws, that's 57%, and you need 56%. It leans on the read for every cent of that.",
                    },
                  ],
                  explain:
                    "You need folds 56% of the time. Let ace-king and ace-queen call once and you're down to 38%. Ten-nine of hearts could afford that, since it wins about half the time anyway. This can't.",
                },
                shift:
                  "Their habit is the same. You're holding an ace now, so there are a few less ace-highs to fold and two hearts more often when they don't. Mostly, though, what went is your parachute.",
              },
            ],
            lesson:
              "The habit was worth a raise when three things lined up: enough evidence, a board that missed them, and a hand that could stand being called.",
          },
        },
      ],
    },
  ],
  takeaways: [
    "What does it cost if I'm wrong, and would I find out? Cheap and visible, start tonight.",
    "Check the read's about this street. Most expensive mistakes are true reads in the wrong place.",
    "Drop a read when they do the opposite in the very spot it was about.",
    "“I'm not sure” is about you. Fall back on what people like them do here.",
  ],
  drills: [
    {
      id: "would-you-find-out",
      tags: { level: 1 },
      questions: [
        {
          id: "would-you-find-out",
          think: "predict",
          concepts: ["exploit", "reg"],
          kind: "choice",
          prompt: "Which of these could be costing you money for a month before you noticed?",
          options: [
            {
              id: "bluff",
              label: "Bluffing a rec's river because you think they fold",
              verdict: "wrong",
              why: "They call, you see the cards. It cost one bet.",
            },
            {
              id: "blinds",
              label: "Raising a reg's blinds twice as often because they folded last week",
              verdict: "best",
              why: "They start fighting back, you think they're getting cards, and nobody sends you a letter.",
            },
            {
              id: "value",
              label: "Betting bigger for value at somebody who seems to call",
              verdict: "wrong",
              why: "If they start folding, you'll see them fold.",
            },
            {
              id: "limp",
              label: "Raising a rec's limps bigger",
              verdict: "wrong",
              why: "They call or they don't, right there.",
            },
          ],
          explain:
            "Being wrong and finding out is cheap. Being wrong quietly goes on for months. Check changes against regs now and again even when nothing seems to be the matter.",
        },
      ],
    },
    {
      id: "quits-turns",
      table: { spot: quitsTurns },
      tags: {
        level: 1,
        players: ["reg"],
        street: "turn",
        depth: "deep",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "does-it-fit",
          think: "read",
          concepts: ["node", "read"],
          kind: "choice",
          prompt:
            "They bet the flop, you called with two overcards, and they check the turn. Your note: “Checks turns, then folds.” Where would the money come from if you bet?",
          options: [
            {
              id: "folds",
              label: "From them folding right now, on the turn",
              verdict: "best",
              why: "And that's exactly what the note's about.",
            },
            {
              id: "river",
              label: "From them folding the river",
              verdict: "wrong",
              why: "Maybe. You haven't got a note about rivers.",
            },
            {
              id: "calls",
              label: "From worse hands calling",
              verdict: "wrong",
              why: "You have queen-high. There's nobody down there.",
            },
          ],
          explain:
            "Say where the money is and then check the note's about the same place. Ten seconds, and it'd save most people a stack a year.",
        },
        {
          id: "act",
          think: "choose",
          concepts: ["fold-equity", "exploit"],
          kind: "act",
          prompt: "$47 in the middle.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "wrong",
              why: "You called the flop for this. It's here.",
            },
            {
              id: "bet",
              act: "bet",
              size: 0.6,
              verdict: "best",
              why: "It needs to work about 39% of the time, and this one gives up a lot more turns than that.",
            },
            {
              id: "shove",
              act: "allin",
              verdict: "wrong",
              why: "They fold to $30. The other $248 only comes into it when you're wrong.",
            },
          ],
          explain:
            "A small bet, a clear read, on its own street, and you'll see straight away if it's stopped working.",
        },
      ],
    },
    {
      id: "quits-turns-bets",
      table: { spot: quitsTurnsBets },
      tags: {
        level: 2,
        players: ["reg"],
        street: "turn",
        depth: "deep",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "quits-turns-bets",
          think: "choose",
          concepts: ["node", "read"],
          kind: "act",
          prompt:
            "Same player, same flop, but this time they bet the turn: $32 into $47. You have [Qs Js] on [Ts 6d 2c 4h].",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "They check their nothing. So this isn't nothing, and you've got queen-high.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "“They give up on turns” is why you came along. They haven't.",
            },
            {
              id: "raise",
              act: "raise",
              size: 0.8,
              verdict: "wrong",
              why: "You'd be bluffing the one turn range they've got that's all good hands.",
            },
          ],
          explain:
            "The read's still alive. It just has a second half: if the bad hands check, the bets are the good ones.",
        },
      ],
    },
    {
      id: "cheap-to-try",
      table: { spot: thinTry },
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
          id: "cheap-to-try",
          think: "choose",
          concepts: ["exploit", "thin-value"],
          kind: "act",
          prompt:
            "Top pair, middling kicker. You've seen this person call one river in an hour, with sevens on a king-high board. They check. $105.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "wrong",
              why: "Waiting for a second example? They'll be home by then.",
            },
            {
              id: "half",
              act: "bet",
              size: 0.5,
              verdict: "best",
              why: "If you're wrong you lose a bit over $50 and you see why.",
            },
            {
              id: "shove",
              act: "allin",
              verdict: "wrong",
              why: "One hand told you *sevens call*. It didn't tell you sevens call for $148.",
            },
          ],
          explain:
            "One hand's enough here because being wrong is cheap and you'd know straight away. The size stays sensible for the same reason.",
        },
      ],
    },
    {
      id: "same-note",
      tags: { level: 2 },
      questions: [
        {
          id: "same-note",
          think: "predict",
          concepts: ["node", "exploit"],
          kind: "sort",
          prompt: "Your note says: “Calls every flop bet.” Which of these does it pay for?",
          buckets: [
            { id: "yes", label: "Pays for this" },
            { id: "no", label: "Doesn't" },
          ],
          items: [
            { id: "bigger-flop", label: "Betting bigger on the flop with top pair", in: "yes" },
            {
              id: "flop-bluff",
              label: "Bluffing the flop",
              in: "no",
              why: "It pays for *not* doing this.",
            },
            {
              id: "river-value",
              label: "Betting second pair on the river",
              in: "no",
              why: "They call flops. You don't know what they do at the end.",
            },
            { id: "no-slow", label: "Not slowplaying a set", in: "yes" },
            {
              id: "river-bluff",
              label: "Bluffing the river, since they must have junk by then",
              in: "no",
              why: "A nice idea, one step past the evidence. They might have junk. They might also not fold it.",
            },
          ],
          explain:
            "Two for the flop, three that wander off it. The last one could well be right, and you'd want one river from them first.",
        },
      ],
    },
    {
      id: "opposite",
      tags: { level: 2, players: ["nit"] },
      questions: [
        {
          id: "opposite",
          think: "read",
          concepts: ["nit", "read"],
          kind: "choice",
          prompt:
            "“She only raises turns with monsters.” Tonight somebody called her turn raise and she showed ace-king with no pair. What now?",
          options: [
            {
              id: "keep",
              label: "Keep it: it's one hand against a hundred folds",
              verdict: "wrong",
              why: "How many of those hundred raises did you see the cards of?",
            },
            {
              id: "drop",
              label: "Drop it: that's the exact spot, and the exact opposite",
              verdict: "best",
              why: "You don't have to believe she's a maniac. The word “only” is gone, and that's all.",
            },
            {
              id: "flip",
              label: "Flip it: she bluffs turns, so call everything",
              verdict: "wrong",
              why: "One hand says she *can*. You've gone from one unsupported idea to another.",
            },
          ],
          explain:
            "Dropping a read puts you back at the default, and a turn raise by default is still mostly good hands. So one pair often folds next time too, but now it's a decision, and a good price or a good blocker can change it.",
        },
      ],
    },
    {
      id: "fix-the-fold",
      tags: { level: 2 },
      questions: [
        {
          id: "fix-the-fold",
          think: "choose",
          concepts: ["population-read", "exploit"],
          kind: "say",
          prompt:
            "A friend says: “Turn raise, I had king-queen on king-high, I wasn't sure where I was, so I folded.” It was a calling station who raised. Give your friend a better reason for the same fold.",
          model:
            "It's a turn raise from somebody who never raises. King-jack calls there, king-ten calls there. So what's raising is two pair or a set, and king-queen loses to that. You're drawing to almost nothing, so the price doesn't matter much. Good fold. Next time say that.",
          points: [
            "It's about what they have, not how you felt",
            "It uses something about this kind of player on this street",
            "It says which hands would have done something else",
          ],
          explain:
            "Right answer, wrong reason, and it matters. The same “I wasn't sure” folds king-queen to a maniac on Friday.",
        },
      ],
    },
    {
      id: "broken-how",
      tags: { level: 3 },
      questions: [
        {
          id: "broken-how",
          think: "read",
          concepts: ["read", "leak"],
          kind: "choice",
          prompt:
            "You folded top pair to a big river bet from a new player: “recs don't bluff rivers”. They showed you nine-high. What went wrong?",
          options: [
            {
              id: "thinking",
              label: "Your thinking: never fold top pair to a stranger",
              verdict: "wrong",
              why: "One result, and you're rebuilding the house.",
            },
            {
              id: "nothing",
              label: "Nothing much: sound guess about the room, unusual person",
              verdict: "best",
              why: "Now there's a note on this one, on this street. That's what the hand bought you.",
            },
            {
              id: "them",
              label: "Them: that was a terrible bluff",
              verdict: "wrong",
              why: "It worked.",
            },
            {
              id: "sure",
              label: "You should've been surer before folding",
              verdict: "wrong",
              why: "You can't be surer about someone you've never seen. You used the best thing you had.",
            },
          ],
          explain:
            "Two kinds of mistakes. In one, a step in your thinking is broken, and you fix it by thinking. In the other the thinking's fine and the person was different, and you only fix that by watching. Don't tear up good thinking because somebody turned over nine-high.",
        },
      ],
    },
  ],
};

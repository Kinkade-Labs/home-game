import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";

/**
 * A station who limps under the gun and calls $30 has about 135 combos of one pair of jacks or nines
 * on Js 9c 2c (AJ, KJ, QJ, JT, J8, J7s, J6s; A9, K9, Q9, T9, 98, 97s-95s), and 22 has three jacks and
 * three nines still live. Played by our own bots, she calls a $30 lead about 60% of the time and
 * the rec about half; checked to, the reg bets this flop into three people a bit over a third of the
 * time.
 */
export const deucesFishBetween: Spot = {
  id: "multiway.22-money-in-between",
  stack: 300,
  hero: "BB",
  cards: "2s 2h",
  villains: {
    UTG: { type: "station" },
    HJ: { type: "rec" },
    CO: { type: "reg", notes: "Careful in big pots. With people in, he bets when he has it." },
  },
  line: {
    pre: "UTG call, HJ call, CO raise 15, BTN fold, SB fold, BB call, UTG call, HJ call",
    flop: { cards: "Js 9c 2c", acts: "" },
  },
};

export const deucesFishBehind: Spot = {
  id: "multiway.22-money-behind",
  stack: 300,
  hero: "BB",
  cards: "2s 2h",
  villains: {
    UTG: { type: "reg", notes: "Careful in big pots. With people in, he bets when he has it." },
    HJ: { type: "rec" },
    CO: {
      type: "whale",
      tendencies: ["stabs-when-checked-to"],
      notes: "Has a go at most pots that get checked to him.",
    },
  },
  line: {
    pre: "UTG raise 15, HJ call, CO call, BB call",
    flop: { cards: "Js 9c 2c", acts: "" },
  },
};

const whaleRaised = vary(deucesFishBetween, {
  id: "multiway.22-whale-raised",
  villains: {
    UTG: { type: "nit" },
    HJ: { type: "nit" },
    CO: {
      type: "whale",
      tendencies: ["stabs-when-checked-to"],
      notes: "Has a go at most pots that get checked to him.",
    },
  },
});
const nutDrawBetween = vary(deucesFishBetween, {
  id: "multiway.a5-money-in-between",
  cards: "Ac 5c",
});
const justTheReg = vary(deucesFishBetween, {
  id: "multiway.22-just-the-reg",
  villains: { UTG: undefined, HJ: undefined },
  line: { pre: "CO raise 15, BTN fold, SB fold, BB call" },
});
const deucesHand = vary(deucesFishBetween, {
  id: "multiway.22-led-and-called",
  line: {
    flop: { cards: "Js 9c 2c", acts: "BB bet 30, UTG call, HJ call, CO fold" },
    turn: { card: "7d", acts: "BB bet 90, UTG call, HJ fold" },
    river: { card: "Qh", acts: "" },
  },
});

/** The set arrives on the turn. The station has about 110 combos of one pair of jacks or eights left. */
const ninesOnTheTurn: Spot = {
  id: "multiway.99-set-on-the-turn",
  stack: 300,
  hero: "BB",
  cards: "9s 9h",
  villains: {
    HJ: { type: "station" },
    CO: {
      type: "reg",
      notes: "Bets most flops small. Bets again when he has something, and checks when he hasn't.",
    },
  },
  line: {
    pre: "HJ call, CO raise 12, BB call, HJ call",
    flop: { cards: "Jd 8c 3s", acts: "BB check, HJ check, CO bet 12, BB call, HJ call" },
    turn: { card: "9d", acts: "" },
  },
};

const foursNitRaised: Spot = {
  id: "multiway.44-whale-last",
  stack: 300,
  hero: "BB",
  cards: "4s 4h",
  villains: {
    UTG: { type: "nit" },
    BTN: {
      type: "whale",
      tendencies: ["stabs-when-checked-to"],
      notes: "Bets three flops in four when nobody else does.",
    },
  },
  line: {
    pre: "UTG raise 10, BTN call, SB fold, BB call",
    flop: { cards: "Td 7c 4d", acts: "" },
  },
};

const twoPairWhaleNext: Spot = {
  id: "multiway.t9-whale-next",
  stack: 300,
  hero: "SB",
  cards: "Tc 9c",
  villains: {
    CO: { type: "whale" },
    BTN: { type: "reg", notes: "Raises limps, then gets careful when people call." },
  },
  line: {
    pre: "CO call, BTN raise 12, SB call, BB fold, CO call",
    flop: { cards: "Ts 9d 5h", acts: "" },
  },
};

const twoStacks: Spot = {
  id: "multiway.aj-two-stacks",
  stack: 300,
  hero: "BB",
  cards: "As Jd",
  villains: {
    HJ: { type: "whale", stack: 75, notes: "On his last $75 and not worried about it." },
    BTN: { type: "reg" },
  },
  line: {
    pre: "HJ call, BTN raise 12, BB call, HJ call",
    flop: { cards: "Jh 8c 3d", acts: "" },
  },
};

const aceQueenChoosing: Spot = {
  id: "multiway.kq-whale-limps",
  stack: 300,
  hero: "CO",
  cards: "Kd Qd",
  villains: {
    UTG: { type: "whale", notes: "Limps two hands in three and calls whatever it's raised to." },
    BTN: { type: "reg" },
    BB: { type: "nit" },
  },
  line: { pre: "UTG call" },
};

export const WHERE_THEY_SIT: Lesson = {
  id: "multiway.where-they-sit",
  title: "Where the money's sitting",
  asks: "I've got a set, a good player raised, two loose ones called. Lead or wait?",
  summary: "Find who's going to pay you, then see whether they act before or after the raiser.",
  teaches: ["donk-bet"],
  steps: [
    {
      id: "who-pays-you",
      title: "Three people, two customers",
      table: { spot: deucesFishBetween },
      blocks: [
        {
          kind: "text",
          text: "A {station} limps, a {rec} limps, and a good {reg} makes it $15. You call in the big blind with [2s 2h] and both limpers come along. $61.\n\nThe flop is [Js 9c 2c]. You've hit the smallest, prettiest set there is, and you act first. Before you do anything with it, look round the table.",
        },
        {
          kind: "question",
          question: {
            id: "who-pays",
            think: "read",
            concepts: ["value-target", "station"],
            kind: "choice",
            prompt: "Where's most of the money you're going to win in this hand coming from?",
            options: [
              {
                id: "the-reg",
                label: "The reg, since he raised",
                verdict: "wrong",
                why: "He has the strongest hands. He'll also put in the least money when he's behind, because he can tell.",
              },
              {
                id: "the-two",
                label: "The two limpers",
                verdict: "best",
                why: "Any jack, any nine, clubs, queen-ten, tens in the pocket. They've got wide hands and they don't like folding them.",
              },
              {
                id: "whoever",
                label: "Whoever happens to have a jack",
                verdict: "wrong",
                why: "The jack isn't what pays you. It's what the person holding it does when you bet a third time.",
              },
            ],
            explain:
              "The limpers. Between jacks and nines alone the station has around 135 combos of one pair, and she likes one pair. The reg gets there with fewer hands and gives up sooner. So plan the hand around *them*, and treat him as furniture.",
          },
        },
      ],
    },
    {
      id: "lead-or-check",
      title: "Follow the bet round",
      table: { spot: deucesFishBetween },
      blocks: [
        {
          kind: "text",
          text: "Now the order. After you comes the station, then the rec, then the reg. Everyone's been trained since birth to check to the raiser. Walk both of your options round the table.",
        },
        {
          kind: "compare",
          head: ["", "You check", "You bet $30"],
          rows: [
            ["Station", "Checks", "Calls with any piece"],
            ["Rec", "Checks", "Calls with about half of his"],
            ["Reg", "Bets if he has it. Mostly checks", "Has to get past all that"],
            [
              "Then you",
              "Raise him, with the other two watching",
              "See a turn with their money in",
            ],
          ],
        },
        {
          kind: "text",
          text: "Checking fails in both directions. If he checks, and with three people in he usually does, you've won nothing. If he *does* bet, say $40, your raise to $125 lands on the two limpers cold, before they've put in a penny. The people you wanted go home, and you're alone with the one who can fold.\n\nBet into them, and they've called before he gets a vote.",
        },
        {
          kind: "question",
          question: {
            id: "lead-the-set",
            think: "choose",
            concepts: ["donk-bet", "value-bet"],
            kind: "act",
            prompt: "First to act, $61 in the middle, $285 behind.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "fine",
                why: "The usual answer, and it isn't a disaster. It hands the hand over to the one person who'll play it well.",
              },
              {
                id: "sixty",
                act: "bet",
                size: 0.5,
                verdict: "best",
                why: "$30. The station calls with any pair, the rec with about half of what he's got, and the pot's grown before the reg can do anything about it.",
              },
              {
                id: "big",
                act: "bet",
                size: 1.25,
                verdict: "wrong",
                why: "$75 makes their nines think. You were doing this *because* they don't.",
              },
            ],
            explain:
              "Lead. Say she calls six times in ten and he calls half the time: at least one of them comes along 80% of the time. What if the reg folds ace-jack? Fine. You weren't here for him.",
          },
        },
      ],
    },
    {
      id: "money-behind",
      title: "Now they're behind him",
      table: { spot: deucesFishBehind },
      blocks: [
        {
          kind: "text",
          text: "Same cards, same flop, same $61. This time the reg raised from under the gun, and the loose ones called *behind* him: a rec, and a {whale} who has a go at most things.\n\nSo two things are different, the seats and who's in the last one. Walk it round again. You check, the reg acts. Then the rec. Then the whale.",
        },
        {
          kind: "question",
          question: {
            id: "check-the-set",
            think: "choose",
            concepts: ["check-raise", "stab"],
            kind: "act",
            prompt: "First to act again with your deuces.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "best",
                why: "Three chances for a bet and the best one's last. When one comes, you raise it.",
              },
              {
                id: "sixty",
                act: "bet",
                size: 0.5,
                verdict: "fine",
                why: "It's a set, it can't be bad. But the reg's next, and if he raises, the two you want have to call *him*.",
              },
              {
                id: "big",
                act: "bet",
                size: 1.25,
                verdict: "wrong",
                why: "You've frightened everybody, starting with the man who was about to bet for you.",
              },
            ],
            explain:
              "The loose players act *after* the reg here, so his check doesn't end anything. If he passes, they get their turn.\n\nWho bets decides who pays. If the rec bets and the whale calls, your raise hits two people who've already put money in. If it's the whale, he's last and you're next, so the other two see a bet and a raise before they've paid a cent. They'll mostly go. That's all right, he's the one you wanted.\n\nIt does need somebody back there who *bets*. Put a station in the last seat and you'd lead this one too.",
          },
        },
        {
          kind: "callout",
          tone: "key",
          title: "Between or behind",
          text: "Weak players **between** you and the raiser: bet into them. Weak players **behind** the raiser: check, if one of them likes to bet. If they only call, bet it yourself. With a hand you want called, that's nearly the whole decision.",
        },
      ],
    },
    {
      id: "pick-the-pot",
      title: "It starts before the flop",
      table: { spot: aceQueenChoosing },
      blocks: [
        {
          kind: "text",
          text: "Everything in this game's a bit easier when the person making mistakes acts before you and the person who isn't stays out of it.\n\nSo here's [Kd Qd] in the cutoff. The whale's limped, as he does. A reg's on the button behind you. You could call $2 and see a nice cheap flop, with the reg last and the whale in the middle. Or you could do something about it.",
        },
        {
          kind: "question",
          question: {
            id: "isolate-the-whale",
            think: "choose",
            concepts: ["isolation", "whale"],
            kind: "act",
            prompt: "$5 in the middle. $2 to call.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "wrong",
                why: "King-queen suited, with the best customer in the building already in.",
              },
              {
                id: "call",
                act: "call",
                verdict: "wrong",
                why: "The button joins, the blinds join, and now you've got the whale *and* a crowd *and* the wrong seat.",
              },
              {
                id: "fifteen",
                act: "raise",
                to: 15,
                verdict: "best",
                why: "The whale calls. A decent reg doesn't want much to do with it. That's the pot you were hoping for.",
              },
              {
                id: "forty",
                act: "raise",
                to: 45,
                verdict: "wrong",
                why: "Even whales have a number before the flop. You want him calling with king-six.",
              },
            ],
            explain:
              "You aren't raising because king-queen's the best hand. You're raising to choose who you play it with, and to be last when you do. You don't have to beat the whole table. You need to be in the pot with the right person.",
          },
        },
        {
          kind: "callout",
          tone: "trap",
          title: "Playing the good player because he's there",
          text: "It's very easy to spend an evening trying to outplay the one person at the table who's any good. Give him his small pots. The money's in the other seat.",
        },
      ],
    },
    {
      id: "what-if",
      title: "Change one thing",
      blocks: [
        {
          kind: "what-if",
          whatIf: {
            id: "deuces-what-if",
            title: "Bottom set, first to act",
            start: {
              table: { spot: deucesFishBetween },
              question: {
                id: "start",
                think: "choose",
                concepts: ["donk-bet"],
                kind: "act",
                prompt: "Station and rec next, the reg last. $61.",
                options: [
                  {
                    id: "check",
                    act: "check",
                    verdict: "fine",
                    why: "You're relying on the careful one to bet.",
                  },
                  {
                    id: "sixty",
                    act: "bet",
                    size: 0.5,
                    verdict: "best",
                    why: "Get the loose money in first.",
                  },
                ],
                explain: "Bet into the people who'll pay, before the raiser gets in the way.",
              },
            },
            twists: [
              {
                id: "whale-raised",
                changes: "player",
                from: "start",
                say: "Same limps, same raise. But the two limpers are {nit|nits}, and the raiser is a whale who has a go at most pots.",
                table: { spot: whaleRaised },
                question: {
                  id: "whale-raised",
                  think: "choose",
                  concepts: ["whale", "check-raise"],
                  kind: "act",
                  prompt: "First to act with deuces.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "best",
                      why: "The money's in the last seat now, and he likes to start things.",
                    },
                    {
                      id: "sixty",
                      act: "bet",
                      size: 0.5,
                      verdict: "fine",
                      why: "He'll call it, being who he is. You lose the nothing-hands he'd have bet.",
                    },
                    {
                      id: "big",
                      act: "bet",
                      size: 1.25,
                      verdict: "wrong",
                      why: "He might call even that. He'd have bet and *then* called your raise, too.",
                    },
                  ],
                  explain:
                    "Everybody checks to the raiser, and tonight the raiser's the one you want. Let the table do what it always does.",
                },
                shift:
                  "The seats didn't move and neither did your cards. The money did: from the two chairs next to you to the one at the end.",
              },
              {
                id: "nut-draw",
                changes: "cards",
                from: "start",
                say: "Station, rec and reg again. You've got [Ac 5c]: the best club draw.",
                table: { spot: nutDrawBetween },
                question: {
                  id: "nut-draw",
                  think: "choose",
                  concepts: ["flush-draw", "free-card"],
                  kind: "act",
                  prompt: "First to act, $61.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "best",
                      why: "If they all check, it's a free card. If the reg bets, you're next. Call, and the limpers can come along at a price you like.",
                    },
                    {
                      id: "sixty",
                      act: "bet",
                      size: 0.5,
                      verdict: "fine",
                      why: "You don't mind callers. You do mind the reg raising before you've made anything.",
                    },
                    {
                      id: "big",
                      act: "bet",
                      size: 1.25,
                      verdict: "wrong",
                      why: "Paying a lot from the front to be called by jacks.",
                    },
                  ],
                  explain:
                    "The set bets because every free card is a street of money missed. A draw is *glad* of a free card. So the seating that made you lead with one makes you wait with the other.",
                },
                shift: "The customers are still next to you. You've got nothing to sell them yet.",
              },
              {
                id: "no-fish",
                changes: "players",
                from: "start",
                say: "Deuces again. Both limpers threw their hands away before the flop. It's you and the reg.",
                table: { spot: justTheReg },
                question: {
                  id: "no-fish",
                  think: "choose",
                  concepts: ["check-raise", "heads-up"],
                  kind: "act",
                  prompt: "$31 in the middle, first to act.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "best",
                      why: "Heads-up he bets this flop plenty, with good hands and bad ones. Take his bet, then raise it.",
                    },
                    {
                      id: "half",
                      act: "bet",
                      size: 0.5,
                      verdict: "wrong",
                      why: "He folds the hands he'd have bluffed with. There's nobody else here to catch.",
                    },
                  ],
                  explain:
                    "With no loose players in the pot, there's no reason to bet out of turn. Back to the normal way: check to the raiser.",
                },
                shift:
                  "You had a reason to do something unusual, and it was sitting between you and him. It's gone, so you stop.",
              },
            ],
            lesson:
              "Two questions before you touch your chips: who's going to pay me, and do they act before or after the raiser?",
          },
        },
      ],
    },
  ],
  takeaways: [
    "Work out who pays you before you work out how to play the hand.",
    "Loose players between you and the raiser: bet. Behind the raiser: check, if one of them bets.",
    "A check-raise chases off anyone who hasn't put money in yet.",
    "Raise to choose your opponent, and let the good player have the small ones.",
  ],
  drills: [
    {
      id: "whale-has-the-button",
      table: { spot: foursNitRaised },
      tags: {
        level: 1,
        players: ["nit", "whale"],
        street: "flop",
        depth: "deep",
        position: "out",
        pot: "single",
        multiway: true,
      },
      questions: [
        {
          id: "whos-the-target",
          think: "read",
          concepts: ["whale", "value-target"],
          kind: "choice",
          prompt:
            "You've flopped a set of fours. The nit raised, the whale called on the button. Who's the plan for?",
          options: [
            {
              id: "whale",
              label: "The whale, who acts last",
              verdict: "best",
              why: "He'll put money in with any pair and any draw, and quite often with neither.",
            },
            {
              id: "nit",
              label: "The nit, who raised",
              verdict: "wrong",
              why: "If he has aces you'll do well anyway. You can't plan a hand around the one time in ten he does.",
            },
          ],
          explain: "He's behind the raiser. Hold that thought.",
        },
        {
          id: "fours-act",
          think: "choose",
          concepts: ["check-raise", "stab"],
          kind: "act",
          prompt: "$31 in the middle. You're first.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "best",
              why: "If the nit bets, wonderful. If he doesn't, the whale does. Either way you raise.",
            },
            {
              id: "half",
              act: "bet",
              size: 0.5,
              verdict: "fine",
              why: "Gets something started. You lose the times he'd have bet eight-high into you.",
            },
            {
              id: "pot",
              act: "bet",
              size: 1.5,
              verdict: "wrong",
              why: "The nit folds and the whale wonders what happened to his fun.",
            },
          ],
          explain: "The person who bets most has the last word on this flop. Give it to him.",
        },
      ],
    },
    {
      id: "whale-is-next",
      table: { spot: twoPairWhaleNext },
      tags: {
        level: 1,
        players: ["whale", "reg"],
        street: "flop",
        depth: "deep",
        position: "out",
        pot: "single",
        multiway: true,
      },
      questions: [
        {
          id: "whale-is-next",
          think: "choose",
          concepts: ["donk-bet", "value-bet"],
          kind: "act",
          prompt:
            "Top two in the small blind. The whale's next, then the reg who raised. $38 in there.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "fine",
              why: "The whale checks to the raiser, and this reg checks back a lot when he's been called twice.",
            },
            {
              id: "half",
              act: "bet",
              size: 0.6,
              verdict: "best",
              why: "$25. The whale calls with a ten, a nine, a five, queen-jack, eight-seven or a hunch.",
            },
            {
              id: "pot",
              act: "bet",
              size: 2,
              verdict: "wrong",
              why: "$75 from nowhere. Tens call. You wanted fives and hunches.",
            },
          ],
          explain:
            "He's between you and the raiser, and he's the reason you're in this pot. Bet at him.",
        },
      ],
    },
    {
      id: "set-on-the-turn",
      table: { spot: ninesOnTheTurn },
      tags: {
        level: 2,
        players: ["station", "reg"],
        street: "turn",
        depth: "deep",
        position: "out",
        pot: "single",
        multiway: true,
      },
      questions: [
        {
          id: "if-you-check",
          think: "predict",
          concepts: ["stab", "reg"],
          kind: "choice",
          prompt:
            "You called $12 with nines, the station called behind you, and the turn's the [9d]. Say you check to the raiser, like you did on the flop. What happens most?",
          options: [
            {
              id: "bets",
              label: "He bets again. He bet the flop, didn't he?",
              verdict: "wrong",
              why: "For $12, against two people who hadn't said anything. Now they've both called, and he only bets twice when he has something.",
            },
            {
              id: "she-bets",
              label: "The station bets her jack",
              verdict: "wrong",
              why: "She's got the jack. Betting it isn't one of her habits.",
            },
            {
              id: "round",
              label: "It goes check, check, and you've missed a street",
              verdict: "best",
              why: "She doesn't start things, and he's had two callers.",
            },
          ],
          explain:
            "Checking to the raiser is a habit, and it was a good one with a pair of nines. With a set you need money to go in, so ask who's putting it there.",
        },
        {
          id: "nines-turn",
          think: "choose",
          concepts: ["donk-bet", "value-bet"],
          kind: "act",
          prompt: "First to act, $73 in the middle. The station's next, then the reg.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "fine",
              why: "It works when the reg has an overpair. The rest of the time everybody gets a free look, and queen-ten and diamonds are glad of it.",
            },
            {
              id: "most",
              act: "bet",
              size: 0.6,
              verdict: "best",
              why: "$45. She calls with a jack, an eight or a draw, and he has to get past both of you to do anything.",
            },
            {
              id: "huge",
              act: "bet",
              size: 2,
              verdict: "wrong",
              why: "$145 into $73. Even she can see that's a different sort of bet.",
            },
          ],
          explain:
            "The seats are the same as on the flop. What changed is that you've now got something to sell, and she's sitting right next to you. If she raises, think of queen-ten. She doesn't raise jacks.",
        },
      ],
    },
    {
      id: "what-the-raise-does",
      table: { spot: deucesFishBetween },
      tags: {
        level: 2,
        players: ["station", "rec", "reg"],
        street: "flop",
        depth: "deep",
        position: "out",
        pot: "single",
        multiway: true,
      },
      questions: [
        {
          id: "what-the-raise-does",
          think: "predict",
          concepts: ["check-raise"],
          kind: "pick",
          prompt:
            "Say you check, the limpers check, and the reg bets $40. You raise to $125. Which of the limpers' hands do you lose that a $30 bet would have kept?",
          options: [
            {
              id: "weak-jack",
              label: "[Jd 7d]",
              right: true,
              why: "Top pair, and it might even call. More often it folds and tells you about it.",
            },
            {
              id: "nothing",
              label: "[Ad 6s]",
              right: false,
              why: "It was folding to $30 as well.",
            },
            { id: "tens", label: "[Th Ts]", right: true, why: "One call was there to be had." },
            {
              id: "nines",
              label: "[Kd 9d]",
              right: true,
              why: "Calls $30 in its sleep. Not $125 cold.",
            },
            {
              id: "gutshot",
              label: "[Qd Th]",
              right: false,
              why: "That's the open-ended straight draw, and these two chase those for silly money.",
            },
          ],
          explain:
            "A raise makes people who haven't put anything in decide about the whole amount at once. If they'd already called $30, a lot of them would've found a reason to stay.",
        },
      ],
    },
    {
      id: "two-depths",
      table: { spot: twoStacks },
      tags: {
        level: 3,
        players: ["whale", "reg"],
        street: "flop",
        position: "out",
        pot: "single",
        multiway: true,
      },
      questions: [
        {
          id: "how-deep-with-him",
          think: "read",
          concepts: ["effective-stack"],
          kind: "number",
          prompt:
            "The whale started with $75 and has put in $12. The reg has $288, same as you. How much can you still win from the whale?",
          answer: 63,
          within: 0,
          unit: "$",
          explain:
            "$75 less $12 is $63. In a crowd there isn't one stack size, there's one per person. You're $63 deep with him and $288 deep with the reg, in the same pot.",
        },
        {
          id: "aj-lead",
          think: "choose",
          concepts: ["donk-bet", "value-bet"],
          kind: "act",
          prompt: "Top pair, top kicker, first to act. The whale's next. $37 in the middle.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "fine",
              why: "Fine if one of them bets. The whale's been known to. It's just that he's sitting right there with $63.",
            },
            {
              id: "most",
              act: "bet",
              size: 0.65,
              verdict: "best",
              why: "$25. He calls with any pair, the rest goes in on the turn, and top pair is plenty for a $63 stack.",
            },
            {
              id: "shove",
              act: "allin",
              verdict: "wrong",
              why: "It's an all-in for $288 as far as the reg's concerned. He'll only call when you wish he hadn't.",
            },
          ],
          explain:
            "Bet for the short one, and be ready to be careful with the deep one. Against the whale you'd happily put in everything he's got. If the *reg* raises, it's a different game with a different stack.",
        },
      ],
    },
    {
      id: "which-chair",
      tags: { level: 1, multiway: true },
      questions: [
        {
          id: "which-chair",
          think: "goal",
          concepts: ["position", "whale"],
          kind: "choice",
          prompt:
            "Two seats open up: one just to the whale's left, one just to his right. A reg's on the far side. Which do you take?",
          options: [
            {
              id: "right",
              label: "His right, so he can't surprise me",
              verdict: "wrong",
              why: "He'll surprise you all night. You'll have acted before each one.",
            },
            {
              id: "left",
              label: "His left, so he acts before me",
              verdict: "best",
              why: "You see what he does, then you decide. You also get first go at raising his limps.",
            },
            {
              id: "either",
              label: "Either. The cards are the same",
              verdict: "wrong",
              why: "They are. You'll be playing them last in one chair and first in the other.",
            },
          ],
          explain:
            "Money tends to move clockwise, towards whoever acts later. Sit where it's heading. (Wait for a polite moment. Leaping across the table is a tell.)",
        },
      ],
    },
    {
      id: "which-pot",
      tags: { level: 2, multiway: true },
      questions: [
        {
          id: "which-pot",
          think: "goal",
          concepts: ["whale", "reg", "position"],
          kind: "sort",
          prompt: "You have ace-jack offsuit. Which of these do you want to be in?",
          buckets: [
            { id: "want", label: "Yes please" },
            { id: "pass", label: "Not for me" },
          ],
          items: [
            {
              id: "maniac-raises",
              label: "The maniac raises on your right, everyone else is out",
              in: "want",
              why: "He raises with a third of his hands. Re-raise and play him alone.",
            },
            {
              id: "nit-raises",
              label: "The nit raises and the whale calls",
              in: "pass",
              why: "It hurts, with the whale in. The nit's still got ace-king.",
            },
            {
              id: "station-limps",
              label: "Two stations limp and you're in the cutoff",
              in: "want",
              why: "Raise. One pair, best kicker, two people who pay.",
            },
            {
              id: "whale-limps",
              label: "The whale limps, you're next to act on the button",
              in: "want",
            },
            {
              id: "reg-utg",
              label: "A reg raises under the gun and it folds to you",
              in: "pass",
              why: "The best player, a strong range, and you're often second-best when you hit.",
            },
          ],
          explain:
            "It's the same hand five times. What makes it good or bad is who's in there and whether the strong one is ahead of you.",
        },
      ],
    },
    {
      id: "deuces-to-the-river",
      tags: {
        level: 3,
        players: ["station", "rec", "reg"],
        street: "flop",
        depth: "deep",
        position: "out",
        pot: "single",
        multiway: true,
      },
      questions: [],
      whatIf: {
        id: "deuces-hand",
        title: "You led. They came",
        start: {
          table: { spot: deucesHand, at: { street: "flop", acts: 0 } },
          question: {
            id: "plan",
            think: "predict",
            concepts: ["donk-bet"],
            kind: "choice",
            prompt:
              "You're about to bet $30 with your set of deuces. What are you hoping the *reg* does?",
            options: [
              {
                id: "raise",
                label: "Raise, so I can put it all in",
                verdict: "wrong",
                why: "Great if he has ace-jack. Mostly a raise through three people is jacks or nines, and it chases your customers out as well.",
              },
              {
                id: "call",
                label: "Call, the more the merrier",
                verdict: "fine",
                why: "His money's as good as theirs. He's just the one who'll outplay you on a bad turn.",
              },
              {
                id: "fold",
                label: "Fold, after the other two have called",
                verdict: "best",
                why: "Then it's you, two loose hands and a big pot. That's the dream.",
              },
            ],
            explain:
              "You're happy with most things here. The best version is the two loose ones paying and the good one leaving.",
          },
        },
        twists: [
          {
            id: "turn",
            changes: "action",
            next: true,
            from: "last",
            say: "Exactly that. Both limpers call, the reg folds. The turn's the [7d]. $151.",
            table: { spot: deucesHand, at: { street: "turn", acts: 0 } },
            question: {
              id: "turn",
              think: "choose",
              concepts: ["value-bet", "multiway"],
              kind: "act",
              prompt: "You're first again. $255 behind.",
              options: [
                {
                  id: "check",
                  act: "check",
                  verdict: "wrong",
                  why: "You started this because they don't bet. They still don't.",
                },
                {
                  id: "most",
                  act: "bet",
                  size: 0.6,
                  verdict: "best",
                  why: "$90. Clubs, jacks, nines and tens all pay it, and it leaves an easy bet for the river.",
                },
                {
                  id: "small",
                  act: "bet",
                  size: 0.2,
                  verdict: "fine",
                  why: "They call $30 again. Then you've got $225 behind, a $241 pot and one street to do it in. It can be done. It didn't need to be that hard.",
                },
              ],
              explain:
                "The seven made a straight for ten-eight and did nothing for the hundred-odd other hands they can have. The draws are still drawing, so charge them properly this time. If somebody raises, think of ten-eight first.",
            },
            shift:
              "With the reg gone there's nobody to play around. It's two people who like calling.",
          },
          {
            id: "river",
            changes: "action",
            next: true,
            from: "last",
            say: "The station calls $90, the rec folds. The river's the [Qh], and the board reads [Js 9c 2c 7d Qh]. $331.",
            table: { spot: deucesHand },
            question: {
              id: "river",
              think: "choose",
              concepts: ["value-bet", "station"],
              kind: "act",
              prompt:
                "$165 behind, one station. Ten-eight and king-ten have straights now. Clubs missed.",
              options: [
                {
                  id: "check",
                  act: "check",
                  verdict: "wrong",
                  why: "Two straights beat you. Her jacks, queens, nines and two pairs don't, and she'd check nearly all of those back.",
                },
                {
                  id: "small",
                  act: "bet",
                  size: 0.25,
                  verdict: "fine",
                  why: "She pays it with everything. She'd have paid the other $80 with most of it.",
                },
                {
                  id: "shove",
                  act: "allin",
                  verdict: "best",
                  why: "Half the pot. Jacks, queens, nines and two pairs look at $165, look at the pile in the middle, and call.",
                },
              ],
              explain:
                "Ten-eight and king-ten beat you, and she has about three times as many hands that don't. With half a pot left there's nothing to save it for.",
            },
            shift:
              "The set went from almost certainly best to usually best. With $500 more behind that would matter, and you'd bet half of it and fold to a raise. With $165 it doesn't.",
          },
        ],
        lesson:
          "You picked the customers on the flop. After that it's just asking them for money at a sensible rate.",
      },
    },
    {
      id: "the-reg-wants-to-play",
      tags: { level: 1, multiway: true },
      questions: [
        {
          id: "the-reg-wants-to-play",
          think: "goal",
          concepts: ["reg", "leak"],
          kind: "choice",
          prompt:
            "The best player at the table has raised your blind three times running. You've got [Qs 8s] in the big blind, he's raised again, and the whale has folded. What are you thinking?",
          options: [
            {
              id: "stand-up",
              label: "Re-raise. He needs to know he can't do that",
              verdict: "wrong",
              why: "He'll know. He'll also have position and a better hand, and you'll have made it expensive.",
            },
            {
              id: "let-it-go",
              label: "Fold. My money's coming from somebody else tonight",
              verdict: "best",
              why: "First to act, against the best player, with queen-eight. There are cheaper ways to make a point.",
            },
            {
              id: "see-one",
              label: "Call. It's suited, and I'm getting a price",
              verdict: "fine",
              why: "Not terrible for a small raise. Just notice whether you'd be calling if you weren't annoyed.",
            },
          ],
          explain:
            "He's stealing about $3 a go. The whale loses that much deciding what to drink. Save the attention for his next limp.",
        },
      ],
    },
  ],
};

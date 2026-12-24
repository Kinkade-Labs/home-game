import type { Position, Spot, SpotPlayer } from "../../../spot";
import type { DrillItem } from "../../types";

/**
 * One orbit, nine-handed, the same eight people in the same chairs. The button moves a seat each
 * hand, so everyone's position does too, and what they showed in one hand is a note in the next.
 */
const CLOCKWISE: Position[] = ["BTN", "SB", "BB", "UTG", "UTG1", "MP", "LJ", "HJ", "CO"];

type Person = "reg" | "nit" | "limper" | "station" | "maniac" | "raiser" | "whale" | "stranger";
/** Clockwise from your left. */
const CHAIRS: Person[] = [
  "reg",
  "nit",
  "limper",
  "station",
  "maniac",
  "raiser",
  "whale",
  "stranger",
];
const TYPES: Record<Person, SpotPlayer["type"]> = {
  reg: "reg",
  nit: "nit",
  limper: "rec",
  station: "station",
  maniac: "maniac",
  raiser: "rec",
  whale: "whale",
  stranger: "unknown",
};

/** The table with you in `hero`, and what's been seen so far. */
function orbit(
  hand: number,
  hero: Position,
  cards: string,
  pre: string,
  seen: Partial<Record<Person, string>>,
): Spot {
  const at = CLOCKWISE.indexOf(hero);
  return {
    id: `preflop.orbit-${hand}`,
    players: 9,
    stack: 300,
    hero,
    cards,
    villains: Object.fromEntries(
      CHAIRS.map((who, i) => [
        CLOCKWISE[(at + 1 + i) % CLOCKWISE.length],
        { type: TYPES[who], ...(seen[who] ? { notes: seen[who] } : {}) },
      ]),
    ),
    line: { pre },
  };
}

const NIT = "Raised once all night, and showed queens.";
const MANIAC = "Raising about every other hand. Turned over J-7 suited.";
const LIMPER = "Limps most hands. Called raises with Q-8 and J-9.";
const WHALE = "Sees every flop he can.";

const one = orbit(1, "UTG", "Ad 7d", "", { maniac: MANIAC, whale: WHALE });
const two = orbit(2, "BB", "5c 5d", "UTG1 raise 12, MP call, SB fold", {
  nit: "An hour in, and this is his first raise.",
  limper: "Limps most hands.",
});
const three = orbit(3, "SB", "Tc Th", "LJ raise 12, CO call, BTN fold", {
  maniac: MANIAC,
  whale: WHALE,
  nit: "Raised last hand, his first tonight, and showed queens.",
});
const four = orbit(4, "BTN", "Kd Jc", "UTG call", {
  limper: LIMPER,
  nit: NIT,
  maniac: MANIAC,
  whale: WHALE,
});
const five = orbit(5, "CO", "As Js", "MP raise 25, LJ fold, HJ fold", {
  raiser: "Four raises tonight, $10 each time.",
  maniac: MANIAC,
  nit: NIT,
  limper: LIMPER,
});
const six = orbit(6, "HJ", "Ac Qc", "HJ raise 10, CO fold, BTN raise 35, SB fold, BB fold", {
  nit: NIT,
  maniac: MANIAC,
  whale: WHALE,
  limper: LIMPER,
});
const seven = orbit(
  7,
  "LJ",
  "Ah Qd",
  "UTG call, LJ raise 14, HJ fold, CO fold, BTN fold, SB fold, BB fold, UTG raise 60",
  {
    raiser: "Made it $25 two hands ago and showed kings. Usually it's $10. First limp tonight.",
    maniac: MANIAC,
    whale: WHALE,
    nit: "Raised with queens, re-raised with kings. Nothing else all night.",
  },
);
const eight = orbit(8, "MP", "7h 6h", "UTG call, UTG1 call", {
  whale: WHALE,
  station: "Calls behind limpers and raisers alike. Hasn't raised.",
  limper: LIMPER,
  nit: "Raised with queens, re-raised with kings. Nothing else all night.",
  stranger: "Quiet so far. Two limps, one fold to a raise.",
});
const nine = orbit(9, "UTG1", "Ks Kh", "UTG1 raise 12, BTN raise 45, SB fold, BB call", {
  maniac: "Re-raised twice this orbit. Showed J-7 suited, A-4 and a pair of eights.",
  whale: "Called a re-raise with Q-9 earlier. Sees every flop he can.",
  raiser: "Limped, then re-raised, two hands ago.",
});

export const CHECKPOINT: DrillItem[] = [
  {
    id: "first-hand",
    table: { spot: one },
    tags: { level: 1, street: "pre", depth: "deep" },
    questions: [
      {
        id: "open-it",
        think: "choose",
        concepts: ["open-raise", "domination"],
        kind: "act",
        prompt: "Nine of you, $1/$2, $300 each, an hour into the game. You're first to act.",
        options: [
          {
            id: "fold",
            act: "fold",
            verdict: "best",
            why: "Eight people behind, a weak kicker and no straights. There'll be other hands.",
          },
          {
            id: "limp",
            act: "call",
            verdict: "wrong",
            why: "Then somebody raises, and you're out of position with ace-seven.",
          },
          {
            id: "raise",
            act: "raise",
            to: 10,
            verdict: "wrong",
            why: "From the cutoff, happily. From here A-T, A-J and A-Q are what call.",
          },
        ],
        explain:
          "It's in the gap in the suited aces: too low for the kicker, too high for the wheel. Most hands go like this one, and folding them on time is where a good night starts.",
      },
    ],
  },
  {
    id: "second-hand",
    table: { spot: two },
    tags: { level: 2, players: ["nit", "rec"], street: "pre", depth: "deep" },
    questions: [
      {
        id: "his-raise",
        think: "read",
        concepts: ["nit", "range"],
        kind: "choice",
        prompt:
          "The nit makes it $12 from early position and one player calls. What are your fives up against?",
        options: [
          {
            id: "junk",
            label: "All sorts. People raise with anything",
            verdict: "wrong",
            why: "The maniac does. This one's folded for an hour.",
          },
          {
            id: "big-pairs",
            label: "Mostly bigger pairs and big aces",
            verdict: "best",
            why: "It's a nit's raise from the second seat. Fives aren't ahead of much.",
          },
          {
            id: "aces-only",
            label: "Aces or kings",
            verdict: "wrong",
            why: "That's his re-raise. He raises jacks and ace-queen too.",
          },
        ],
        explain: "You're behind, and that isn't the end of the question.",
      },
      {
        id: "play-fives",
        think: "choose",
        concepts: ["set-mining", "closing-the-action"],
        kind: "act",
        prompt: "$10 more to you, and nobody's left to act.",
        options: [
          {
            id: "fold",
            act: "fold",
            verdict: "wrong",
            why: "28 times your call behind, a big pair across from you, and nobody who can raise.",
          },
          {
            id: "call",
            act: "call",
            verdict: "best",
            why: "You're buying a one in eight and a half shot at a stubborn overpair.",
          },
          {
            id: "raise",
            act: "raise",
            to: 60,
            verdict: "wrong",
            why: "He's not folding queens, and now a set costs $60 to look for.",
          },
        ],
        explain:
          "It's the strength of his raise that makes this good. No five on the flop, no more money. (There wasn't one. He bet twice and showed queens.)",
      },
    ],
  },
  {
    id: "third-hand",
    table: { spot: three },
    tags: { level: 2, players: ["maniac", "whale"], street: "pre", depth: "deep" },
    questions: [
      {
        id: "tens-small-blind",
        think: "choose",
        concepts: ["squeeze", "linear", "out-of-position"],
        kind: "act",
        prompt: "The maniac makes it $12, the whale calls, and you have tens in the small blind.",
        options: [
          {
            id: "fold",
            act: "fold",
            verdict: "wrong",
            why: "You're ahead of both of them by a distance.",
          },
          {
            id: "call",
            act: "call",
            verdict: "wrong",
            why: "First to act, three or four ways, hoping no overcard comes. One usually does.",
          },
          {
            id: "small",
            act: "raise",
            to: 36,
            verdict: "wrong",
            why: "Three times is for one opponent when you've got position. Both of them call this.",
          },
          {
            id: "big",
            act: "raise",
            to: 75,
            verdict: "best",
            why: "Four times, one for the caller, one for the seat. Worse hands still pay it.",
          },
        ],
        explain:
          "Two players with wide ranges and neither likes folding: a good hand raises, and raises big. If you'd had seven-six suited you'd have let it go.",
      },
    ],
  },
  {
    id: "fourth-hand",
    table: { spot: four },
    tags: { level: 2, players: ["rec"], street: "pre", depth: "deep" },
    questions: [
      {
        id: "over-the-limp",
        think: "choose",
        concepts: ["isolation", "limp", "in-position"],
        kind: "act",
        prompt: "The limper limps, first in. Everyone folds to you on the button with K-J.",
        options: [
          {
            id: "fold",
            act: "fold",
            verdict: "wrong",
            why: "An early limp from a stranger, maybe. This one's limped Q-8.",
          },
          {
            id: "call",
            act: "call",
            verdict: "wrong",
            why: "You'd be inviting the blinds to a party you want to have with one person.",
          },
          {
            id: "raise",
            act: "raise",
            to: 15,
            verdict: "best",
            why: "He calls with worse kings and jacks, and you've got the button.",
          },
        ],
        explain:
          "The seat he limped from says strong. The last hour says otherwise, and you were watching.",
      },
      {
        id: "paint-more",
        think: "choose",
        concepts: ["isolation", "range"],
        kind: "range",
        prompt: "Against this limper, from the button, what else would you raise? Paint the lot.",
        must: "55+, A7s+, K9s+, Q9s+, J9s+, T9s, A9o+, KTo+, QJo",
        not: "K2o-K7o, Q2o-Q8o, J2o-J8o, T2o-T8o, 92o-97o, 82o-86o, 72o-75o, 62o-64o, 52o-53o, 42o-43o, 32o, Q2s-Q5s, J2s-J6s, T2s-T6s, 92s-95s, 82s-84s, 72s-73s, 62s-63s",
        explain:
          "About a quarter of your hands: pairs, aces, big cards, and suited hands that touch. If you were stingier, check whether you were thinking about his seat or about him.",
      },
    ],
  },
  {
    id: "fifth-hand",
    table: { spot: five },
    tags: { level: 2, players: ["rec"], street: "pre", depth: "deep" },
    questions: [
      {
        id: "ace-jack-now",
        think: "choose",
        concepts: ["bet-sizing-tell", "domination"],
        kind: "act",
        prompt:
          "Middle position opens to $25 and it's folded to you in the cutoff, with ace-jack of spades.",
        options: [
          {
            id: "fold",
            act: "fold",
            verdict: "best",
            why: "$10, $10, $10, $25. That's a hand he feels strongly about.",
          },
          {
            id: "call",
            act: "call",
            verdict: "wrong",
            why: "You're paying two and a half times the usual price to be behind.",
          },
          {
            id: "raise",
            act: "raise",
            to: 75,
            verdict: "wrong",
            why: "At his usual $10 this is a good re-raise. He's told you tonight's different.",
          },
        ],
        explain:
          "Most nights ace-jack suited against a rec's raise goes in without much thought. One number changed. (He showed kings, unprompted.)",
      },
    ],
  },
  {
    id: "sixth-hand",
    table: { spot: six },
    tags: { level: 2, players: ["nit"], street: "pre", depth: "deep" },
    questions: [
      {
        id: "what-has-he",
        think: "read",
        concepts: ["3-bet", "nit"],
        kind: "pick",
        prompt:
          "You open ace-queen of clubs, and the nit on the button makes it $35. Which of these are in his range?",
        options: [
          { id: "qq", label: "Q-Q", right: true },
          { id: "ak", label: "A-K", right: true },
          { id: "kk", label: "K-K", right: true },
          {
            id: "aj",
            label: "A-J suited",
            right: false,
            why: "He might play it. He wouldn't re-raise it.",
          },
          { id: "88", label: "8-8", right: false, why: "He calls that and hopes for an eight." },
        ],
        explain: "Name what beats you, then name what you beat. The second list's empty.",
      },
      {
        id: "ace-queen-goes",
        think: "choose",
        concepts: ["domination", "overfold"],
        kind: "act",
        prompt: "$25 more to you.",
        options: [
          {
            id: "fold",
            act: "fold",
            verdict: "best",
            why: "You're under 30% against queens and up and ace-king, first to act.",
          },
          {
            id: "call",
            act: "call",
            verdict: "wrong",
            why: "What flop are you hoping for? Ace-high and queen-high are the expensive ones.",
          },
          {
            id: "raise",
            act: "raise",
            to: 110,
            verdict: "wrong",
            why: "He'll put in the rest, politely.",
          },
        ],
        explain:
          "Two raises in one orbit, and both of them good. That's still a nit. Fold and ask to see it.",
      },
    ],
  },
  {
    id: "seventh-hand",
    table: { spot: seven },
    tags: { level: 2, players: ["rec"], street: "pre", depth: "deep" },
    questions: [
      {
        id: "limp-reraise",
        think: "choose",
        concepts: ["limp", "3-bet", "population-read"],
        kind: "act",
        prompt: "He limped first in, you raised to $14, and now it's $60.",
        options: [
          {
            id: "fold",
            act: "fold",
            verdict: "best",
            why: "He could've raised, or limped and called. He built a trap, and this is the trap.",
          },
          {
            id: "call",
            act: "call",
            verdict: "wrong",
            why: "$46 more with ace-queen, against queens and up. Position doesn't rescue that.",
          },
          {
            id: "raise",
            act: "allin",
            verdict: "wrong",
            why: "The hands that fold to this aren't here.",
          },
        ],
        explain:
          "Raising the limp was right, and folding now is right. The first time he limps and the first time he re-raises were the same hand, and that isn't a coincidence.",
      },
    ],
  },
  {
    id: "eighth-hand",
    table: { spot: eight },
    tags: { level: 2, players: ["whale", "station"], street: "pre", depth: "deep" },
    questions: [
      {
        id: "who-comes",
        think: "predict",
        concepts: ["multiway", "isolation"],
        kind: "choice",
        prompt:
          "The whale and the stranger limp. If you raise to $18 with seven-six of hearts, what's most likely?",
        options: [
          {
            id: "alone",
            label: "You and the whale, with you last to act",
            verdict: "wrong",
            why: "Four people have position on you, and one of them's a station.",
          },
          {
            id: "win",
            label: "They fold and you pick up $7",
            verdict: "wrong",
            why: "The whale has folded nothing he could look at.",
          },
          {
            id: "crowd",
            label: "Two or three callers, and a big pot with seven-high",
            verdict: "best",
            why: "The whale's coming, and so is the station behind you.",
          },
        ],
        explain:
          "It's a hand that likes a crowd at a low price. A raise gets the crowd at a high one.",
      },
      {
        id: "seven-six-move",
        think: "choose",
        concepts: ["limp", "suited-connector"],
        kind: "act",
        prompt: "So?",
        options: [
          {
            id: "fold",
            act: "fold",
            verdict: "fine",
            why: "The maniac's in the small blind, and he might not let you see a flop for $2. Quite reasonable.",
          },
          {
            id: "call",
            act: "call",
            verdict: "best",
            why: "Two in already, loose players behind, $298 to win, and it's $2.",
          },
          {
            id: "raise",
            act: "raise",
            to: 18,
            verdict: "wrong",
            why: "No worse hand calls, and nobody here folds.",
          },
        ],
        explain: "Limp along. If the maniac makes it $30, let it go, and it's cost you a coffee.",
      },
    ],
  },
  {
    id: "ninth-hand",
    table: { spot: nine },
    tags: { level: 3, players: ["maniac", "whale"], street: "pre", depth: "deep" },
    questions: [
      {
        id: "read-both",
        think: "read",
        concepts: ["maniac", "whale", "capped"],
        kind: "sort",
        prompt:
          "You opened kings. The maniac re-raised, and the whale called the $45 cold. What can each of them have?",
        buckets: [
          { id: "likely", label: "Fits what you've seen" },
          { id: "unlikely", label: "Doesn't fit" },
        ],
        items: [
          { id: "m-light", label: "The maniac: A-4, eights, J-7 suited", in: "likely" },
          {
            id: "m-only",
            label: "The maniac: only aces and queens",
            in: "unlikely",
            why: "He gets those too. They aren't all he does this with.",
          },
          { id: "w-wide", label: "The whale: any pair, Q-9, suited things", in: "likely" },
          {
            id: "w-aces",
            label: "The whale: usually aces, slowplayed",
            in: "unlikely",
            why: "He called because he calls. It's been his answer to everything.",
          },
        ],
        explain:
          "One re-raises light and the other calls light. That's as good as it gets when you're holding kings.",
      },
      {
        id: "kings-now",
        think: "choose",
        concepts: ["4-bet", "commitment", "value-bet"],
        kind: "act",
        prompt: "$103 in the middle, $33 to you, $288 in front of you.",
        options: [
          { id: "fold", act: "fold", verdict: "wrong", why: "You've waited all orbit for this." },
          {
            id: "call",
            act: "call",
            verdict: "wrong",
            why: "Three ways, stuck in the middle, and an ace flops more than one time in five. Charge them now.",
          },
          {
            id: "raise",
            act: "raise",
            to: 160,
            verdict: "best",
            why: "It's more than half your stack, so you're never folding, and it looks like something they can call.",
          },
          {
            id: "shove",
            act: "allin",
            verdict: "best",
            why: "They've both called worse with worse. Simple and strong.",
          },
        ],
        explain:
          "The nit re-raised you three hands ago and you folded a good hand. Both were right. Same raise, different people.",
      },
    ],
  },
];

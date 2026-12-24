/** Somebody to act on both sides of you: calling, raising, checking to a bettor, and squeezing. */
import type { DrillItem } from "../types";
import {
  act,
  best,
  bet,
  call,
  change,
  check,
  choice,
  drill,
  flop,
  fold,
  hands,
  item,
  no,
  number,
  paint,
  pick,
  pre,
  raise,
  run,
  say,
  shove,
  sort,
  tags,
  turn,
  twist,
  wrong,
  yes,
} from "./kit";

const spot = hands({
  "sixes-four-behind": {
    stack: 300,
    hero: "HJ",
    cards: "6h 6c",
    villains: {
      UTG: { type: "rec" },
      CO: { type: "station" },
      BTN: { type: "rec" },
      BB: { type: "rec" },
    },
    line: { pre: "UTG raise 10" },
  },
  "king-queen-suited-middle": {
    stack: 300,
    hero: "CO",
    cards: "Kd Qd",
    villains: { UTG: { type: "rec" }, HJ: { type: "station" }, BTN: { type: "rec" } },
    line: { pre: "UTG raise 10, HJ call" },
  },
  "jacks-and-a-nit-wakes-up": {
    stack: 300,
    hero: "CO",
    cards: "Jc Jd",
    villains: { UTG: { type: "rec" }, HJ: { type: "rec" }, BTN: { type: "nit" } },
    line: {
      pre: "UTG raise 10, HJ call, CO raise 50, BTN raise 130, SB fold, BB fold, UTG fold, HJ fold",
    },
  },
  "tens-raised-behind": {
    stack: 300,
    hero: "HJ",
    cards: "Tc Td",
    villains: { CO: { type: "station" }, BTN: { type: "rec" } },
    line: { pre: "UTG fold, HJ raise 12, CO call, BTN raise 60, SB fold, BB fold" },
  },
  "nines-cold-call-raised": {
    stack: 300,
    hero: "HJ",
    cards: "9c 9h",
    villains: { UTG: { type: "rec" }, CO: { type: "rec" }, BTN: { type: "station" } },
    line: { pre: "UTG raise 10, HJ call, CO raise 40, BTN call, SB fold, BB fold, UTG call" },
  },
  "queens-one-behind": {
    stack: 300,
    hero: "CO",
    cards: "Qs Qd",
    villains: { UTG: { type: "rec" }, BTN: { type: "rec" }, BB: { type: "station" } },
    line: {
      pre: "UTG call, CO raise 14, BTN call, SB fold, BB call, UTG call",
      flop: {
        cards: "8c 7c 4d",
        acts: "BB check, UTG check, CO bet 40, BTN call, BB call, UTG fold",
      },
      turn: { card: "6c", acts: "BB check, CO check, BTN allin, BB call" },
    },
  },
  "ace-king-led-into": {
    stack: 300,
    hero: "HJ",
    cards: "Ad Kc",
    villains: { CO: { type: "rec" }, BTN: { type: "station" }, BB: { type: "rec" } },
    line: {
      pre: "UTG fold, HJ raise 12, CO call, BTN call, SB fold, BB call",
      flop: { cards: "Kh 9d 4s", acts: "BB bet 20, HJ raise 70, CO fold, BTN call, BB call" },
      turn: { card: "9c", acts: "BB bet 100" },
    },
  },
  "aces-and-a-maniac": {
    stack: 300,
    hero: "HJ",
    cards: "Ah Ac",
    villains: { UTG: { type: "rec" }, CO: { type: "rec" }, BTN: { type: "maniac" } },
    line: {
      pre: "UTG call, HJ raise 14, CO call, BTN call, SB fold, BB fold, UTG call",
      flop: { cards: "Kd 7c 2s", acts: "UTG check, HJ check, CO check, BTN bet 40, UTG call" },
    },
  },
  "nine-eight-clubs-between": {
    stack: 300,
    hero: "CO",
    cards: "9c 8c",
    villains: { HJ: { type: "rec" }, BTN: { type: "whale" }, BB: { type: "rec" } },
    line: {
      pre: "HJ raise 10, CO call, BTN call, SB fold, BB call",
      flop: { cards: "Kc 6c 2h", acts: "BB check, HJ bet 50" },
    },
  },
  "ace-queen-missed-between": {
    hero: "HJ",
    cards: "As Qh",
    villains: { UTG: { type: "rec" }, CO: { type: "station" }, BTN: { type: "rec" } },
    line: {
      pre: "UTG call, HJ raise 14, CO call, BTN call, SB fold, BB fold, UTG call",
      flop: { cards: "Td 7s 3h", acts: "UTG bet 20" },
    },
  },
  "king-jack-middle-river": {
    stack: 300,
    hero: "CO",
    cards: "Kh Jh",
    villains: { BB: { type: "rec" }, BTN: { type: "rec" } },
    line: {
      pre: "UTG fold, HJ fold, CO raise 10, BTN call, SB fold, BB call",
      flop: { cards: "Ks 8d 3c", acts: "BB check, CO bet 18, BTN call, BB call" },
      turn: { card: "6s", acts: "BB check, CO bet 45, BTN call, BB call" },
      river: { card: "8s", acts: "BB check" },
    },
  },
  "ten-nine-two-pair-river": {
    stack: 300,
    hero: "CO",
    cards: "Ts 9s",
    villains: { HJ: { type: "rec" }, BTN: { type: "station" } },
    line: {
      pre: "HJ raise 10, CO call, BTN call, SB fold, BB fold",
      flop: { cards: "Td 6h 2c", acts: "HJ bet 15, CO call, BTN call" },
      turn: { card: "4s", acts: "HJ check, CO check, BTN check" },
      river: { card: "9d", acts: "HJ bet 45" },
    },
  },
  "ace-jack-check-to-stabber": {
    hero: "HJ",
    cards: "Ac Jc",
    villains: {
      BB: { type: "rec" },
      CO: { type: "station" },
      BTN: { type: "reg", tendencies: ["stabs-when-checked-to"] },
    },
    line: {
      pre: "UTG fold, HJ raise 10, CO call, BTN call, SB fold, BB call",
      flop: { cards: "Jd 9s 4h", acts: "BB check, HJ check, CO check, BTN bet 25, BB fold" },
    },
  },
  "seven-six-straight-between": {
    stack: 300,
    hero: "CO",
    cards: "7s 6s",
    villains: { HJ: { type: "rec" }, BTN: { type: "rec" }, BB: { type: "station" } },
    line: {
      pre: "HJ raise 10, CO call, BTN call, SB fold, BB call",
      flop: { cards: "Kd 8c 5s", acts: "BB check, HJ check, CO check, BTN check" },
      turn: { card: "4d", acts: "BB bet 20, HJ call" },
    },
  },
  "king-ten-spades-behind": {
    hero: "CO",
    cards: "Ks Ts",
    villains: { UTG: { type: "rec" }, BTN: { type: "station" }, SB: { type: "rec" } },
    line: {
      pre: "UTG raise 10, HJ fold, CO call, BTN call, SB call, BB fold",
      flop: { cards: "Kh Jc 7d", acts: "SB check, UTG bet 20" },
    },
  },
  "eights-and-a-reraise": {
    stack: 300,
    hero: "HJ",
    cards: "8s 8c",
    villains: {
      UTG: { type: "rec" },
      CO: { type: "rec" },
      BTN: { type: "rec" },
      BB: { type: "rec" },
    },
    line: {
      pre: "UTG raise 10, HJ call, CO call, BTN fold, SB fold, BB call",
      flop: { cards: "9d 5d 2s", acts: "BB check, UTG check" },
    },
  },
  "ace-queen-of-hearts-between": {
    stack: 300,
    hero: "CO",
    cards: "Ah Qh",
    villains: { HJ: { type: "rec" }, BTN: { type: "station" }, BB: { type: "rec" } },
    line: {
      pre: "HJ raise 10, CO call, BTN call, SB fold, BB call",
      flop: { cards: "Jh 6h 3c", acts: "BB check, HJ bet 25, CO call, BTN call, BB fold" },
      turn: { card: "Qs", acts: "HJ bet 70" },
    },
  },
  "sevens-second-pair-between": {
    hero: "CO",
    cards: "7d 7h",
    villains: { SB: { type: "rec" }, BTN: { type: "rec" }, BB: { type: "station" } },
    line: {
      pre: "UTG fold, HJ fold, CO raise 10, BTN call, SB call, BB call",
      flop: { cards: "Qs 9h 2d", acts: "SB check, BB check, CO check, BTN check" },
      turn: { card: "3c", acts: "SB check, BB check" },
    },
  },
  "king-queen-ace-flop-between": {
    hero: "HJ",
    cards: "Kc Qh",
    villains: { BB: { type: "station" }, CO: { type: "rec" }, BTN: { type: "rec" } },
    line: {
      pre: "UTG fold, HJ raise 10, CO call, BTN call, SB fold, BB call",
      flop: { cards: "Ad 8c 3s", acts: "BB check" },
    },
  },
  "jacks-ace-king-behind": {
    stack: 300,
    hero: "CO",
    cards: "Jh Js",
    villains: {
      UTG: { type: "rec" },
      HJ: { type: "rec" },
      BTN: { type: "rec" },
      BB: { type: "rec" },
    },
    line: { pre: "UTG raise 10, HJ raise 35" },
  },
  "eight-six-of-diamonds-middle": {
    stack: 300,
    hero: "CO",
    cards: "8d 6d",
    villains: {
      UTG: { type: "rec" },
      HJ: { type: "rec" },
      BTN: { type: "station" },
      BB: { type: "rec" },
    },
    line: { pre: "UTG raise 12, HJ call" },
  },
  "nut-flush-between": {
    stack: 400,
    hero: "HJ",
    cards: "As 5s",
    villains: { BB: { type: "rec" }, CO: { type: "rec" }, BTN: { type: "whale" } },
    line: {
      pre: "UTG fold, HJ raise 10, CO call, BTN call, SB fold, BB call",
      flop: { cards: "Qs 9s 3d", acts: "BB check, HJ bet 25, CO call, BTN call, BB fold" },
      turn: { card: "7s", acts: "" },
    },
  },
  "jacks-led-into": {
    hero: "CO",
    cards: "Jh Jc",
    villains: { HJ: { type: "rec" }, BTN: { type: "rec" }, BB: { type: "rec" } },
    line: {
      pre: "HJ call, CO raise 14, BTN call, SB fold, BB call, HJ call",
      flop: { cards: "9s 7h 3c", acts: "BB bet 25, HJ fold" },
    },
  },
  "ace-nine-king-turn": {
    hero: "CO",
    cards: "Ac 9c",
    villains: { HJ: { type: "rec" }, BTN: { type: "station" }, BB: { type: "rec" } },
    line: {
      pre: "HJ raise 10, CO call, BTN call, SB fold, BB call",
      flop: {
        cards: "9d 5s 2h",
        acts: "BB check, HJ check, CO bet 20, BTN call, BB call, HJ fold",
      },
      turn: { card: "Kh", acts: "BB bet 60" },
    },
  },
  "king-queen-bet-and-raise": {
    hero: "CO",
    cards: "Kc Qd",
    villains: { HJ: { type: "rec" }, BTN: { type: "whale" }, BB: { type: "rec" } },
    line: {
      pre: "HJ call, CO raise 14, BTN call, SB fold, BB call, HJ call",
      flop: { cards: "Kh 9h 4s", acts: "BB bet 25, HJ raise 80" },
    },
  },
  "nine-high-flush-river": {
    stack: 300,
    hero: "HJ",
    cards: "9h 8h",
    villains: { CO: { type: "rec" }, BTN: { type: "station" }, BB: { type: "rec" } },
    line: {
      pre: "UTG fold, HJ raise 10, CO call, BTN call, SB fold, BB call",
      flop: {
        cards: "Kh 6h 2c",
        acts: "BB check, HJ check, CO bet 20, BTN call, BB call, HJ call",
      },
      turn: { card: "3s", acts: "BB check, HJ check, CO check, BTN check" },
      river: { card: "Jh", acts: "BB bet 60" },
    },
  },
  "tens-under-a-queen": {
    hero: "CO",
    cards: "Td Ts",
    villains: { HJ: { type: "rec" }, BTN: { type: "station" }, BB: { type: "rec" } },
    line: {
      pre: "HJ raise 10, CO call, BTN call, SB fold, BB call",
      flop: { cards: "Qh 7c 3d", acts: "BB check, HJ bet 25" },
    },
  },
  "ace-ten-diamonds-opens": {
    hero: "HJ",
    cards: "Ad Td",
    villains: { CO: { type: "rec" }, BTN: { type: "rec" }, BB: { type: "station" } },
    line: {
      pre: "UTG fold, HJ raise 10, CO call, BTN call, SB fold, BB call",
      flop: { cards: "Jd 6d 2s", acts: "BB check" },
    },
  },
  "ace-jack-paired-turn": {
    hero: "CO",
    cards: "Ah Jc",
    villains: { HJ: { type: "rec" }, BTN: { type: "rec" }, BB: { type: "station" } },
    line: {
      pre: "HJ call, CO raise 14, BTN call, SB fold, BB call, HJ call",
      flop: {
        cards: "Jd 8s 4c",
        acts: "BB check, HJ check, CO bet 30, BTN call, BB call, HJ fold",
      },
      turn: { card: "8h", acts: "BB allin" },
    },
  },
  "jack-ten-squeezed": {
    stack: 120,
    hero: "HJ",
    cards: "Js Ts",
    villains: { UTG: { type: "rec" }, BTN: { type: "nit" } },
    line: { pre: "UTG raise 10, HJ call, CO fold, BTN raise 45, SB fold, BB fold, UTG call" },
  },
  "nines-in-the-small-blind": {
    hero: "SB",
    cards: "9s 9d",
    villains: { BTN: { type: "reg" }, BB: { type: "station" } },
    line: { pre: "UTG fold, HJ fold, CO fold, BTN raise 8" },
  },
  "jacks-under-a-queen": {
    hero: "CO",
    cards: "Js Jc",
    villains: { HJ: { type: "rec" }, BTN: { type: "station" }, BB: { type: "rec" } },
    line: {
      pre: "HJ raise 10, CO call, BTN call, SB fold, BB call",
      flop: { cards: "Qd 8h 5s", acts: "BB check, HJ bet 25" },
    },
  },
  "ace-queen-next-to-a-raise": {
    hero: "HJ",
    cards: "As Qd",
    villains: {
      UTG: { type: "rec" },
      CO: { type: "rec" },
      BTN: { type: "rec" },
      BB: { type: "station" },
    },
    line: { pre: "UTG raise 10" },
  },
  "ace-five-raise-and-call": {
    stack: 300,
    hero: "CO",
    cards: "Ah 5h",
    villains: {
      UTG: { type: "rec" },
      HJ: { type: "station" },
      BTN: { type: "rec" },
      BB: { type: "rec" },
    },
    line: { pre: "UTG raise 10, HJ call" },
  },
  "ace-ten-turn-between": {
    stack: 300,
    hero: "CO",
    cards: "Ac Th",
    villains: { HJ: { type: "rec" }, BTN: { type: "station" }, BB: { type: "rec" } },
    line: {
      pre: "HJ raise 10, CO call, BTN call, SB fold, BB call",
      flop: { cards: "Td 7s 3c", acts: "BB check, HJ bet 20, CO call, BTN call, BB fold" },
      turn: { card: "Kh", acts: "HJ bet 80" },
    },
  },
});

const changed = {
  "sixes-maniac-behind": change(spot["sixes-four-behind"], "sixes-maniac-behind", {
    villains: { BTN: { type: "maniac" } },
  }),
  "sixes-eighty-each": change(spot["sixes-four-behind"], "sixes-eighty-each", { stack: 80 }),
  "ace-jack-suited-four-behind": change(spot["sixes-four-behind"], "ace-jack-suited-four-behind", {
    cards: "Ad Jd",
  }),
  "nine-eight-last-to-act": change(spot["nine-eight-clubs-between"], "nine-eight-last-to-act", {
    hero: "BTN",
    villains: { CO: { type: "whale" } },
    line: { flop: { cards: "Kc 6c 2h", acts: "BB check, HJ bet 50, CO call" } },
  }),
  "ace-eight-clubs-between": change(spot["nine-eight-clubs-between"], "ace-eight-clubs-between", {
    cards: "Ac 8c",
  }),
  "king-ten-last-seat": change(spot["king-ten-spades-behind"], "king-ten-last-seat", {
    hero: "BTN",
    villains: { CO: { type: "station" } },
    line: { flop: { cards: "Kh Jc 7d", acts: "SB check, UTG bet 20, CO fold" } },
  }),
  "king-queen-between": change(spot["king-ten-spades-behind"], "king-queen-between", {
    cards: "Ks Qs",
  }),
  "king-ten-small-bet": change(spot["king-ten-spades-behind"], "king-ten-small-bet", {
    line: { flop: { cards: "Kh Jc 7d", acts: "SB check, UTG bet 12" } },
  }),
  "ace-jack-quiet-button": change(spot["ace-jack-check-to-stabber"], "ace-jack-quiet-button", {
    villains: { BTN: { type: "station" } },
  }),
  "eights-check-to-stabber": change(spot["ace-jack-check-to-stabber"], "eights-check-to-stabber", {
    cards: "8c 8d",
  }),
  "king-queen-nit-raises": change(spot["king-queen-suited-middle"], "king-queen-nit-raises", {
    villains: { UTG: { type: "nit" } },
  }),
  "king-queen-offsuit-middle": change(
    spot["king-queen-suited-middle"],
    "king-queen-offsuit-middle",
    { cards: "Kd Qh" },
  ),
  "eights-with-a-bet": change(spot["eights-and-a-reraise"], "eights-with-a-bet", {
    line: { flop: { cards: "9d 5d 2s", acts: "BB check, UTG bet 25" } },
  }),
  "eights-low-board": change(spot["eights-and-a-reraise"], "eights-low-board", {
    line: { flop: { cards: "6d 5d 2s", acts: "BB check, UTG check" } },
  }),
  "ace-ten-diamonds-maniac": change(spot["ace-ten-diamonds-opens"], "ace-ten-diamonds-maniac", {
    villains: { BTN: { type: "maniac" } },
  }),
  "eight-seven-diamonds-opens": change(
    spot["ace-ten-diamonds-opens"],
    "eight-seven-diamonds-opens",
    { cards: "8d 7d" },
  ),
  "jacks-over-the-board": change(spot["jacks-under-a-queen"], "jacks-over-the-board", {
    line: { flop: { cards: "9d 8h 5s", acts: "BB check, HJ bet 25" } },
  }),
  "jacks-maniac-bets": change(spot["jacks-under-a-queen"], "jacks-maniac-bets", {
    villains: { HJ: { type: "maniac" } },
  }),
  "ace-queen-next-to-a-nit": change(spot["ace-queen-next-to-a-raise"], "ace-queen-next-to-a-nit", {
    villains: { UTG: { type: "nit" } },
  }),
  "ace-ten-next-to-a-raise": change(spot["ace-queen-next-to-a-raise"], "ace-ten-next-to-a-raise", {
    cards: "Ah Tc",
  }),
  "ace-five-raised-behind": change(spot["ace-five-raise-and-call"], "ace-five-raised-behind", {
    line: {
      pre: "UTG raise 10, HJ call, CO call, BTN raise 60, SB fold, BB fold, UTG call, HJ fold",
    },
  }),
  "ace-five-eighty": change(spot["ace-five-raise-and-call"], "ace-five-eighty", { stack: 80 }),
};

export const MIDDLE_SEAT: DrillItem[] = [
  run(
    "ace-queen-next-to-a-raise",
    tags(1, "pre", "middle", "single", "normal", ["rec", "station"]),
    "The chair next to the raiser",
    [
      spot["ace-queen-next-to-a-raise"],
      act(
        "start",
        ["choose", ["3-bet", "isolation"]],
        "A rec raises first in to $10. You're next with [As Qd], and four people are behind you.",
        [
          fold("wrong", "It beats a lot of what he raises."),
          call("fine", "You'll have company. Ace-queen likes one opponent better than four."),
          raise("best", "$35. It thins the field, and he calls with ace-ten and king-queen.", {
            to: 35,
          }),
        ],
        "The problem with this chair is the four people. A raise deals with most of them.",
      ),
    ],
    [
      twist(
        "nit",
        "player",
        "The raiser's a nit.",
        [
          changed["ace-queen-next-to-a-nit"],
          act(
            "nit-raise",
            ["choose", ["nit", "domination"]],
            "$10 from the first seat, from him.",
            [
              fold("best", "Ace-king, big pairs, ace-queen. That's about it from there."),
              call(
                "fine",
                "For $10 you might flop two pair. You might flop an ace and wish you hadn't.",
              ),
              raise("wrong", "He folds ace-jack and thanks you with the rest.", { to: 35 }),
            ],
            "It feels tight to fold ace-queen. It's his raise that's tight.",
          ),
        ],
        "The cards and the seat are the same. The worse aces that used to call you have gone.",
      ),
      twist(
        "ace-ten",
        "cards",
        "The rec's back, and you've got [Ah Tc].",
        [
          changed["ace-ten-next-to-a-raise"],
          act(
            "ace-ten",
            ["choose", ["cold-call", "domination"]],
            "$10 to you, four behind.",
            [
              fold(
                "best",
                "He raises better aces than this, and four people can still join or raise.",
              ),
              call(
                "wrong",
                "You'd be in the middle of a five-way pot with ace-ten, which is where ace-ten goes to die.",
              ),
              raise("wrong", "Ace-jack and tens and up call. The rest you were beating already.", {
                to: 35,
              }),
            ],
            "Two pips on the kicker. Now it's you with the worse ace.",
          ),
        ],
        "Ace-queen was in front of his aces and ace-ten's behind them. On the button against a late raise you could play both.",
      ),
    ],
    "Next to the raiser you need a hand that wants to be re-raising. If it isn't one, it's mostly a fold.",
  ),
  drill(
    "jacks-and-a-nit-wakes-up",
    spot["jacks-and-a-nit-wakes-up"],
    tags(2, "pre", "out", "3bet", "deep", ["nit", "rec"], false),
    act(
      "squeeze",
      ["choose", ["squeeze", "linear"], pre(2)],
      "A raise to $10 and a call, and you've got jacks in the cutoff.",
      [
        fold("wrong", "Jacks are ahead of both of them most of the time."),
        call(
          "fine",
          "You'll see a flop four or five ways and an overcard more than half the time.",
        ),
        raise("best", "$50. Four times the raise plus one for the caller.", { to: 50 }),
      ],
      "Two people like their hands, $23's lying there, and jacks beat most of what they like.",
    ),
    act(
      "nit",
      ["choose", ["nit", "cold-4-bet"]],
      "You make it $50. The nit on the button, who hadn't put a chip in, makes it $130. The others fold. $80 more, $203 in the middle.",
      [
        fold("best", "A nit has seen a raise, a call and a re-raise, and wants in for $130."),
        call(
          "wrong",
          "28% needed. Against kings and aces you've got 19, and you're first to act afterwards.",
        ),
        shove("wrong", "He's been waiting for this since he sat down."),
      ],
      "He could have folded and nobody would have noticed. Take the squeeze as a good idea that ran into the one hand it shouldn't have.",
    ),
  ),
  drill(
    "tens-raised-behind",
    spot["tens-raised-behind"],
    tags(3, "pre", "out", "3bet", "deep", ["rec", "station"]),
    number(
      "price",
      ["read", ["pot-odds"]],
      "You raised tens to $12, a station called, and the button makes it $60. It's $48 more with $87 in the middle. What share of the time do you have to win?",
      [36, 3, "%"],
      "$48 to play for $135. That's 36%.",
    ),
    act(
      "move",
      ["choose", ["3-bet", "out-of-position"]],
      "The station's still behind you, too. What now?",
      [
        fold(
          "best",
          "Jacks and up, tens, ace-king, ace-queen: you've got about 35% against that, from the front.",
        ),
        call("fine", "With $240 behind, a ten pays well. It has to come, though."),
        shove("wrong", "He folds what you beat and calls with what beats you."),
      ],
      "It's close as a sum, and then two things push it over: you go first on three streets, and she hasn't decided yet. If it were the maniac making it $60, you'd be getting it in.",
    ),
  ),
  drill(
    "nines-cold-call-raised",
    spot["nines-cold-call-raised"],
    tags(2, "pre", "middle", "3bet", "deep", ["rec", "station"]),
    act(
      "move",
      ["choose", ["set-mining", "closing-the-action"]],
      "You called $10 with nines. The cutoff made it $40, the station called, the first raiser called. $30 more to you, and that ends it. $133 in the middle, $260 behind.",
      [
        fold("wrong", "18% needed, four to the flop, and nobody can raise you out of it."),
        call(
          "best",
          "One time in eight and a half you flop a nine, with three people in a big pot.",
        ),
        shove(
          "wrong",
          "Three people have said they're interested. Nines don't want to find out how much.",
        ),
      ],
      "Everything that usually makes this call bad is missing. You close it, the price is short, and there's nearly nine times the call behind. No nine and no low flop: you're done.",
    ),
  ),
  drill(
    "jacks-raise-and-reraise",
    spot["jacks-ace-king-behind"],
    tags(3, "pre", "middle", "3bet", "deep", ["rec"]),
    act(
      "move",
      ["choose", ["cold-call", "3-bet"]],
      "Under the gun makes it $10 and the hijack makes it $35. You've got jacks in the cutoff with three people behind you and one who hasn't finished.",
      [
        fold(
          "best",
          "The second raiser has queens and up or ace-king. $35 is only the start of the bill.",
        ),
        call(
          "fine",
          "You're hoping for a jack, with $265 behind. Under the gun can still make it $110.",
        ),
        raise("wrong", "$90 folds everything you're beating.", { to: 90 }),
      ],
      "Jacks look too good to throw away. Against someone who re-raises an early raise they win a bit over a third of the time, and you haven't even seen what the first man thinks about it.",
    ),
  ),
  drill(
    "eight-six-in-the-middle",
    spot["eight-six-of-diamonds-middle"],
    tags(2, "pre", "middle", "single", "deep", ["rec", "station"]),
    act(
      "move",
      ["choose", ["cold-call", "suited-connector"]],
      "$12 from under the gun, one call. [8d 6d] in the cutoff, three behind you.",
      [
        fold(
          "best",
          "It makes fewer straights than it looks, and the button and both blinds haven't spoken.",
        ),
        call(
          "fine",
          "On the button, with $300 behind, I'd be tempted. Here there's a lot that can happen first.",
        ),
        raise("wrong", "$60 with eight-high into two people who came to play.", { to: 60 }),
      ],
      "Nine-eight suited comes along here, and eight-six is one step too far. Put it on the button and it's close to even.",
    ),
  ),
  drill(
    "queens-one-behind",
    spot["queens-one-behind"],
    tags(3, "turn", "middle", "single", "deep", ["rec", "station"]),
    act(
      "flop",
      ["choose", ["overpair", "wet"], flop(2)],
      "Queens on [8c 7c 4d], a rec behind you on the button, two checks in front. $57.",
      [
        check(
          "wrong",
          "Every club, six, five, nine and ten changes the hand, and you'd be giving them all away.",
        ),
        bet("best", "$40. Eights, sevens, clubs and straight draws. All of them.", 0.7),
        bet("wrong", "$115 folds the eights and keeps a set.", 2, "huge"),
      ],
      "You're ahead now, it won't last, and there's nobody in this pot who folds a draw. Bet a proper amount.",
    ),
    act(
      "turn",
      ["choose", ["scare-card", "runout"], turn(1)],
      "Two calls. The turn's the [6c]: a third club and four cards to a straight. She checks. $177, and the button's still behind you.",
      [
        check("best", "Any five, any ten-nine and any two clubs beat you."),
        bet("wrong", "$80 gets a raise from everything that got there and folds the eights.", 0.45),
        shove("wrong", "$246 with one pair, on the worst card in the deck."),
      ],
      "You charged them on the flop. Two of them paid and it came.",
    ),
    act(
      "shove",
      ["choose", ["pot-odds", "multiway"]],
      "The button shoves $246 and she calls it. $669 in the middle.",
      [
        fold(
          "best",
          "He has a straight or a flush a lot of the time, and she has something as well.",
        ),
        call(
          "wrong",
          "27% needed. Against his shove alone you'd win maybe 30%. With her in as well it's under 20.",
        ),
      ],
      "Big pots feel like they should be fought over. This one's between two other people, and you've got one pair and no club.",
    ),
  ),
  drill(
    "ace-king-led-into",
    spot["ace-king-led-into"],
    tags(3, "turn", "middle", "single", "deep", ["rec", "station"]),
    act(
      "flop",
      ["choose", ["donk-bet", "value-bet"], flop(1)],
      "You raised ace-king, three came, and it's [Kh 9d 4s]. The big blind bets $20 into $49 before you can speak. Two people are behind you.",
      [
        fold("wrong", "To a rec with a king or a nine, more often than not?"),
        call("fine", "It lets the other two in for $20 as well."),
        raise(
          "best",
          "To $70. He calls with worse kings and the others have to have something real.",
          0.56,
        ),
      ],
      "A small bet from the front is usually a pair wondering where it stands. Show it, and thin out the people behind you while you're there.",
    ),
    act(
      "turn",
      ["choose", ["pot-odds", "paired-board"]],
      "The station calls the $70 cold and so does he. The turn's the [9c]. He bets $100. $359 in there, she's behind you.",
      [
        fold("fine", "King-nine and nines are real, and she's still to act."),
        call(
          "best",
          "22% needed. King-queen and king-jack bet here too, and half his nines went when that one landed.",
        ),
        shove("wrong", "$218 folds the worse kings and gets called by the nines."),
      ],
      "One of the nines he could have is now lying on the table. You're not thrilled, and at that price you don't have to be.",
    ),
  ),
  run(
    "jacks-and-the-bettor",
    tags(2, "flop", "middle", "single", "normal", ["rec", "station"]),
    "Jacks, with two people behind",
    [
      spot["jacks-under-a-queen"],
      act(
        "start",
        ["choose", ["overcard", "multiway"]],
        "You called with jacks. [Qd 8h 5s]. The raiser, a rec, bets $25 into $41. A station and the big blind are behind you.",
        [
          fold("best", "He bets a queen into three people. Without one he mostly checks."),
          call("fine", "He'll have tens or an eight sometimes, and she'll still be there."),
          raise("wrong", "Queens don't fold and eights weren't beating you.", 0.8),
        ],
        "27% needed. Against his hands alone you've got about 22, and there are two more to come.",
      ),
    ],
    [
      twist(
        "nine-high",
        "board",
        "Make it [9d 8h 5s].",
        [
          changed["jacks-over-the-board"],
          act(
            "overpair",
            ["choose", ["overpair", "equity-denial"]],
            "Same $25, same two people behind.",
            [
              fold("wrong", "Now you beat his nines and tens."),
              call("fine", "She comes in cheaply with any six, seven or ten, and there are lots."),
              raise("best", "To $90. Get her out and make him pay with tens and ace-nine.", 0.71),
            ],
            "If he re-raises he's got queens or better and you can go. Most of the time you've bought yourself a pot with one opponent.",
          ),
        ],
        "One card on the board changed. It turned your hand from the thing he beats into the thing he pays.",
      ),
      twist(
        "maniac",
        "player",
        "The queen-high board again. The man betting is a maniac.",
        [
          changed["jacks-maniac-bets"],
          act(
            "maniac-bet",
            ["choose", ["maniac", "bluff-catcher"]],
            "$25 to you.",
            [
              fold("wrong", "He bets this flop with two napkins."),
              call("best", "You're well ahead of him. See what the other two think first."),
              raise(
                "fine",
                "It clears them out. It might also be the only thing that stops him betting.",
                0.8,
              ),
            ],
            "He bets most flops, whoever's in. The danger now is behind you, so don't build it yet.",
          ),
        ],
        "The board, the bet and the seats are the same. The queen went from likely to possible.",
      ),
    ],
    "Read the bettor first. Then remember there are two people who've said nothing.",
  ),
  drill(
    "aces-and-a-maniac",
    spot["aces-and-a-maniac"],
    tags(2, "flop", "middle", "single", "deep", ["maniac", "rec"]),
    act(
      "check",
      ["choose", ["inducing", "maniac"], flop(1)],
      "Aces on [Kd 7c 2s]. Under the gun checks. Behind you there's a rec, and then a maniac on the button. $59.",
      [
        check("best", "He bets this flop with anything. Let him go first and see who follows."),
        bet("fine", "$25 is a sound bet. He folds the seven-high he'd have fired.", 0.45),
        bet("wrong", "$120 and they all remember they've got work tomorrow.", 2, "huge"),
      ],
      "It's a dry board, so a free card can't do much, and there's somebody at the end who can't stand a silence.",
    ),
    act(
      "raise",
      ["choose", ["check-raise", "overpair"]],
      "He bets $40 and under the gun calls. $139 in the middle, and the rec's still behind you.",
      [
        fold("wrong", "You checked for *this*."),
        call("fine", "It keeps him betting. It also drags two others along to see a turn."),
        raise(
          "best",
          "To $150. Somebody with a king pays, and the maniac might take it personally.",
          0.62,
        ),
      ],
      "One bet and one call is as much as a check usually gets you. There's a king in here somewhere; put the price up now.",
    ),
  ),
  drill(
    "ace-ten-turn-between",
    spot["ace-ten-turn-between"],
    tags(2, "turn", "middle", "single", "deep", ["rec", "station"]),
    act(
      "flop",
      ["choose", ["kicker", "pot-odds"], flop(2)],
      "[Ac Th] on [Td 7s 3c]. The raiser bets $20 into $41, with two people behind you.",
      [
        fold("wrong", "Best ten there is, for $20."),
        call("fine", "Reasonable. It lets two more people in for $20 with jack-nine and sevens."),
        raise("best", "To $85. She pays with sevens and worse tens, and ace-king has to go.", 0.8),
      ],
      "He bet less than half the pot, and you've got the best ten there is. Put the price up before the overcards come.",
    ),
    act(
      "turn",
      ["choose", ["barrel", "overcard"]],
      "Say you just called, and the station did too. The turn's the [Kh] and he bets $80 into $101. She's behind you.",
      [
        fold("best", "Two callers, a king, and he bets four times what he bet before."),
        call(
          "wrong",
          "31% needed. Ace-king just got there and everything else that bets again beat you already.",
        ),
        shove("wrong", "$270 with second pair, to find out."),
      ],
      "Recs don't fire big twice into two people with ace-queen. The first bet asked. This one's telling. It's also the spot the flop raise would have kept you out of.",
    ),
  ),
  drill(
    "ace-queen-missed-between",
    spot["ace-queen-missed-between"],
    tags(1, "flop", "middle", "single", "normal", ["rec", "station"]),
    act(
      "move",
      ["choose", ["overcard", "multiway"]],
      "You raised a limper with ace-queen and three came. [Td 7s 3h], and the limper bets $20 into $59. Two people behind you.",
      [
        fold("best", "Ace-high, a bet in front of you, and a station and a rec behind."),
        call("wrong", "Six outs, and you don't know yet what this card costs."),
        raise("wrong", "$100 with ace-high needs three people to fold.", 0.8),
      ],
      "Heads-up and last to act you could call $20 and see what he does. Here the $20 might be $80 before the turn arrives.",
    ),
  ),
  drill(
    "king-jack-three-streets",
    spot["king-jack-middle-river"],
    tags(2, "river", "middle", "single", "deep", ["rec"]),
    act(
      "flop",
      ["choose", ["value-bet"], flop(1)],
      "King-jack on [Ks 8d 3c], one check, the button behind you. $31.",
      [
        check("wrong", "You've got the best hand and two people who'd pay to find out."),
        bet("best", "$18. Eights, worse kings, a pair of sevens.", 0.58),
        bet("wrong", "$60 only keeps ace-king.", 2, "huge"),
      ],
      "Top pair, good kicker, two opponents, a dry board. One person behind you doesn't change that.",
    ),
    act(
      "river",
      ["choose", ["showdown-value", "scare-card"]],
      "They both called that, and $45 on the [6s] turn. The river's the [8s] and the big blind checks. $220, the button behind you.",
      [
        check(
          "best",
          "Spades got there and so did every eight, and the eights were your customers.",
        ),
        bet(
          "fine",
          "$65 still finds a worse king. It also finds three eights, and then you're guessing.",
          0.3,
        ),
        bet("wrong", "$165 finds *only* those.", 0.75, "big"),
      ],
      "It's the card that improved the people who'd been paying you. Check, and if the button bets big, believe it.",
    ),
  ),
  drill(
    "ten-nine-between-streets",
    spot["ten-nine-two-pair-river"],
    tags(2, "river", "middle", "single", "deep", ["rec", "station"]),
    act(
      "flop",
      ["choose", ["kicker", "pot-odds"], flop(1)],
      "[Ts 9s] on [Td 6h 2c]. The raiser bets $15 into $33 and you're next, with a station behind you.",
      [
        fold("fine", "He raised first in and he's betting into two people."),
        call(
          "best",
          "It's $15, you're nearly at the price already, and she makes the pot bigger without scaring anyone.",
        ),
        raise(
          "fine",
          "It moves her out and sometimes him as well. Overpairs and better tens stay.",
          0.8,
        ),
      ],
      "Top pair, middling kicker, a small bet. See a turn cheaply and find out if he means it.",
    ),
    act(
      "turn",
      ["choose", ["pot-control", "multiway"], turn(1)],
      "She calls as well. The [4s]. He checks. $78.",
      [
        check(
          "best",
          "He's checked, which doesn't promise much, and she hasn't spoken. Keep it small.",
        ),
        bet("wrong", "$40. His better tens call and so does everything she's got.", 0.5),
      ],
      "Against her alone you'd bet. He bet into two people a minute ago, and one check isn't an apology.",
    ),
    act(
      "river",
      ["choose", ["value-bet", "fast-play"]],
      "She checks too. The river's the [9d] and you've got two pair. He bets $45. $123 in the middle, and she's behind you.",
      [
        fold("wrong", "Tens and nines."),
        call("fine", "She might come in for $45 with something silly. He'd have paid more."),
        raise(
          "best",
          "To $160. He's got an overpair or ace-ten and he waited all hand to feel safe.",
          0.685,
        ),
      ],
      "A rec who bets, checks and bets again has one pair he likes. You were behind it until ten seconds ago.",
    ),
  ),
  drill(
    "seven-six-in-between",
    spot["seven-six-straight-between"],
    tags(1, "turn", "middle", "single", "deep", ["rec", "station"]),
    act(
      "flop",
      ["choose", ["open-ender", "free-card"], flop(2)],
      "[7s 6s] on [Kd 8c 5s]: open-ended, two checks, the button behind you. $41.",
      [
        check("best", "You'd like a free nine or four, and the button may well give you one."),
        bet("fine", "$20 wins it now and then. A station and a king see to the rest.", 0.49),
        bet("wrong", "$80 with seven-high, and someone here has a king.", 2, "huge"),
      ],
      "A draw bets when people fold or when it doesn't mind being called by all of them. One of the three never folds, and the other two came in with plenty of kings.",
    ),
    act(
      "turn",
      ["choose", ["nuts", "fast-play"]],
      "Everyone checks. The [4d] makes your straight. The station bets $20 and the raiser calls. $81.",
      [
        fold("wrong", "It's the best hand there is."),
        call("wrong", "You've got the nuts, two people are in, and there's $290 behind."),
        raise(
          "best",
          "To $100. A station who bets has something, and she isn't going to fold it.",
          0.79,
        ),
      ],
      "When the caller bets, the caller has a hand. That's bad news with top pair and wonderful with a straight.",
    ),
  ),
  drill(
    "ace-queen-hearts-turn-pair",
    spot["ace-queen-of-hearts-between"],
    tags(2, "turn", "middle", "single", "deep", ["rec", "station"]),
    act(
      "flop",
      ["choose", ["nut-draw", "multiway"], flop(2)],
      "[Ah Qh] on [Jh 6h 3c]. The raiser bets $25, two people behind you. $66.",
      [
        fold("wrong", "Nine hearts, and an ace or a queen might do as well."),
        call("best", "Let the others in. When a heart comes, it's the best one."),
        raise(
          "best",
          "To $100. Fifteen cards help you, and he folds often enough to pay for it.",
          0.8,
        ),
      ],
      "Most hands hate people behind them. The best draw doesn't mind. Call and you want company; raise and you've got two ways to win.",
    ),
    act(
      "turn",
      ["choose", ["combo-draw", "pot-odds"]],
      "Say you called, and so did the station. The [Qs]: top pair, best kicker, and you've still got the hearts. He bets $70. $186 in the middle.",
      [
        fold("wrong", "You could be ahead, and if you aren't there are nine hearts."),
        call(
          "fine",
          "27% needed and you've got plenty more than that. She comes along cheaply, though.",
        ),
        shove(
          "best",
          "All in. He folds some of what beats a call, and when he doesn't you've got nine hearts.",
        ),
      ],
      "Top pair and the best flush draw together is about as good as a hand gets without being finished. You're ahead of his jacks, you're live against his sets, and both of those are better with all the money in.",
    ),
  ),
  drill(
    "sevens-in-the-middle",
    spot["sevens-second-pair-between"],
    tags(2, "turn", "middle", "single", "normal", ["rec", "station"]),
    act(
      "flop",
      ["choose", ["showdown-value", "multiway"], flop(2)],
      "You opened sevens and got three callers. [Qs 9h 2d], two checks, the button behind. $40.",
      [
        check("best", "Three people and two overcards. See whether anybody wants it."),
        bet("wrong", "$15 gets called by every nine and every queen.", 0.375),
        bet("wrong", "$40 gets called by the same ones, for more.", 1, "pot"),
      ],
      "You win about a fifth of these if it's checked down, and a quarter is your share. Checking is the cheap way to find out if today's one of them.",
    ),
    act(
      "turn",
      ["choose", ["thin-value", "equity-denial"]],
      "It gets checked round. The [3c], two more checks to you. $40.",
      [
        check("fine", "You'll win some. You'll also give every overcard another go."),
        bet("best", "$18. Threes, deuces, ace-high. A queen has had two chances.", 0.45),
        bet("wrong", "$80 is for people with queens.", 2, "huge"),
      ],
      "The button passed on the flop with everyone checking to him. That's the check that tells you something: he's the one who'd have bet a queen.",
    ),
  ),
  drill(
    "king-queen-no-ace",
    spot["king-queen-ace-flop-between"],
    tags(1, "flop", "middle", "single", "normal", ["station", "rec"]),
    number(
      "someone",
      ["read", ["multiway"]],
      "You raised king-queen and it's [Ad 8c 3s] with three callers. Say each of them has an ace or an eight about 40% of the time. How often have all three missed?",
      [22, 4, "%"],
      "0.6 × 0.6 × 0.6 is 22%. So nearly four times in five, at least one of them has a pair and won't fold it to $15.",
    ),
    act(
      "move",
      ["choose", ["c-bet", "multiway"]],
      "The station checks. Two recs behind you. $41.",
      [
        check("best", "King-high, three people, an ace. There's nothing to protect."),
        bet("wrong", "$15 would be fine against one of them.", 0.37),
        bet("wrong", "$40, for when $15 didn't look worried enough.", 1, "pot"),
      ],
      "You're allowed to raise, miss and say nothing. With three callers that's most of the time.",
    ),
  ),
  drill(
    "ace-high-flush-in-the-middle",
    spot["nut-flush-between"],
    tags(1, "turn", "out", "single", "deep", ["whale", "rec"]),
    act(
      "flop",
      ["choose", ["nut-draw", "semi-bluff"], flop(1)],
      "[As 5s] on [Qs 9s 3d]. You raised, three called, the big blind checks. $41, $390 behind.",
      [
        check("fine", "A free card's nice too. You're the one with something to build, though."),
        bet(
          "best",
          "$25. You're a favourite against each of them and you don't care who calls.",
          0.6,
        ),
        bet(
          "wrong",
          "$80 folds the smaller spades, and they're the whole reason to bet.",
          2,
          "huge",
        ),
      ],
      "Deep, with the best draw, against people who call. Start the pot now so there's something in it when the spade comes.",
    ),
    act(
      "turn",
      ["choose", ["value-bet", "nuts"]],
      "Two of them come. The turn's the [7s]. That's it, that's the nuts. $116, and you're first.",
      [
        check("wrong", "Three spades on the board makes everyone shy. Don't join them."),
        bet("fine", "$35 gets looked up by anything. You can ask for more.", 0.3),
        bet(
          "best",
          "$70. A smaller flush, a set, a queen with a spade: they all stay.",
          0.6,
          "bigger",
        ),
      ],
      "$365 behind, so it takes two proper bets to get it in. The whale has a spade or a queen or a feeling. Price it for the feeling.",
    ),
  ),
  drill(
    "jacks-led-into",
    spot["jacks-led-into"],
    tags(2, "flop", "middle", "single", "normal", ["rec"]),
    choice(
      "what",
      ["read", ["donk-bet", "bet-sizing-tell"], flop(1)],
      "You raised jacks over a limp and got three callers. On [9s 7h 3c] the big blind, a rec, bets $25 into $57 before anyone else has moved. What's that likely to be?",
      [
        best(
          "nine",
          "A nine or a pair like eights, and it's nervous",
          "Middling hands bet early so they don't have to think later.",
        ),
        wrong(
          "set",
          "A set or two pair, trying to build a big pot",
          "It can be. Those mostly check to the raiser and wait.",
        ),
        wrong(
          "air",
          "Nothing. He's trying to steal it from everybody",
          "From three people? With $25?",
        ),
      ],
      "Under half the pot, from the front, into the raiser. It's a real pair and it's nervous.",
    ),
    act(
      "move",
      ["choose", ["overpair", "equity-denial"]],
      "The limper folds. It's on you, with the button behind. $82 in the middle.",
      [
        fold("wrong", "You beat every nine, and nines are what he's got."),
        call("fine", "It lets the button in for $25 with ten-eight."),
        raise("best", "To $95. A nine calls, and ten-eight has to pay properly.", 0.65),
      ],
      "You know what he's got and it's worse than yours. Every ten, queen, king and ace makes your life harder, so do it on this card.",
    ),
  ),
  drill(
    "ace-nine-king-turn",
    spot["ace-nine-king-turn"],
    tags(3, "turn", "middle", "single", "normal", ["rec", "station"]),
    act(
      "flop",
      ["choose", ["value-bet", "kicker"], flop(2)],
      "[Ac 9c] on [9d 5s 2h]. The big blind and the raiser both check. $41, and a station behind you.",
      [
        check(
          "wrong",
          "The raiser's given up, she'll call with a five, and you've got the best nine.",
        ),
        bet("best", "$20. Fives, deuces, sixes in the pocket.", 0.5),
        bet("wrong", "$80 is a lot to ask of a five.", 2, "huge"),
      ],
      "The raiser checked into three people, so take over.",
    ),
    act(
      "turn",
      ["choose", ["overcard", "bluff-catcher"]],
      "The station and the big blind call, the raiser's out. The turn's the [Kh], and the big blind bets $60 into $101. She's still behind you.",
      [
        fold("fine", "You've got second pair and someone still to come. It isn't cowardly."),
        call(
          "best",
          "Which king called $20 on nine-five-deuce? He's got a nine, a draw that picked up hearts, or two small pair.",
        ),
        shove("wrong", "$170 with second pair turns a decent call into a bad bluff."),
      ],
      "27% needed. Two pair's in there, and it isn't enough of it. If he bets big again on a blank river, that's when you let it go.",
    ),
  ),
  drill(
    "king-queen-bet-and-raise",
    spot["king-queen-bet-and-raise"],
    tags(1, "flop", "middle", "single", "normal", ["rec", "whale"]),
    pick(
      "raiser",
      ["read", ["check-raise", "multiway"]],
      "You've got [Kc Qd] on [Kh 9h 4s]. The big blind bets $25, and the hijack, a rec, raises to $80 with you and a whale still to act. Which of these does he do that with?",
      [
        yes("sets", "Nines and fours", "The hands that love this flop."),
        yes(
          "two-pair",
          "King-nine",
          "He limped it, he called $14 with it, and he's over the moon.",
        ),
        yes("ace-heart", "[Ah Th]", "Now and then the big draw comes in fast."),
        no("king-ten", "King-ten", "That's a call. He's got a whole table behind him."),
        no("tens", "Tens", "A pair under the king doesn't raise a bettor."),
      ],
      "He raised a man who bet into four people, with two still to come. One pair doesn't feel like doing that.",
    ),
    act(
      "move",
      ["choose", ["domination", "multiway"]],
      "$80 to you, $162 in the middle.",
      [
        fold(
          "best",
          "Second-best kicker, a bet, a raise, and a whale behind who might come along for the ride.",
        ),
        call("wrong", "33% needed. You've got something like 20."),
        shove("wrong", "Nothing worse calls $186."),
      ],
      "You had a good flop. Two people had a better one, and they've said so in the order that costs you least: before you put a chip in.",
    ),
  ),
  drill(
    "nine-high-flush-river",
    spot["nine-high-flush-river"],
    tags(3, "river", "middle", "single", "deep", ["rec", "station"]),
    act(
      "flop",
      ["choose", ["flush-draw", "closing-the-action"], flop(5)],
      "[9h 8h] on [Kh 6h 2c]. You checked, the cutoff bet $20, and two people have called. Now it's you, and you close it. $101.",
      [
        fold("wrong", "17% needed, nine hearts, and nobody can raise."),
        call(
          "best",
          "Good price, last word. It isn't the best flush, so keep your head when it comes.",
        ),
        raise("wrong", "Three people like something and you've got nine-high.", 0.8),
      ],
      "On the way round you were in the middle. By the time it's back to you, you're last. That's worth waiting for.",
    ),
    act(
      "river",
      ["choose", ["reverse-implied-odds", "pot-control"]],
      "The turn's checked by everyone. The river's the [Jh] and the big blind bets $60 into $121. Two people behind you.",
      [
        fold("wrong", "You've made a flush and he bets jacks and kings here too."),
        call("fine", "You beat most of what he's got. He'd have paid more."),
        raise(
          "best",
          "To $230. King-jack, sets and stubborn kings all pay, and the others have to have it to come along.",
          0.7,
        ),
      ],
      "It's checked through on the turn, so nobody's been slow-playing much. A rec who leads the river here has a jack or a king far more often than two bigger hearts. If one of the others re-raises, that's the ace, and you can go.",
    ),
  ),
  drill(
    "tens-under-a-queen",
    spot["tens-under-a-queen"],
    tags(1, "flop", "middle", "single", "normal", ["rec", "station"]),
    act(
      "move",
      ["choose", ["showdown-value", "multiway"]],
      "[Td Ts] on [Qh 7c 3d]. The raiser bets $25 into $41. The station and the big blind are behind you.",
      [
        fold(
          "best",
          "He bets into three people with a queen or better, and she's coming whatever he's got.",
        ),
        call("wrong", "27% needed. Against a queen you've got two outs."),
        raise("wrong", "To find out where you are. You're behind.", 0.8),
      ],
      "One on one it's a call, because he bets plenty of hands that missed. He leaves most of those out when there are three of you.",
    ),
  ),
  drill(
    "ace-jack-paired-turn",
    spot["ace-jack-paired-turn"],
    tags(2, "turn", "middle", "single", "normal", ["station", "rec"]),
    act(
      "flop",
      ["choose", ["value-bet"], flop(2)],
      "Ace-jack on [Jd 8s 4c] after raising a limper. Two checks, the button behind. $57.",
      [
        check("wrong", "Ten-nine and seven-six love a free one."),
        bet("best", "$30. Worse jacks, eights, tens in the pocket.", 0.53),
        bet("wrong", "$115 with one pair into three people.", 2, "huge"),
      ],
      "Best jack, three people who call, a board with something to charge.",
    ),
    act(
      "turn",
      ["choose", ["station", "paired-board"]],
      "The button and the station call. The turn's the [8h], and the station shoves her last $156. $303 out there, the button behind you.",
      [
        fold(
          "best",
          "She calls. That's all she does. She's just put in $156, on the card that pairs the eight.",
        ),
        call("wrong", "34% needed. You've got about half that, and there's still the button."),
      ],
      "From a maniac you'd call and be pleased. From her, a bet is the news. Plenty of what she called the flop with was an eight.",
    ),
  ),
  drill(
    "jack-ten-squeezed",
    spot["jack-ten-squeezed"],
    tags(2, "pre", "middle", "3bet", "short", ["rec", "nit"]),
    act(
      "move",
      ["choose", ["implied-odds", "effective-stack"]],
      "$120 stacks. You called $10 with [Js Ts], the nit on the button made it $45, and the raiser called. $35 more to you, $103 in the middle.",
      [
        fold(
          "best",
          "You'd have $75 left. That isn't much to win with a hand that has to hit big.",
        ),
        call("fine", "25% needed and you've got about 22. Then you have to fold most flops."),
        shove("wrong", "A nit who re-raised two people isn't folding for $75 more."),
      ],
      "Jack-ten suited is a deep-stack hand. With $400 each this is a happy call. At $120 the money's in before a straight can earn anything.",
    ),
  ),
  drill(
    "nines-in-the-small-blind",
    spot["nines-in-the-small-blind"],
    tags(1, "pre", "out", "single", "normal", ["reg", "station"]),
    act(
      "move",
      ["choose", ["3-bet", "blinds"]],
      "It's folded to the button, a reg who raises most of his buttons, and he makes it $8. You've got nines in the small blind with a station behind you.",
      [
        fold("wrong", "Nines are miles ahead of what he opens."),
        call(
          "wrong",
          "She comes along for $6 with anything, and you're first to act against two people.",
        ),
        raise(
          "best",
          "$35. He folds a lot, she mostly lets it go, and nines are good when they don't.",
          { to: 35 },
        ),
      ],
      "The small blind's in the middle even when it doesn't look like it. Calling invites her. Raising asks her to leave.",
    ),
  ),
  run(
    "sixes-four-behind",
    tags(2, "pre", "middle", "single", "deep", ["rec", "station"]),
    "$10 to call, or so you think",
    [
      spot["sixes-four-behind"],
      act(
        "start",
        ["choose", ["set-mining", "implied-odds"]],
        "Under the gun raises to $10. You've got sixes next to him, and four people behind who call a lot and hardly ever raise. $300 each.",
        [
          fold("fine", "Nobody ever went broke folding sixes in the hijack."),
          call(
            "best",
            "The table lets you see flops, and there's $290 behind for when you hit one.",
          ),
          raise("wrong", "$35 makes the hands you beat fold.", { to: 35 }),
        ],
        "The call works when it costs $10. Look at who's left and ask if it will.",
      ),
    ],
    [
      twist(
        "maniac",
        "player",
        "The button's a maniac.",
        [
          changed["sixes-maniac-behind"],
          act(
            "maniac-behind",
            ["choose", ["maniac", "squeeze"]],
            "$10 to you, and he hasn't looked at his cards yet.",
            [
              fold(
                "best",
                "He re-raises more than anyone here, and a raise with a call after it is his favourite thing.",
              ),
              call("fine", "If he only calls, you're in great shape. That's a big if."),
              raise("wrong", "He'll make it $110.", { to: 35 }),
            ],
            "Sixes can pay $10. They can't pay $50.",
          ),
        ],
        "Your cards and the $10 are the same. The real price is set by someone who hasn't acted.",
      ),
      twist(
        "eighty",
        "depth",
        "The quiet button again. Everybody has $80.",
        [
          changed["sixes-eighty-each"],
          act(
            "short",
            ["choose", ["set-mining", "effective-stack"]],
            "$10 to call with $80.",
            [
              fold("best", "Seven times the call behind, for a one-in-eight-and-a-half shot."),
              call("wrong", "Even when you hit, the most he can pay you is $70."),
              shove(
                "wrong",
                "$80 into an early raise and four people. Somebody has a pair, and it's bigger.",
              ),
            ],
            "A small pair is a bet on getting paid. There has to be something to be paid with.",
          ),
        ],
        "How often you hit is the same. The prize is a quarter of what it was.",
      ),
      twist(
        "ace-jack",
        "cards",
        "$300 again, and you've got [Ad Jd].",
        [
          changed["ace-jack-suited-four-behind"],
          act(
            "ace-jack-suited",
            ["choose", ["3-bet", "isolation"]],
            "$10 to you, four behind.",
            [
              fold("wrong", "It's one of the best hands you'll see this hour."),
              call("fine", "You'll have company, and suited it can take it."),
              raise(
                "best",
                "$35. It gets rid of the people behind and it plays well against him.",
                { to: 35 },
              ),
            ],
            "This one would rather not have five people in.",
          ),
        ],
        "Sixes wanted a crowd and ace-jack wants one opponent. Same seat, opposite wishes.",
      ),
    ],
    "In the middle, the price on the table is the lowest it can be. Work out what it might become.",
  ),
  run(
    "king-queen-suited-middle",
    tags(3, "pre", "middle", "single", "deep", ["rec", "station"]),
    "King-queen, a raise and a call",
    [
      spot["king-queen-suited-middle"],
      act(
        "start",
        ["choose", ["squeeze", "linear"]],
        "Under the gun, a rec, makes it $10. A station calls. You've got [Kd Qd] in the cutoff, three people behind.",
        [
          fold("wrong", "It's too good for that, and there's $23 in there."),
          call("fine", "It plays well in position. The button and the blinds can spoil it."),
          raise("best", "$50. Worse kings and queens call, and you've cleared out the back.", {
            to: 50,
          }),
        ],
        "It's on the short list of hands that squeeze: strong enough when they call and better alone than in a crowd.",
      ),
    ],
    [
      twist(
        "nit",
        "player",
        "Under the gun is a nit.",
        [
          changed["king-queen-nit-raises"],
          act(
            "nit-raise",
            ["choose", ["nit", "domination"]],
            "Same $10, same call.",
            [
              fold("fine", "Tidy. You won't miss much."),
              call("best", "Suited, cheap, late. You can flop well and you can get away."),
              raise("wrong", "He folds what you beat and re-raises with the rest.", { to: 50 }),
            ],
            "He's got ace-king, ace-queen and big pairs up there. Don't build a pot against those with king-queen.",
          ),
        ],
        "The squeeze needed worse hands to call it. His don't.",
      ),
      twist(
        "offsuit",
        "cards",
        "The rec's back. Yours aren't suited any more: [Kd Qh].",
        [
          changed["king-queen-offsuit-middle"],
          act(
            "offsuit",
            ["choose", ["multiway", "cold-call"]],
            "$10 to you, three behind.",
            [
              fold(
                "best",
                "One pair is most of what it makes, and one pair does badly in a crowd.",
              ),
              call("fine", "On the button it's a fair call. Here three people still have a say."),
              raise(
                "fine",
                "$50 is all right against a raiser who's loose enough. This one's only ordinary.",
                { to: 50 },
              ),
            ],
            "It's right on the edge, and the edge is where the seat decides.",
          ),
        ],
        "All you lost is the diamonds. That was the part that could win a big pot.",
      ),
    ],
    "The same two ranks squeeze, call or fold. Ask who raised, what calls you, and what you make when you hit.",
  ),
  run(
    "nine-eight-clubs-between",
    tags(2, "flop", "middle", "single", "deep", ["rec", "whale"]),
    "A flush draw with company",
    [
      spot["nine-eight-clubs-between"],
      act(
        "start",
        ["choose", ["flush-draw", "multiway"]],
        "[9c 8c] on [Kc 6c 2h]. The raiser bets $50 into $41. You're next, with a whale on the button and the big blind to come.",
        [
          fold(
            "best",
            "35% needed, about 33% in hand, and two people left who can raise you off it.",
          ),
          call(
            "fine",
            "The whale will often just call, and then it's cheap. You don't know that yet.",
          ),
          raise("wrong", "He bet the pot into three people. He's not folding a king.", 0.8),
        ],
        "It's a little short on paper, and that's before the two things paper leaves out: somebody raising behind you, and a bigger flush.",
      ),
    ],
    [
      twist(
        "last",
        "position",
        "Same people, same bet, but you've got the button. The whale's in the cutoff and he's called.",
        [
          changed["nine-eight-last-to-act"],
          act(
            "on-the-button",
            ["choose", ["pot-odds", "in-position"]],
            "$50 to you, $141 in the middle.",
            [
              fold("wrong", "Now it's 26%, and only the big blind is left."),
              call("best", "His call paid for some of yours, and you know what the price is."),
              raise("wrong", "The whale isn't leaving.", 0.8),
            ],
            "The very same call, except that you got to hear what the whale did first.",
          ),
        ],
        "Your cards and the bet didn't move. What the whale was *going* to do turned into what he did.",
      ),
      twist(
        "ace",
        "cards",
        "Back between them, and you've got [Ac 8c].",
        [
          changed["ace-eight-clubs-between"],
          act(
            "nut-draw",
            ["choose", ["nut-draw", "implied-odds"]],
            "$50 to you, two people behind.",
            [
              fold("wrong", "You'd *like* them to come."),
              call("best", "Any club is the best hand, and the whale pays for clubs."),
              raise(
                "best",
                "To $165. You've got nine clean outs and sometimes an ace, and he does fold now and then.",
                0.8,
              ),
            ],
            "Either one is good. The call keeps the smaller clubs in, and the raise sometimes wins it now.",
          ),
        ],
        "The seat that made nine-eight a fold makes this one better. People behind are a danger to a small draw and customers to a big one.",
      ),
    ],
    "In the middle, draw to the best one or wait for the button.",
  ),
  run(
    "ace-jack-check-to-stabber",
    tags(2, "flop", "middle", "single", "normal", ["reg", "station", "rec"]),
    "Checking to somebody who bets",
    [
      spot["ace-jack-check-to-stabber"],
      act(
        "start",
        ["choose", ["check-raise", "stab"]],
        "You raised [Ac Jc] and three called. [Jd 9s 4h], the big blind checks. The reg on the button bets whenever it's checked to him. $41.",
        [
          check(
            "best",
            "He does the betting, the others show you what they've got, and you still have your turn.",
          ),
          bet("fine", "$20 is a good bet too. She'll pay it with a nine.", 0.5),
          bet("wrong", "$80 and only a better hand stays.", 2, "huge"),
        ],
        "It's close. A check with top pair is only worth it when somebody's going to bet, and you've seen that he does.",
      ),
      flop(1),
    ],
    [
      twist(
        "he-bets",
        "action",
        "Check, check, and he bets $25. The big blind folds. The station's still behind you.",
        [
          spot["ace-jack-check-to-stabber"],
          act(
            "raise-it",
            ["choose", ["check-raise", "value-bet"]],
            "$25 to you, $66 in the middle.",
            [
              fold("wrong", "He bets because it was checked. You've got the best jack."),
              call("fine", "She'll come in behind you with a nine. So will ten-eight."),
              raise("best", "To $100. Jacks and draws pay, and she can't tag along for $25.", 0.82),
            ],
            "You checked so that somebody would put money in. Somebody has.",
          ),
        ],
        "Nothing about your hand changed. You got the bet you were waiting for, so the plan carries on.",
      ),
      twist(
        "eights",
        "cards",
        "Same checks, same $25, and you've got [8c 8d].",
        [
          changed["eights-check-to-stabber"],
          act(
            "eights-facing",
            ["choose", ["showdown-value", "multiway"]],
            "$25 to you, the station behind.",
            [
              fold(
                "best",
                "Two overcards on the board, one person betting, another who never folds.",
              ),
              call("wrong", "He's light sometimes. You'd still be under a nine, with her to come."),
              raise("wrong", "A bluff through a station.", 0.82),
            ],
            "He bets too much and eights still don't have enough. 27% needed, and you're under 20.",
          ),
        ],
        "The check looked the same from across the table. With ace-jack it was a trap and with eights it was goodbye.",
        "last",
      ),
      twist(
        "quiet",
        "player",
        "You've got the ace-jack back, but the button's a second station.",
        [
          changed["ace-jack-quiet-button"],
          act(
            "nobody-bets",
            ["choose", ["value-bet", "station"]],
            "The big blind checks. $41.",
            [
              check("wrong", "Nobody behind you bets. Four people see a free turn."),
              bet("best", "$20. Two stations and a nine-four-jack board.", 0.5),
              bet("wrong", "$80. Even they've got limits.", 2, "huge"),
            ],
            "They call and don't bet. So give them something to call.",
          ),
          flop(1),
        ],
        "The check was about him. Without him it's only a missed bet.",
      ),
    ],
    "Check when somebody behind you will bet, and know before you check what you'll do about it.",
  ),
  run(
    "king-ten-spades-behind",
    tags(2, "flop", "middle", "single", "normal", ["rec", "station"]),
    "King-ten between two people",
    [
      spot["king-ten-spades-behind"],
      act(
        "start",
        ["choose", ["kicker", "multiway"]],
        "[Ks Ts] on [Kh Jc 7d]. The man who raised first in bets $20 into $42. A station's behind you, and the small blind.",
        [
          fold("best", "24% needed and you've got about 21, with two people still to come."),
          call("fine", "It's only $20. It's the $50 on the turn that hurts."),
          raise("wrong", "Ace-king and king-queen are thrilled.", 0.8),
        ],
        "He raised from the front seat and bet into three people. The kings he does that with are mostly better than yours.",
      ),
    ],
    [
      twist(
        "last",
        "position",
        "You've got the button instead. The station was in front of you, and she's folded.",
        [
          changed["king-ten-last-seat"],
          act(
            "last-to-act",
            ["choose", ["in-position", "pot-odds"]],
            "$20 to you, just the small blind left.",
            [
              fold("fine", "Nothing's wrong with letting it go."),
              call("best", "One person gone, you're last from here on, and the price is right."),
              raise("wrong", "Same trouble as before.", 0.8),
            ],
            "You get to see what he does on the turn before you do anything. King-ten can live with that.",
          ),
        ],
        "The kicker's no better. One fewer hand to beat and the last word were worth the few points you were short.",
      ),
      twist(
        "king-queen",
        "cards",
        "Between them again, holding [Ks Qs].",
        [
          changed["king-queen-between"],
          act(
            "better-kicker",
            ["choose", ["kicker", "domination"]],
            "$20 to you, two behind.",
            [
              fold("wrong", "Now only ace-king and the two pairs are ahead."),
              call("best", "You beat king-ten, king-nine and his jacks. Take a turn."),
              raise(
                "best",
                "To $85. She pays with worse, he folds tens and jacks he'd have got there with.",
                0.8,
              ),
            ],
            "Call or raise, both are good now. One rank on the kicker moves you past a whole group of his kings.",
          ),
        ],
        "Same pair, same seat. In the middle it's the *kicker* that buys you a turn card.",
      ),
      twist(
        "small",
        "size",
        "[Ks Ts] once more, and he bets $12.",
        [
          changed["king-ten-small-bet"],
          act(
            "twelve",
            ["choose", ["pot-odds", "bet-sizing-tell"]],
            "$12 to you, $54 in the middle.",
            [
              fold("wrong", "18% needed, and small from a rec leans weaker."),
              call("best", "Cheap, and tens and jacks are more likely than they were."),
              raise(
                "best",
                "To $65. He folds a lot after a bet that small. If he doesn't, slow down: the kings that stay are mostly better than yours.",
                0.8,
              ),
            ],
            "It's a different bet from a different part of his hands.",
          ),
        ],
        "Eight dollars less, and it changed both the price and what he's likely to have.",
      ),
    ],
    "Marginal in the middle is a fold. Give it a better seat, kicker or price and it's a call.",
  ),
  run(
    "eights-and-two-checks",
    tags(2, "flop", "middle", "single", "deep", ["rec"]),
    "Eights, and what the raiser does",
    [
      spot["eights-and-a-reraise"],
      act(
        "start",
        ["choose", ["thin-value", "equity-denial"]],
        "You called with eights. On [9d 5d 2s] the big blind and the *raiser* both check. One person's behind you. $41.",
        [
          check("fine", "You'll often get another free look."),
          bet("best", "$20. The raiser mostly has ace-high, and fives and diamonds can pay.", 0.5),
          bet("wrong", "$80. What does that fold that you're behind?", 2, "huge"),
        ],
        "His check is the news. A big pair bets that flop, so he's got two overcards most of the time, and they've got six outs each time you let them look.",
      ),
    ],
    [
      twist(
        "he-bets",
        "action",
        "He doesn't check. He bets $25.",
        [
          changed["eights-with-a-bet"],
          act(
            "facing",
            ["choose", ["overpair", "multiway"]],
            "$25 to you with two people still to act.",
            [
              fold(
                "best",
                "First seat, three opponents, and he bets. That's a pair bigger than yours.",
              ),
              call("wrong", "27% needed. Against tens and up you've got two outs."),
              raise("wrong", "Eights, as a bluff, into aces.", 0.8),
            ],
            "Ace-king that missed usually checks into three people. Tens, jacks and queens don't.",
          ),
        ],
        "From a bet to a fold, and the only thing that changed is whether he tapped the table.",
      ),
      twist(
        "lower",
        "board",
        "Back to two checks, on [6d 5d 2s].",
        [
          changed["eights-low-board"],
          act(
            "overpair",
            ["choose", ["overpair", "value-bet"]],
            "Now eights are over the board. $41.",
            [
              check(
                "wrong",
                "Every nine and up is an overcard, and they're all queuing to see one.",
              ),
              bet("best", "$20. Sixes, fives, sevens, diamonds.", 0.5),
              shove("wrong", "$290 into $41."),
            ],
            "Same bet, better reasons.",
          ),
        ],
        "The size stayed. On the nine-high board it was mostly to make overcards pay. Here worse *pairs* pay too.",
      ),
    ],
    "In the middle, half your information comes from the person who just acted. Use it before you look at your cards again.",
  ),
  run(
    "ace-ten-diamonds-opens",
    tags(2, "flop", "middle", "single", "normal", ["rec", "station"]),
    "A big draw, three behind or a maniac",
    [
      spot["ace-ten-diamonds-opens"],
      act(
        "start",
        ["choose", ["nut-draw", "semi-bluff"]],
        "You raised [Ad Td] and it's [Jd 6d 2s]. The station in the big blind checks. Two recs behind. $41.",
        [
          check("fine", "Somebody might bet and let you raise. These two don't do it often."),
          bet("best", "$20. Sometimes they all go, and if they don't you're happy.", 0.5),
          bet("wrong", "$80 folds the smaller diamonds.", 2, "huge"),
        ],
        "The best draw and the lead. Nobody behind you is likely to bet for you, so build it yourself.",
      ),
    ],
    [
      twist(
        "maniac",
        "player",
        "The button's a maniac.",
        [
          changed["ace-ten-diamonds-maniac"],
          act(
            "let-him",
            ["choose", ["check-raise", "maniac"]],
            "The big blind checks. $41.",
            [
              check(
                "best",
                "He fires at almost anything. Then you've got a raise with two ways to win.",
              ),
              bet("fine", "$20 is all right. He raises a lot, and you'll have to call that.", 0.5),
              shove("wrong", "$190 with ace-high into $41."),
            ],
            "A draw is at its best when somebody else has put dead money in first.",
          ),
        ],
        "The hand and the board are the same. The bet you want is still coming. He'll be the one making it.",
      ),
      twist(
        "little-diamonds",
        "cards",
        "The two recs again, and you've got [8d 7d].",
        [
          changed["eight-seven-diamonds-opens"],
          act(
            "small-draw",
            ["choose", ["flush-draw", "reverse-implied-odds"]],
            "The big blind checks. $41.",
            [
              check("best", "You want a cheap card with this, and the pot small when it comes."),
              bet("fine", "$20 can work when they've all missed. One of them's a station.", 0.5),
              bet("wrong", "$40. Now a bigger diamond has a reason to stay.", 1, "pot"),
            ],
            "Three callers call with plenty of diamonds, and most of theirs are bigger.",
          ),
        ],
        "Nine outs either way. With the ace, company pays you. With the eight, company beats you.",
      ),
    ],
    "The better the draw, the more people you want along. The worse it is, the less you want in the middle.",
  ),
  drill(
    "paint-the-bet-into-three",
    undefined,
    tags(2, "flop", "middle", "single", "normal", ["rec"]),
    paint(
      "range",
      ["read", ["value-target", "range"]],
      "A rec raises first in, three people call, and the flop's [Qh 7c 2d]. He bets $30 into $41 with all of you still to act. He gives up on ace-king when he's got company. Paint what he bets.",
      {
        must: "KK+, QQ, 77, AQ, KQs",
        not: "33-66, A2s-A6s, JTs, T9s, 98s, 87s, KJ",
        dead: "Qh 7c 2d",
      },
      "A queen with a good kicker, big pairs and a couple of sets. Tens and jacks are left open, since some people bet those out of nerves. If you're next to act with a pair of nines, this grid is why you fold.",
    ),
  ),
  run(
    "ace-five-between",
    tags(2, "pre", "middle", "single", "deep", ["rec", "station"]),
    "A cheap flop that might not be",
    [
      spot["ace-five-raise-and-call"],
      act(
        "start",
        ["choose", ["cold-call", "implied-odds"]],
        "$10 from under the gun, the station calls, and you've got [Ah 5h] in the cutoff. $300 each. The button's a rec who hardly re-raises.",
        [
          fold("fine", "Nothing wrong with it. You'll get better seats."),
          call("best", "It makes the best flush, and there'll be people around to pay it."),
          raise("wrong", "$50, and a station who doesn't fold.", { to: 50 }),
        ],
        "Deep, two already in, a hand that wants a crowd. The three behind you are the risk, and they're quiet.",
      ),
    ],
    [
      twist(
        "raised-behind",
        "action",
        "You call, and the button makes it $60. The first raiser calls and the station folds.",
        [
          changed["ace-five-raised-behind"],
          act(
            "sixty",
            ["choose", ["3-bet", "implied-odds"]],
            "$50 more to you, $143 in the middle.",
            [
              fold(
                "best",
                "The button's got a big hand, and $240 isn't enough behind for a flush that comes one time in sixteen by the river.",
              ),
              call("wrong", "26% needed. You've got about 23, and an ace on the flop is a trap."),
              raise("wrong", "Ace-five, against someone who hardly ever does this.", { to: 170 }),
            ],
            "You called $10 for a $10 flop. It isn't one any more, and the $10's gone.",
          ),
        ],
        "The hand's as good as it was. The ticket went up five times and a big pair turned up.",
      ),
      twist(
        "eighty",
        "depth",
        "Back to the $10, and everybody sat down with $80.",
        [
          changed["ace-five-eighty"],
          act(
            "short",
            ["choose", ["effective-stack", "implied-odds"]],
            "$10 to call, $80 stacks.",
            [
              fold(
                "best",
                "$70 behind. When the flush comes there's hardly anything to win with it.",
              ),
              call("fine", "Two in already, so it isn't dreadful. It's just thin."),
              raise("wrong", "Then you've got $30 left and a five.", { to: 50 }),
            ],
            "Suited aces are bought on credit against big stacks. There's no credit here.",
          ),
        ],
        "The price and the cards are the same. What went is what you'd win.",
      ),
    ],
    "A suited ace needs a cheap price, money behind, and nobody after you who raises. Lose one and it's a fold.",
  ),
  drill(
    "one-of-three-wakes-up",
    undefined,
    tags(1, "pre", "middle", "single", "normal", []),
    number(
      "wake-up",
      ["predict", ["cold-call", "squeeze"]],
      "You're thinking of calling a raise with three people behind you. Say each of them re-raises 8% of the time. How often does your cheap call stop being cheap?",
      [22, 4, "%"],
      "0.92 × 0.92 × 0.92 is 78%, so somebody raises 22% of the time. On the button, with two quiet blinds, it's nearer 15%. It's a small tax, and it's why hands on the edge want the later seat.",
    ),
  ),
  drill(
    "what-calls-in-the-middle",
    undefined,
    tags(2, "flop", "middle", "single", "normal", ["rec"]),
    sort(
      "hands",
      ["choose", ["multiway", "nut-draw"]],
      "[Qh 8h 5c]. The raiser bets $25 into $41, you're next, and two people are behind you. Which of your hands do what?",
      { raise: "Raise", call: "Call", fold: "Fold" },
      [
        item(
          "eights",
          "[8c 8d]",
          "raise",
          undefined,
          "Charge the hearts before anyone gets a bargain.",
        ),
        item("queen-eight", "[Qd 8s]", "raise", undefined, "Two pair on a board with draws."),
        item("ace-hearts", "[Ah 4h]", "call", undefined, "Bring people along."),
        item(
          "king-queen",
          "[Kc Qs]",
          "call",
          undefined,
          "Good enough for one bet. See what the others do.",
        ),
        item(
          "queen-nine",
          "[Qc 9c]",
          "fold",
          undefined,
          "Top pair, poor kicker, three people to worry about.",
        ),
        item(
          "nines",
          "[9s 9d]",
          "fold",
          undefined,
          "Last to act you'd have a think. Here you don't have to.",
        ),
        item(
          "jack-ten",
          "[Jc Ts]",
          "fold",
          undefined,
          "A gutshot, and you don't know the price yet.",
        ),
      ],
      "Raise what wants fewer people. Call with what wants more, or can stand a raise behind. The hands that are *just about* good enough are the ones to drop in this seat.",
    ),
  ),
  drill(
    "who-makes-you-fold",
    undefined,
    tags(1, "pre", "middle", "single", "deep", []),
    pick(
      "behind",
      ["read", ["cold-call", "read"]],
      "There's a raise to $10 and you'd like to call with [7c 7h]. $300 stacks. Which of these behind you would change your mind?",
      [
        yes(
          "squeezer",
          "A reg on the button who's re-raised twice this hour",
          "Each time over a raise and a call. That's you.",
        ),
        yes(
          "short",
          "Someone with $45 who's been shoving",
          "$10 becomes $45, and it won't be paid back by a set.",
        ),
        no(
          "station",
          "A station in the big blind",
          "She calls. You want her there when a seven comes.",
        ),
        no(
          "nit",
          "A nit in the small blind",
          "He re-raises about once a night, and you'll believe him.",
        ),
        no("whale", "A whale in the cutoff", "More money in the middle, and he pays off sets."),
      ],
      "Callers behind you are good for a small pair, and raisers aren't. Look for the second kind before the chips leave your hand.",
    ),
  ),
  drill(
    "say-it-from-the-middle",
    spot["ace-jack-check-to-stabber"],
    tags(3, "flop", "middle", "single", "normal", ["reg", "station", "rec"]),
    say(
      "plan",
      ["goal", ["line", "check-raise"], flop(1)],
      "Ace-jack on [Jd 9s 4h], in the middle, with a station and then a reg who bets when it's checked to him. Before you tap the table, say what you'll do if he bets, if she bets, and if nobody does.",
      [
        "He bets: raise, because he does it with a lot of nothing",
        "She bets: slow down, because she doesn't do it with nothing. Call at most",
        "Nobody bets: bet the turn yourself",
        "Know which cards spoil it: a queen, a ten, an eight",
      ],
      "If the reg bets I make it $100. If the *station* bets I call once and get worried, because she never bets. If it's checked round I bet about half the pot on any turn that isn't horrible. A ten or a queen and I go a lot slower.",
      "Same check, three answers, and all of them ready before anyone's acted. That's what the middle seat asks for.",
    ),
  ),
];

/** Nobody raised, or you did it over people who limped: the free look, the crowd, and what comes next. */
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
  size,
  sort,
  tags,
  turn,
  twist,
  wrong,
  yes,
} from "./kit";

const spot = hands({
  "free-jack-four": {
    stack: 300,
    hero: "BB",
    cards: "Jc 4d",
    villains: { UTG: { type: "rec" }, HJ: { type: "rec" }, SB: { type: "rec" } },
    line: {
      pre: "UTG call, HJ call, SB call",
      flop: { cards: "Js 9h 4c", acts: "SB check, BB bet 8, UTG call, HJ call, SB fold" },
      turn: { card: "Td", acts: "BB bet 20, UTG call, HJ raise 120" },
    },
  },
  "free-eight-three": {
    stack: 100,
    hero: "BB",
    cards: "8s 3s",
    villains: {
      UTG: { type: "rec" },
      CO: { type: "station" },
      BTN: { type: "rec" },
      SB: { type: "rec" },
    },
    line: {
      pre: "UTG call, CO call, BTN call, SB call",
      flop: { cards: "8d 6c 2h", acts: "SB check, BB bet 7, UTG call, CO call, BTN fold, SB fold" },
      turn: { card: "Kc", acts: "BB check, UTG bet 30, CO call" },
    },
  },
  "sixes-along-for-two": {
    hero: "BTN",
    cards: "6d 6c",
    villains: {
      UTG: { type: "rec" },
      HJ: { type: "station" },
      CO: { type: "rec" },
      BB: { type: "rec" },
    },
    line: {
      pre: "UTG call, HJ call, CO call, BTN call, SB fold",
      flop: {
        cards: "Ks 8h 6s",
        acts: "BB check, UTG bet 8, HJ call, CO fold, BTN raise 40, BB fold, UTG call, HJ call",
      },
      turn: { card: "Qs", acts: "UTG check, HJ bet 60" },
    },
  },
  "queen-high-flush-limped": {
    hero: "BTN",
    cards: "Qh 8h",
    villains: { HJ: { type: "rec" }, CO: { type: "rec" }, BB: { type: "station" } },
    line: {
      pre: "HJ call, CO call, BTN call, SB fold",
      flop: {
        cards: "Kh 7h 2h",
        acts: "BB check, HJ bet 8, CO call, BTN raise 30, BB fold, HJ call, CO call",
      },
      turn: { card: "4c", acts: "HJ check, CO check, BTN bet 60, HJ call, CO fold" },
      river: { card: "9h", acts: "HJ allin" },
    },
  },
  "king-ten-free": {
    stack: 100,
    hero: "BB",
    cards: "Ks Td",
    villains: { UTG: { type: "rec" }, HJ: { type: "rec" }, BTN: { type: "station" } },
    line: {
      pre: "UTG call, HJ call, BTN call, SB fold",
      flop: { cards: "Kh 7c 4d", acts: "BB bet 8, UTG call, HJ fold, BTN call" },
      turn: { card: "7s", acts: "BB check, UTG check, BTN check" },
      river: { card: "Jd", acts: "" },
    },
  },
  "ace-six-limped": {
    hero: "BTN",
    cards: "Ad 6d",
    villains: {
      HJ: { type: "rec" },
      CO: { type: "rec" },
      SB: { type: "rec" },
      BB: { type: "rec" },
    },
    line: {
      pre: "HJ call, CO call, BTN call, SB call",
      flop: {
        cards: "Ac 9s 5h",
        acts: "SB check, BB check, HJ bet 8, CO call, BTN call, SB fold, BB fold",
      },
      turn: { card: "Kd", acts: "HJ bet 25, CO call, BTN call" },
      river: { card: "8c", acts: "HJ bet 80, CO fold" },
    },
  },
  "aces-small-blind": {
    hero: "SB",
    cards: "As Ac",
    villains: { UTG: { type: "rec" }, HJ: { type: "station" }, CO: { type: "rec" } },
    line: {
      pre: "UTG call, HJ call, CO call, BTN fold, SB raise 22, BB fold, UTG call, HJ call, CO fold",
      flop: { cards: "8d 7d 3c", acts: "SB bet 45, UTG call, HJ call" },
      turn: { card: "2s", acts: "" },
    },
  },
  "ace-queen-everyone-came": {
    hero: "HJ",
    cards: "Ac Qs",
    villains: {
      UTG: { type: "rec" },
      CO: { type: "rec" },
      BTN: { type: "rec" },
      BB: { type: "station" },
    },
    line: {
      pre: "UTG call, HJ raise 14, CO call, BTN call, SB fold, BB call, UTG call",
      flop: {
        cards: "Td 8d 5s",
        acts: "BB check, UTG check, HJ check, CO bet 35, BTN call, BB fold, UTG fold",
      },
    },
  },
  "ace-king-limp-raised": {
    hero: "CO",
    cards: "As Kd",
    villains: { HJ: { type: "rec" }, BTN: { type: "rec" } },
    line: { pre: "HJ call, CO raise 14, BTN fold, SB fold, BB fold, HJ raise 60" },
  },
  "queen-jack-two-stations": {
    hero: "BTN",
    cards: "Qs Js",
    villains: { HJ: { type: "station" }, CO: { type: "station" } },
    line: {
      pre: "HJ call, CO call, BTN raise 16, SB fold, BB fold, HJ call, CO call",
      flop: { cards: "Ah 8c 5d", acts: "HJ check, CO check, BTN check" },
      turn: { card: "Qd", acts: "HJ check, CO check, BTN bet 25, HJ call, CO call" },
      river: { card: "Kc", acts: "HJ check, CO check" },
    },
  },
  "five-three-trips": {
    hero: "BB",
    cards: "5d 3d",
    villains: { UTG: { type: "rec" }, HJ: { type: "station" }, CO: { type: "rec" } },
    line: {
      pre: "UTG call, HJ call, CO call, SB fold",
      flop: { cards: "5h 5c Qs", acts: "BB bet 8, UTG call, HJ call, CO fold" },
      turn: { card: "Kd", acts: "BB bet 20, UTG raise 80, HJ fold" },
    },
  },
  "nine-eight-to-the-river": {
    hero: "BTN",
    cards: "9h 8h",
    villains: { UTG: { type: "rec" }, HJ: { type: "station" }, BB: { type: "rec" } },
    line: {
      pre: "UTG call, HJ call, BTN call, SB fold",
      flop: { cards: "7d 6s 2h", acts: "BB check, UTG bet 8, HJ call, BTN call, BB fold" },
      turn: { card: "Kc", acts: "UTG bet 25, HJ call, BTN call" },
      river: { card: "5c", acts: "UTG bet 40, HJ call" },
    },
  },
  "king-eight-for-a-dollar": {
    hero: "SB",
    cards: "Kc 8d",
    villains: {
      UTG: { type: "station" },
      CO: { type: "rec" },
      BTN: { type: "rec" },
      BB: { type: "rec" },
    },
    line: {
      pre: "UTG call, CO call, BTN call, SB call",
      flop: { cards: "Kd Qh 8s", acts: "SB bet 8, BB fold, UTG call, CO call, BTN fold" },
      turn: { card: "Js", acts: "SB check, UTG check, CO bet 30" },
    },
  },
  "queens-over-four-limps": {
    hero: "BB",
    cards: "Qh Qd",
    villains: {
      UTG: { type: "rec" },
      HJ: { type: "rec" },
      CO: { type: "station" },
      SB: { type: "rec" },
    },
    line: {
      pre: "UTG call, HJ call, CO call, BTN fold, SB call, BB raise 24, UTG call, HJ call, CO call, SB fold",
      flop: { cards: "Ad 8s 3c", acts: "BB check, UTG check, HJ bet 60, CO call" },
    },
  },
  "ten-seven-second-pair": {
    stack: 300,
    hero: "BB",
    cards: "Tc 7c",
    villains: { UTG: { type: "rec" }, CO: { type: "rec" }, SB: { type: "rec" } },
    line: {
      pre: "UTG call, CO call, SB call",
      flop: { cards: "Qd Ts 4h", acts: "SB check, BB check, UTG check, CO check" },
      turn: { card: "7d", acts: "SB check, BB bet 8, UTG call, CO call, SB fold" },
      river: { card: "2s", acts: "" },
    },
  },
  "fours-and-a-raise": {
    hero: "BTN",
    cards: "4c 4h",
    villains: { UTG: { type: "rec" }, HJ: { type: "station" }, BB: { type: "rec" } },
    line: { pre: "UTG call, HJ call, BTN call, SB fold, BB raise 16, UTG call, HJ call" },
  },
  "king-jack-one-limper": {
    stack: 300,
    hero: "CO",
    cards: "Ks Jd",
    villains: { HJ: { type: "whale" }, BTN: { type: "rec" }, BB: { type: "rec" } },
    line: { pre: "HJ call" },
  },
  "ten-nine-free-draw": {
    hero: "BB",
    cards: "Td 9d",
    villains: { UTG: { type: "rec" }, HJ: { type: "rec" }, SB: { type: "rec" } },
    line: {
      pre: "UTG call, HJ call, SB call",
      flop: { cards: "Qs Jc 3d", acts: "SB check, BB check, UTG bet 8, HJ call, SB fold" },
    },
  },
  "threes-in-a-tiny-pot": {
    hero: "BB",
    cards: "3c 3h",
    villains: { HJ: { type: "rec" }, CO: { type: "station" }, SB: { type: "rec" } },
    line: {
      pre: "HJ call, CO call, SB call",
      flop: { cards: "Kd 9c 3s", acts: "SB check" },
    },
  },
  "queens-limp-raised": {
    hero: "BTN",
    cards: "Qh Qs",
    villains: { UTG: { type: "rec" }, BB: { type: "rec" } },
    line: { pre: "UTG call, BTN raise 14, SB fold, BB fold, UTG raise 55" },
  },
  "jack-ten-no-raise": {
    stack: 300,
    hero: "BB",
    cards: "Jd Ts",
    villains: { UTG: { type: "rec" }, HJ: { type: "rec" }, BTN: { type: "rec" } },
    line: {
      pre: "UTG call, HJ call, BTN call, SB fold",
      flop: { cards: "Jc 7d 3s", acts: "" },
    },
  },
  "six-four-bottom-two": {
    hero: "BB",
    cards: "6h 4h",
    villains: { UTG: { type: "rec" }, CO: { type: "rec" }, BTN: { type: "station" } },
    line: {
      pre: "UTG call, CO call, BTN call, SB fold",
      flop: { cards: "Ks 6c 4d", acts: "BB bet 9, UTG call, CO fold, BTN call" },
      turn: { card: "Th", acts: "" },
    },
  },
  "queen-nine-huge-bet": {
    stack: 100,
    hero: "BTN",
    cards: "Qc 9c",
    villains: { UTG: { type: "rec" }, CO: { type: "rec" }, BB: { type: "rec" } },
    line: {
      pre: "UTG call, CO call, BTN call, SB fold",
      flop: { cards: "Qh 8d 3s", acts: "BB check, UTG bet 30, CO call" },
    },
  },
  "ace-four-free": {
    hero: "BB",
    cards: "Ac 4s",
    villains: {
      UTG: { type: "rec" },
      HJ: { type: "rec" },
      BTN: { type: "rec" },
      SB: { type: "rec" },
    },
    line: {
      pre: "UTG call, HJ call, BTN call, SB call",
      flop: {
        cards: "Ad 9h 6d",
        acts: "SB check, BB check, UTG bet 8, HJ call, BTN fold, SB fold",
      },
    },
  },
  "ace-ten-one-came": {
    hero: "CO",
    cards: "Ad Td",
    villains: { HJ: { type: "rec" }, BTN: { type: "rec" }, BB: { type: "rec" } },
    line: {
      pre: "HJ call, CO raise 14, HJ call",
      flop: { cards: "Tc 8h 4s", acts: "HJ check" },
    },
  },
  "ace-eight-small-blind": {
    hero: "SB",
    cards: "As 8d",
    villains: { CO: { type: "station" }, BB: { type: "rec" } },
    line: { pre: "CO call, BTN fold" },
  },
  "eight-seven-and-the-button": {
    stack: 300,
    hero: "CO",
    cards: "8s 7s",
    villains: { UTG: { type: "rec" }, HJ: { type: "station" }, BTN: { type: "rec" } },
    line: { pre: "UTG call, HJ call" },
  },
  "ace-ten-big-blind": {
    hero: "BB",
    cards: "Ah Td",
    villains: { UTG: { type: "rec" }, CO: { type: "rec" }, BTN: { type: "station" } },
    line: { pre: "UTG call, CO call, BTN call, SB fold" },
  },
  "king-jack-river-raise": {
    hero: "BTN",
    cards: "Kd Jd",
    villains: { UTG: { type: "rec" }, HJ: { type: "station" }, BB: { type: "rec" } },
    line: {
      pre: "UTG call, HJ call, BTN call, SB fold",
      flop: {
        cards: "Kh 8c 3d",
        acts: "BB check, UTG check, HJ check, BTN bet 8, BB fold, UTG call, HJ call",
      },
      turn: { card: "5s", acts: "UTG check, HJ check, BTN bet 20, UTG call, HJ call" },
      river: { card: "Tc", acts: "UTG check, HJ check, BTN bet 35, UTG fold, HJ raise 120" },
    },
  },
  "fives-that-missed": {
    stack: 300,
    hero: "CO",
    cards: "5d 5s",
    villains: { UTG: { type: "rec" }, HJ: { type: "rec" }, BB: { type: "station" } },
    line: {
      pre: "UTG call, HJ call, CO call, BTN fold, SB fold",
      flop: { cards: "Qc Tc 8h", acts: "BB check, UTG bet 7, HJ call" },
    },
  },
  "ace-queen-blind-wakes-up": {
    hero: "BTN",
    cards: "Ad Qh",
    villains: { UTG: { type: "rec" }, CO: { type: "rec" }, BB: { type: "nit" } },
    line: { pre: "UTG call, CO call, BTN raise 16, SB fold, BB raise 55, UTG fold, CO fold" },
  },
  "pocket-eights-limped-flop": {
    stack: 300,
    hero: "CO",
    cards: "8c 8d",
    villains: {
      UTG: { type: "rec" },
      HJ: { type: "rec" },
      BTN: { type: "rec" },
      BB: { type: "rec" },
    },
    line: {
      pre: "UTG call, HJ call, CO raise 16, BTN call, SB fold, BB fold, UTG call, HJ call",
      flop: { cards: "Jd 9d 6s", acts: "UTG check, HJ check" },
    },
  },
  "jack-nine-board-pairs-twice": {
    hero: "CO",
    cards: "Jh 9h",
    villains: { UTG: { type: "rec" }, HJ: { type: "station" }, BB: { type: "rec" } },
    line: {
      pre: "UTG call, HJ call, CO call, BTN fold, SB fold",
      flop: {
        cards: "Ts 8c 7d",
        acts: "BB check, UTG bet 8, HJ call, CO raise 40, BB fold, UTG call, HJ call",
      },
      turn: { card: "Tc", acts: "UTG check, HJ check, CO bet 60, UTG call, HJ fold" },
      river: { card: "7h", acts: "UTG allin" },
    },
  },
  "ace-jack-suited-limped-pot": {
    hero: "BTN",
    cards: "Ah Jh",
    villains: { UTG: { type: "rec" }, HJ: { type: "whale" }, BB: { type: "rec" } },
    line: {
      pre: "UTG call, HJ call, BTN raise 16, SB fold, BB call, UTG call, HJ call",
      flop: {
        cards: "Jc 5h 2d",
        acts: "BB check, UTG check, HJ bet 20, BTN raise 75, BB fold, UTG call, HJ call",
      },
      turn: { card: "9h", acts: "UTG check, HJ check" },
    },
  },
  "ten-nine-second-pair-free": {
    stack: 100,
    hero: "BB",
    cards: "Tc 9d",
    villains: { UTG: { type: "rec" }, HJ: { type: "rec" }, CO: { type: "rec" } },
    line: {
      pre: "UTG call, HJ call, CO call, SB fold",
      flop: { cards: "Kh 9s 4c", acts: "BB check, UTG check, HJ bet 7, CO fold" },
    },
  },
  "nine-eight-limped-and-raised": {
    hero: "HJ",
    cards: "9s 8s",
    villains: { UTG: { type: "rec" }, BTN: { type: "rec" }, BB: { type: "station" } },
    line: { pre: "UTG call, HJ call, CO fold, BTN raise 20, SB fold, BB call, UTG call" },
  },
  "ace-jack-missed-over-limps": {
    hero: "CO",
    cards: "Ah Js",
    villains: { UTG: { type: "rec" }, HJ: { type: "station" }, BB: { type: "rec" } },
    line: {
      pre: "UTG call, HJ call, CO raise 16, BTN fold, SB fold, BB call, UTG call, HJ call",
      flop: { cards: "Ks Td 6c", acts: "BB check, UTG check, HJ bet 35" },
    },
  },
});

const changed = {
  "fours-raised-big": change(spot["fours-and-a-raise"], "fours-raised-big", {
    line: { pre: "UTG call, HJ call, BTN call, SB fold, BB raise 45, UTG call, HJ call" },
  }),
  "fours-seventy-each": change(spot["fours-and-a-raise"], "fours-seventy-each", { stack: 70 }),
  "king-jack-nit-limps": change(spot["king-jack-one-limper"], "king-jack-nit-limps", {
    villains: { HJ: { type: "nit" } },
  }),
  "king-jack-three-limpers": change(spot["king-jack-one-limper"], "king-jack-three-limpers", {
    players: 8,
    villains: { UTG: { type: "rec" }, LJ: { type: "rec" } },
    line: { pre: "UTG call, LJ call, HJ call" },
  }),
  "queens-nit-limp-raise": change(spot["queens-limp-raised"], "queens-nit-limp-raise", {
    villains: { UTG: { type: "nit" } },
  }),
  "queens-maniac-limp-raise": change(spot["queens-limp-raised"], "queens-maniac-limp-raise", {
    villains: { UTG: { type: "maniac" } },
  }),
  "jack-ten-raised-pot": change(spot["jack-ten-no-raise"], "jack-ten-raised-pot", {
    line: {
      pre: "UTG raise 10, HJ call, BTN call, SB fold, BB call",
      flop: { cards: "Jc 7d 3s", acts: "BB check, UTG bet 35, HJ call, BTN fold" },
    },
  }),
  "jack-ten-led-and-raised": change(spot["jack-ten-no-raise"], "jack-ten-led-and-raised", {
    line: { flop: { cards: "Jc 7d 3s", acts: "BB bet 8, UTG raise 35, HJ call, BTN fold" } },
  }),
  "six-four-king-turn": change(spot["six-four-bottom-two"], "six-four-king-turn", {
    line: { turn: { card: "Kd", acts: "" } },
  }),
  "six-four-five-turn": change(spot["six-four-bottom-two"], "six-four-five-turn", {
    line: { turn: { card: "5s", acts: "" } },
  }),
  "queen-nine-maniac-bets": change(spot["queen-nine-huge-bet"], "queen-nine-maniac-bets", {
    villains: { UTG: { type: "maniac" } },
  }),
  "queen-nine-small-bet": change(spot["queen-nine-huge-bet"], "queen-nine-small-bet", {
    line: { flop: { cards: "Qh 8d 3s", acts: "BB check, UTG bet 7, CO call" } },
  }),
  "ace-nine-free": change(spot["ace-four-free"], "ace-nine-free", { cards: "Ac 9s" }),
  "diamonds-free": change(spot["ace-four-free"], "diamonds-free", { cards: "5d 4d" }),
  "ace-ten-three-came": change(spot["ace-ten-one-came"], "ace-ten-three-came", {
    line: {
      pre: "HJ call, CO raise 14, BTN call, BB call, HJ call",
      flop: { cards: "Tc 8h 4s", acts: "BB check, HJ check" },
    },
  }),
  "ten-nine-raised": change(spot["ten-nine-free-draw"], "ten-nine-raised", {
    line: {
      flop: { cards: "Qs Jc 3d", acts: "SB check, BB check, UTG bet 8, HJ raise 40, SB fold" },
    },
  }),
  "ten-nine-hearts-board": change(spot["ten-nine-free-draw"], "ten-nine-hearts-board", {
    line: { flop: { cards: "Qh Jh 3h", acts: "SB check, BB check, UTG bet 8, HJ call, SB fold" } },
  }),
  "queens-small-blind": change(spot["ace-eight-small-blind"], "queens-small-blind", {
    cards: "Qc Qd",
  }),
  "ace-eight-button": change(spot["ace-eight-small-blind"], "ace-eight-button", {
    hero: "BTN",
    line: { pre: "CO call" },
  }),
  "eight-seven-maniac-behind": change(
    spot["eight-seven-and-the-button"],
    "eight-seven-maniac-behind",
    { villains: { BTN: { type: "maniac" } } },
  ),
  "aces-maniac-behind": change(spot["eight-seven-and-the-button"], "aces-maniac-behind", {
    cards: "As Ah",
    villains: { BTN: { type: "maniac" } },
  }),
  "ace-king-missed-three-came": change(spot["ace-ten-one-came"], "ace-king-missed-three-came", {
    cards: "Ad Kd",
    line: {
      pre: "HJ call, CO raise 14, BTN call, BB call, HJ call",
      flop: { cards: "Tc 8h 4s", acts: "BB check, HJ check" },
    },
  }),
  "ten-nine-with-a-caller": change(spot["ten-nine-second-pair-free"], "ten-nine-with-a-caller", {
    line: { flop: { cards: "Kh 9s 4c", acts: "BB check, UTG check, HJ bet 7, CO call" } },
  }),
  "ten-nine-big-bet": change(spot["ten-nine-second-pair-free"], "ten-nine-big-bet", {
    line: { flop: { cards: "Kh 9s 4c", acts: "BB check, UTG check, HJ bet 20, CO fold" } },
  }),
  "nine-eight-nobody-calls": change(
    spot["nine-eight-limped-and-raised"],
    "nine-eight-nobody-calls",
    { line: { pre: "UTG call, HJ call, CO fold, BTN raise 20, SB fold, BB fold, UTG fold" } },
  ),
  "ace-eight-limped-and-raised": change(
    spot["nine-eight-limped-and-raised"],
    "ace-eight-limped-and-raised",
    { cards: "As 8c" },
  ),
};
export const LIMPED: DrillItem[] = [
  drill(
    "free-jack-four",
    spot["free-jack-four"],
    tags(2, "turn", "out", "limped", "deep", ["rec"]),
    act(
      "flop",
      ["choose", ["fast-play", "multiway"], flop(1)],
      "Jack-four in the big blind for nothing, and it comes [Js 9h 4c]. $8 in the middle. The small blind checks.",
      [
        check("wrong", "Nobody raised, so nobody feels they ought to bet this for you."),
        bet("best", "$8. Jacks, nines and ten-eight all pay it.", 1),
        bet("wrong", "$40 into $8. Even the jacks get suspicious.", 5, "huge"),
      ],
      "Two pair nobody would put you on, on a board where the next card can spoil it. Bet the pot. It's eight dollars.",
    ),
    pick(
      "ten",
      ["predict", ["scare-card", "runout"], flop(5)],
      "Two of them call. Which of these turns would you *least* like to see?",
      [
        yes(
          "ten",
          "[Td]",
          "King-queen and queen-eight fill in, and every jack-ten and ten-nine passes you.",
        ),
        yes("nine", "[9c]", "It pairs the board and your fours stop counting."),
        yes("queen", "[Qd]", "Ten-eight and king-ten are there now."),
        no("deuce", "[2d]", "Lovely. Bet again."),
        no("jack", "[Jd]", "That's a full house, and it's yours."),
      ],
      "Small two pair hates two things: straights, and a second pair on the board that's bigger than your little one.",
    ),
    sort(
      "raise",
      ["read", ["combo", "hand-category"]],
      "It's the ten. You bet $20, one of them calls and the other raises to $120. Which of the hands he'd do that with have you beaten?",
      { ahead: "Beats you", behind: "You beat it" },
      [
        item("king-queen", "King-queen", "ahead", "KQ"),
        item("queen-eight", "Queen-eight and eight-seven suited", "ahead", "Q8s, 87s"),
        item(
          "jacks-up",
          "Jack-ten and jack-nine",
          "ahead",
          "JT, J9",
          "Two pair, and both of theirs are bigger than your four.",
        ),
        item(
          "ten-nine",
          "Ten-nine",
          "ahead",
          "T9",
          "Tens and nines. Both of them bigger than your four.",
        ),
        item("ace-jack", "Ace-jack having a go", "behind", "AJ"),
      ],
      "You hold two pair and lose to nearly every other two pair there is. That's the trouble with the four.",
    ),
    act(
      "fold-it",
      ["choose", ["pot-odds", "reverse-implied-odds"]],
      "$100 more to you, $192 in the middle, and the caller is still behind you.",
      [
        fold(
          "best",
          "You need 34%. Against the list you just sorted, plus the caller, you've got about 26.",
        ),
        call(
          "wrong",
          "Two thirds of that list has you beaten, and you've got four outs against it.",
        ),
        shove("wrong", "Straights call. Bigger two pairs call."),
      ],
      "It cost $30, from a hand you got for free. If he'd raised the *flop* you'd have been happy to play.",
    ),
  ),
  drill(
    "free-eight-three",
    spot["free-eight-three"],
    tags(1, "turn", "out", "limped", "short", ["rec", "station"]),
    act(
      "flop",
      ["choose", ["thin-value", "equity-denial"], flop(1)],
      "Eight-three suited, free, five of you. [8d 6c 2h] and it's checked to you. $10.",
      [
        check(
          "fine",
          "You won't lose much. You'll show four people a turn, and most turns are bad.",
        ),
        bet("best", "$7. Top pair today, and sixes and gutshots pay for the next card.", 0.7),
        bet("wrong", "$25 with an eight and a three.", 2.5, "huge"),
      ],
      "It's a small bet with a small hand. You're not going anywhere with it; you'd just like to be paid before a king comes.",
    ),
    act(
      "turn",
      ["choose", ["pot-control"], turn(0)],
      "Two callers. And there's the king, the [Kc]. $31.",
      [
        check("best", "Second pair, a three to go with it, and two people who didn't fold."),
        bet(
          "wrong",
          "$20 to find out whether they've got a king. They'll tell you for free.",
          0.65,
        ),
      ],
      "One bet was what the hand was worth.",
    ),
    act(
      "facing",
      ["choose", ["showdown-value", "multiway"]],
      "Under the gun bets $30 and the station calls. $91 in there, $30 to you.",
      [
        fold("best", "25% needed, under 20% in hand, and there's a river bet coming too."),
        call("wrong", "Hoping they're both on draws is a plan for one of them, not two."),
      ],
      "Pot-sized, into two people, on a king. You had a free hand and it's still nearly free.",
    ),
  ),
  drill(
    "sixes-along-for-two",
    spot["sixes-along-for-two"],
    tags(2, "turn", "in", "limped", "normal", ["rec", "station"]),
    act(
      "before",
      ["choose", ["overlimp", "set-mining"], pre(3)],
      "Three people have limped. You've got sixes on the button.",
      [
        fold("wrong", "Two dollars for a hand that plays itself."),
        call("best", "Cheap, last to act, and a crowd to pay you when a six comes."),
        raise("fine", "$18 will get called by all three, and then you've got sixes in a big pot.", {
          to: 18,
        }),
      ],
      "You can't get heads-up against this lot, so don't pay to try. Take the cheap flop.",
    ),
    act(
      "flop",
      ["choose", ["set", "wet"], flop(4)],
      "[Ks 8h 6s]. A bet of $8 and a call. $27.",
      [
        fold("wrong", "That's a set."),
        call("wrong", "Sevens, fives, nines and spades are all coming, eventually."),
        raise("best", "To $40. Kings and spades pay it.", 0.9),
      ],
      "In a limped pot the raise does the work. Otherwise you get to the river with a set and $50.",
    ),
    act(
      "turn",
      ["choose", ["out", "pot-odds"]],
      "They both call. The turn's the [Qs], three spades, and the station bets $60. She hasn't bet all night. $191 in the middle.",
      [
        fold(
          "wrong",
          "Ten cards pair the board or give you four sixes. That's 22% before you count the times she hasn't got it.",
        ),
        call(
          "fine",
          "24% needed and you've got it. There's only one more bet in this hand, though, and you'd like it in while she still likes king-queen.",
        ),
        shove(
          "best",
          "All in. King-queen and king-eight pay the rest now, and against a flush you've still got ten outs.",
        ),
      ],
      "She's got something real. A set doesn't have to be ahead, though: it has to be ahead or get there one time in four.",
    ),
  ),
  run(
    "ten-nine-second-pair",
    tags(1, "flop", "out", "limped", "short", ["rec"]),
    "Second pair for nothing",
    [
      spot["ten-nine-second-pair-free"],
      act(
        "start",
        ["choose", ["pot-odds", "showdown-value"]],
        "Free flop, [Tc 9d] on [Kh 9s 4c]. Two checks, the hijack bets $7, the cutoff folds. $16.",
        [
          fold("fine", "Second pair, first to act, a limped pot. You lose nothing."),
          call("best", "$7 against one man who bets nines and fours here too."),
          raise("wrong", "Kings call and the rest was yours already.", 0.8),
        ],
        "One small bet, one person with chips in. Look at a turn and don't look at much more.",
      ),
    ],
    [
      twist(
        "caller",
        "action",
        "The cutoff doesn't fold, he calls.",
        [
          changed["ten-nine-with-a-caller"],
          act(
            "with-a-caller",
            ["choose", ["multiway", "domination"]],
            "Still $7 to you, $23 in the middle now.",
            [
              fold("best", "Two of them. One has a king often enough."),
              call("wrong", "It got cheaper *because* it got worse."),
              raise("wrong", "Into two people with something.", 0.8),
            ],
            "23% needed and you're nearer 15. The second man's call says king, or a nine with a better card beside it.",
          ),
        ],
        "The same $7. You can beat one hand with a nine. You can't expect to beat two.",
      ),
      twist(
        "bigger",
        "size",
        "Just the hijack again, but he bets $20 into $9.",
        [
          changed["ten-nine-big-bet"],
          act(
            "big-bet",
            ["choose", ["bet-sizing-tell"]],
            "$20 to you, $29 in the middle.",
            [
              fold("best", "Twice the pot from a rec isn't a nine."),
              call("wrong", "41% needed, with second pair."),
              raise("wrong", "To represent what? He's the one with a hand.", 0.8),
            ],
            "He's showing you a good king or better, and he's worried you'll draw out on it. Don't pay to try.",
          ),
        ],
        "Same man, same board. The size took the weak hands out of his bet.",
      ),
    ],
    "Second pair in a limped pot is good for one small bet from one person.",
  ),
  drill(
    "queen-high-flush-limped",
    spot["queen-high-flush-limped"],
    tags(3, "river", "in", "limped", "normal", ["rec"], false),
    act(
      "flop",
      ["choose", ["monotone", "fast-play"], flop(3)],
      "A flopped flush, queen-high, on [Kh 7h 2h]. With the king out there only the ace of hearts beats you. $8 bet, one call. $25.",
      [
        fold("wrong", "One card in the deck has you worried, and it needs a friend."),
        call("fine", "Quiet. The [Ah] on its own gets a cheap card, though."),
        raise("best", "To $30. Kings, sevens and a bare ace of hearts all want to see.", 0.65),
      ],
      "The hand you're charging is one big heart. It has seven outs or so, and it'll pay.",
    ),
    act(
      "river",
      ["choose", ["bluff-catcher", "nut-draw"]],
      "You bet $60 on the [4c] turn and one of them called. The river's the [9h]: four hearts on the board. He shoves his last $108 into $219.",
      [
        fold("fine", "He has the ace of hearts a fair bit. Nobody would blame you."),
        call(
          "best",
          "Only the ace beats you. A jack or a ten of hearts just got there and thinks it's good.",
        ),
      ],
      "You need one time in four. A rec who picks up a fourth heart shoves the jack and the ten as well as the ace. If your queen were an eight, you'd fold and go and get a drink.",
    ),
  ),
  drill(
    "king-ten-free",
    spot["king-ten-free"],
    tags(2, "river", "out", "limped", "short", ["rec", "station"]),
    act(
      "flop",
      ["choose", ["value-bet"], flop(0)],
      "King-ten in the big blind, four of you, [Kh 7c 4d]. $9 and you're first.",
      [
        check("wrong", "There's no raiser to do it for you."),
        bet("best", "$8. Worse kings limped. So did every seven and four.", 0.9),
        bet("wrong", "$30 into $9 turns a good hand into a scary story.", 3.3, "huge"),
      ],
      "Ace-king would have raised, so a king with a ten is a better hand here than it looks.",
    ),
    act(
      "turn",
      ["choose", ["pot-control", "paired-board"], turn(0)],
      "Two callers, and the [7s] pairs the seven. $33.",
      [
        check("best", "Sevens were a big part of what called you."),
        bet("fine", "$15 still finds kings. It finds sevens too, and they raise.", 0.45),
        bet("wrong", "$33 is a big bet for a hand that just got worse.", 1, "pot"),
      ],
      "The board paired the card they were calling with. Slow down and see who speaks.",
    ),
    act(
      "river",
      ["choose", ["thin-value"]],
      "Nobody does. The river's the [Jd]. $33, you first.",
      [
        check(
          "best",
          "With a pair of sevens and a jack out there your ten doesn't play. Kings split, and nothing better is folding.",
        ),
        bet(
          "fine",
          "$13. A seven would have bet that turn. A four or a small king pays once more.",
          0.4,
        ),
        bet("wrong", "$50 only gets called by the hands you were careful about.", 1.5, "huge"),
      ],
      "It's level between a small bet and none. When it's level, take the showdown: first to act, two people behind, and nothing you can do about a raise but fold.",
    ),
  ),
  drill(
    "ace-six-limped",
    spot["ace-six-limped"],
    tags(2, "river", "in", "limped", "normal", ["rec"], false),
    act(
      "flop",
      ["choose", ["kicker", "pot-control"], flop(4)],
      "You limped along with [Ad 6d]. It's [Ac 9s 5h], a bet of $8 and a call. $26.",
      [
        fold("wrong", "Top pair for $8, last to act."),
        call(
          "best",
          "There's an ace in here somewhere, and its kicker's probably better than a six.",
        ),
        raise("wrong", "The aces that call beat you.", 0.8),
      ],
      "One pair with a bad kicker likes small pots. This is one. Leave it that way.",
    ),
    act(
      "turn",
      ["choose", ["nut-draw", "pot-odds"], turn(2)],
      "The [Kd], so now you've got the best diamond draw as well. He bets $25, one call. $84.",
      [
        fold("fine", "Your ace isn't winning much. The diamonds are the reason to stay."),
        call(
          "best",
          "Nine cards for the best flush, about one in five, and both of them to pay you.",
        ),
        raise("wrong", "It gets rid of nobody who beats you.", 0.8),
      ],
      "The price is 23% and you're about there on the pot alone. Anything you win on a diamond river is on top.",
    ),
    act(
      "river",
      ["choose", ["bluff-catcher", "kicker"]],
      "The [8c]. No diamond. He bets $80 into $109 and the other one goes. $189 out there.",
      [
        fold(
          "best",
          "Three bets, each one bigger, into two people. Ace-six beats a bluff he hardly ever has.",
        ),
        call(
          "wrong",
          "You need 30%. Any ace worth betting three times has a better kicker, or two pair.",
        ),
      ],
      "You put in $35 to see whether a diamond came. It didn't. The pair of aces was never why you were here.",
    ),
  ),
  drill(
    "aces-small-blind",
    spot["aces-small-blind"],
    tags(1, "turn", "out", "single", "normal", ["rec", "station"]),
    act(
      "before",
      ["choose", ["isolation", "out-of-position"], pre(4)],
      "Three limps, and you've got aces in the small blind.",
      [
        call("wrong", "Five people see a flop and one of them has nine-four."),
        raise(
          "wrong",
          "$8 is three more dollars each for people who like flops.",
          { to: 8 },
          "small",
        ),
        raise("best", "$22. You're first to act all night, so make it dear.", { to: 22 }),
        raise(
          "fine",
          "$45 is a lot. In this game, against these three, it isn't silly.",
          { to: 45 },
          "big",
        ),
      ],
      "The usual sum from the blinds is seven big blinds plus one for each limper, $20. Aces are allowed to round up.",
    ),
    act(
      "flop",
      ["choose", ["overpair", "value-bet"], flop(0)],
      "Two of them call. [8d 7d 3c], $70 in the middle, $178 behind.",
      [
        check("wrong", "She doesn't bet for people. He might, and he might not."),
        bet("best", "$45. Eights, sevens, diamonds and ten-nine all pay.", 0.65),
        bet("wrong", "$14 lets everything come along at a bargain.", 0.2, "small"),
      ],
      "Two and a half pots behind and a board full of draws. This hand is going to be about all your money, so begin.",
    ),
    act(
      "turn",
      ["choose", ["commitment"]],
      "Both call. The turn's the [2s]. $205 in the middle, $133 behind.",
      [
        check("wrong", "You've charged for one card. There's one more."),
        shove(
          "best",
          "Two thirds of the pot, and it's a normal bet that happens to be your stack.",
        ),
        bet("wrong", "$40 leaves $93 you'd have to put in anyway.", 0.2),
      ],
      "A deuce helped nobody. Every draw that called has one card left and ought to pay full price for it.",
    ),
  ),
  drill(
    "ace-queen-everyone-came",
    spot["ace-queen-everyone-came"],
    tags(1, "flop", "out", "single", "normal", ["rec", "station"]),
    act(
      "flop",
      ["choose", ["multiway", "wet"], flop(2)],
      "You raised one limper to $14 and got four callers. [Td 8d 5s], and two checks to you. $71.",
      [
        check("best", "Ace-high, five people, a board that hits all of them."),
        bet("wrong", "$25 has to get through four people who've never folded a ten.", 0.35),
      ],
      "The raise was fine. It just didn't work: you wanted one of them and got the set.",
    ),
    act(
      "facing",
      ["choose", ["overcard", "pot-odds"]],
      "The cutoff bets $35, the button calls, the rest fold. $141 in there, $35 to you.",
      [
        fold(
          "best",
          "Six outs at best, and with two people in some of them are already spoken for.",
        ),
        call("wrong", "20% needed. You've got about half that."),
      ],
      "Ace-queen that missed is ace-high. You've lost $14 and you get another hand in two minutes.",
    ),
  ),
  drill(
    "ace-king-limp-raised",
    spot["ace-king-limp-raised"],
    tags(2, "pre", "in", "limped", "normal", ["rec"], false),
    sort(
      "what-he-has",
      ["read", ["combo", "blocker"]],
      "You raise a limper to $14 with [As Kd]. He thinks about it and makes it $60. He limps a lot and he's never done that before. How does ace-king do against each of these?",
      { bad: "You're way behind", flip: "About a coin flip" },
      [
        item("aces", "Aces", "bad", "AA", "Three ways left, since you've got one."),
        item("kings", "Kings", "bad", "KK", "Three ways left here too."),
        item(
          "queens",
          "Queens",
          "flip",
          "QQ",
          "Some people limp these. Most of them can't bear to.",
        ),
        item(
          "jacks",
          "Jacks and tens",
          "flip",
          "TT-JJ",
          "If he has these he's a different player from the one you know.",
        ),
      ],
      "People who limp and then raise are usually setting a trap, and they set it with the top two.",
    ),
    act(
      "move",
      ["choose", ["limp", "population-read"]],
      "$46 more to call, $77 in the middle, $140 behind him after that.",
      [
        fold(
          "best",
          "Against aces and kings you win one time in five. Throw in some queens and it's still short of the 37% you need.",
        ),
        call(
          "wrong",
          "You pair up a third of the time, and when he's got aces or kings that's exactly when it costs you the other $140.",
        ),
        shove("wrong", "Ace-king wants to see folds, and he isn't going to."),
      ],
      "Folding ace-king for $14 feels dreadful for about a minute. If it were a maniac, or you'd seen him do this with ace-ten, you'd get it in.",
    ),
  ),
  drill(
    "queen-jack-two-stations",
    spot["queen-jack-two-stations"],
    tags(2, "river", "in", "single", "normal", ["station"]),
    act(
      "flop",
      ["choose", ["station", "bluff"], flop(2)],
      "You raised two limping stations to $16 and they both came. You missed: [Ah 8c 5d]. $51, two checks.",
      [
        check("best", "Neither of them folds an eight, and they've got plenty of aces."),
        bet("wrong", "$20. Who's leaving?", 0.4),
      ],
      "A bluff needs somebody who folds. You raised to make hands, not to push these two around.",
    ),
    act(
      "turn",
      ["choose", ["value-bet", "station"], turn(2)],
      "And you've made one: the [Qd]. They check again. $51.",
      [
        check("fine", "Safe. You're missing a bet they'd have paid."),
        bet("best", "$25. Eights, fives, gutshots, optimism.", 0.5),
        bet("wrong", "$100 even gets through to a station.", 2, "huge"),
      ],
      "Second pair is a value bet against people who call with third. An ace would usually have told you by now, even hers.",
    ),
    act(
      "river",
      ["choose", ["showdown-value"]],
      "They both call. The river's the [Kc] and it goes check, check. $126.",
      [
        check("best", "Third pair now, and some of their kings just woke up."),
        bet("wrong", "$45. They'd call with worse, and with better, in about equal numbers.", 0.35),
      ],
      "One street of value, one free showdown. That's a well-played queen.",
    ),
  ),
  drill(
    "five-three-trips",
    spot["five-three-trips"],
    tags(2, "turn", "out", "limped", "normal", ["rec", "station"], false),
    act(
      "flop",
      ["choose", ["trips", "value-bet"], flop(0)],
      "Five-three in the big blind, and it's [5h 5c Qs]. $9 in there, three limpers behind you.",
      [
        check("fine", "Somebody might have a stab. It's $9, so mostly they won't."),
        bet("best", "$8. A queen pays, and it looks like you're having a go at a small pot.", 0.9),
        bet("wrong", "$30 into $9 and only a queen or a five even thinks about it.", 3.3, "huge"),
      ],
      "In a pot this size a bet looks like stealing. Let it.",
    ),
    act(
      "raised",
      ["choose", ["kicker", "read"]],
      "Two call. The turn's the [Kd] and you bet $20. Under the gun makes it $80 and the station folds. $60 more, $133 out there.",
      [
        fold(
          "best",
          "A rec raising a second bet on a paired board has a five. His other card is bigger than a three.",
        ),
        call(
          "wrong",
          "31% needed. King-queen's in there and you beat it, but there isn't enough of it.",
        ),
        shove("wrong", "He's only calling with the fives and full houses."),
      ],
      "Three of a kind feels like a hand you can't fold. Ask what he raises that *loses* to a five with a three.",
    ),
  ),
  drill(
    "nine-eight-to-the-river",
    spot["nine-eight-to-the-river"],
    tags(2, "river", "in", "limped", "normal", ["rec", "station"]),
    act(
      "flop",
      ["choose", ["open-ender", "pot-odds"], flop(3)],
      "[9h 8h] on [7d 6s 2h]: any ten or five and you've got a straight. $8 to call, $25 in the middle.",
      [
        fold("wrong", "Eight good cards, two overcards, one heart, $8."),
        call("best", "Cheap, last to act, and two people building it for you."),
        raise(
          "best",
          "To $35. Sometimes it wins it now, and when it doesn't you've got a third of a bigger pot.",
          0.8,
        ),
      ],
      "24% needed and you've got around a third with both cards to come.",
    ),
    act(
      "turn",
      ["choose", ["implied-odds", "open-ender"], turn(2)],
      "The [Kc] misses. $25, and the station calls again. $83, $25 to you.",
      [
        fold("fine", "On the $83 alone it's a small loser."),
        call(
          "best",
          "Eight outs in 46 is 17%. You need another $40 on the river when it comes, and two people have $165 each.",
        ),
        shove("wrong", "She doesn't fold. We've been through this."),
      ],
      "Work out how much you're short, then ask if it's out there. $40 from two people who can't stop calling is a safe bet.",
    ),
    act(
      "river",
      ["choose", ["nuts", "value-bet"]],
      "The [5c]. Nine-high straight, and it's the best hand. He bets $40 and she calls. $188 in the middle, $165 behind you.",
      [
        fold("wrong", "It came!"),
        call("wrong", "You waited two streets for this and you're going to *call*?"),
        shove("best", "They've both put $40 in. One of them can't let it go."),
      ],
      "The turn call only pays for itself if you collect here. Get all of it in.",
    ),
  ),
  drill(
    "king-eight-for-a-dollar",
    spot["king-eight-for-a-dollar"],
    tags(2, "turn", "out", "limped", "normal", ["station", "rec"]),
    number(
      "price",
      ["read", ["pot-odds"], pre(3)],
      "Three limps to you in the small blind. It's $1 more with $9 in the middle. What share of the time does a hand have to win to be worth it?",
      [10, 1, "%"],
      "$1 to play for $10. Nearly anything with a suit or a face gets there. King-eight does. Jack-three still doesn't: you're first to act on every street.",
    ),
    act(
      "flop",
      ["choose", ["value-bet", "fast-play"], flop(0)],
      "King-eight it is, and it's [Kd Qh 8s]. Two pair. $10, five of you, you're first.",
      [
        check("wrong", "Jack-ten and ace-jack would love a free one."),
        bet("best", "$8. Kings, queens and every gutshot.", 0.8),
        bet("wrong", "$30 into $10.", 3, "huge"),
      ],
      "There are a lot of pieces of this board, and most of them are behind you today.",
    ),
    act(
      "turn",
      ["choose", ["scare-card", "pot-odds"]],
      "Two callers, and the turn's the [Js]. Any ace-ten or ten-nine has a straight. You check, she checks, the cutoff bets $30 into $34.",
      [
        fold("wrong", "He bets king-jack, king-ten and two pair here as well."),
        call("best", "You're ahead of a good part of it, and four cards make it a full house."),
        raise(
          "wrong",
          "Only straights and bigger two pairs are pleased, and she's still behind you.",
          0.8,
        ),
      ],
      "The hand went from “bet” to “see one more”. Call $30 and don't build it any bigger than he does.",
    ),
  ),
  drill(
    "queens-over-four-limps",
    spot["queens-over-four-limps"],
    tags(2, "flop", "out", "single", "normal", ["rec", "station"]),
    act(
      "before",
      ["choose", ["isolation", "blinds"], pre(5)],
      "Four people have limped and you've got queens in the big blind.",
      [
        check(
          "wrong",
          "Five to the flop with the third-best hand in poker, for free. Everyone's delighted but you.",
        ),
        raise(
          "wrong",
          "$10 is $8 more each. They'll all come, and you'll have built it for them.",
          { to: 10 },
          "small",
        ),
        raise("best", "$24. Somebody will still call. It ought to be one or two, not four.", {
          to: 24,
        }),
      ],
      "Seven big blinds from the blinds, plus one per limper, is $22. Rounding up never hurt with queens.",
    ),
    act(
      "flop",
      ["choose", ["overcard", "multiway"], flop(0)],
      "Three call anyway. [Ad 8s 3c]. $98 in the middle and you're first.",
      [
        check(
          "best",
          "Three people who limped and called $24 have an ace between them more often than not.",
        ),
        bet("wrong", "$35 folds a few eights. Aces were never going anywhere.", 0.35),
        bet("wrong", "$75 folds what you beat and gets an ace to stay.", 0.75, "big"),
      ],
      "Everybody limps an ace and nobody folds one. See what they say first.",
    ),
    act(
      "facing",
      ["choose", ["pot-odds", "multiway"]],
      "Check, and the hijack bets $60. The station calls. $218 out there, $60 to you, one more behind.",
      [
        fold(
          "best",
          "Two people want to play a big pot on an ace. Queens have two outs and a hope.",
        ),
        call("wrong", "22% needed and you've got about 13."),
      ],
      "Against one bettor you'd think about it. The station's $60 saves you the trouble.",
    ),
  ),
  drill(
    "ten-seven-second-pair",
    spot["ten-seven-second-pair"],
    tags(2, "river", "out", "limped", "deep", ["rec"]),
    act(
      "flop",
      ["choose", ["showdown-value"], flop(1)],
      "Free flop with [Tc 7c]. It's [Qd Ts 4h], $8, and the small blind checks to you.",
      [
        check("best", "Second pair, two behind you, eight dollars. There's no hurry."),
        bet("wrong", "$8. The queens call and the fours leave.", 1),
      ],
      "It's a hand that likes a quiet life. Give it one.",
    ),
    act(
      "turn",
      ["choose", ["value-bet"], turn(1)],
      "Checked round, and the [7d] gives you two pair. The small blind checks again. Still $8.",
      [
        check(
          "wrong",
          "Somebody would have bet a queen by now. If you don't start it, nobody will.",
        ),
        bet("best", "$8. Tens, sevens, diamonds, and a queen that was being shy.", 1),
        bet("wrong", "$2 isn't a bet, it's a tip.", 0.25, "tiny"),
      ],
      "Now you've got something to sell, so open the shop.",
    ),
    size(
      "river",
      ["choose", ["value-bet", "value-target"]],
      "Two calls, and the river's the [2s]. $32 in the middle, $290 behind, you first. How much?",
      0.2,
      [
        [0.35, "fine", "They'll call. They'd have called more."],
        [1, "best", "A queen or a ten shrugs and pays it."],
        [2, "wrong", "Now they have to think, and one pair doesn't survive thinking."],
      ],
      "You're way ahead of what calls a pot-sized turn bet and never raises. $25 or $30 is a number people put in without looking down.",
    ),
  ),
  drill(
    "ace-jack-suited-limped-pot",
    spot["ace-jack-suited-limped-pot"],
    tags(2, "turn", "in", "single", "normal", ["whale", "rec"]),
    act(
      "flop",
      ["choose", ["value-bet", "whale"], flop(3)],
      "You raised two limpers, three came. [Jc 5h 2d]. The whale leads $20 into $65 and it's you.",
      [
        fold("wrong", "He bets because it's Friday."),
        call("fine", "It keeps him happy. It keeps two others in cheaply as well."),
        raise("best", "To $75. He'll call with a five.", 0.52),
      ],
      "Top pair, top kicker is a big hand against a whale's bet. Get the good money in while he's enjoying himself.",
    ),
    act(
      "turn",
      ["choose", ["commitment", "nut-draw"]],
      "Under the gun and the whale both call. The [9h] gives you the best heart draw as well. Two checks. $290, and you've got $109.",
      [
        check("wrong", "There's one bet left. Make it."),
        bet("wrong", "$30 and then what?", 0.1),
        shove(
          "best",
          "$109 into $290, ahead most of the time, with twelve or more outs when you aren't.",
        ),
      ],
      "Barely a third of the pot is left behind. That isn't a decision about folding later, so take it now.",
    ),
  ),
  drill(
    "jack-nine-board-pairs-twice",
    spot["jack-nine-board-pairs-twice"],
    tags(3, "river", "in", "limped", "normal", ["rec"], false),
    act(
      "flop",
      ["choose", ["nuts", "fast-play"], flop(3)],
      "You limped along with [Jh 9h] and flopped the best straight: [Ts 8c 7d]. $8 bet, one call. $25.",
      [
        fold("wrong", "It's the nuts."),
        call(
          "wrong",
          "Every nine, jack and six makes this a split or a scare, and every ten or eight could fill somebody up.",
        ),
        raise("best", "To $40. Two people have a piece of that board.", 0.97),
      ],
      "Best hand now, and nearly half the deck makes it worse or kills your action.",
    ),
    act(
      "turn",
      ["choose", ["paired-board", "value-bet"], turn(2)],
      "Both call. The [Tc] pairs the ten. They check. $129, and you've got $158.",
      [
        check(
          "best",
          "Tens and full houses are most of what called $40, and you're giving up very little by waiting.",
        ),
        bet("fine", "$60. A bare ten and the draws pay it. The full houses raise it.", 0.47),
        shove("wrong", "$158 makes the draws fold and the full houses smile."),
      ],
      "You still beat most of it. But eight-seven and ten-eight just went past you, they raise when you bet, and you can't call that happily. A free look costs less than it feels like.",
    ),
    act(
      "river",
      ["choose", ["bluff-catcher", "paired-board"]],
      "Say you bet the $60 and one called. The river's the [7h]: [Ts 8c 7d Tc 7h]. He shoves his last $98 into $249.",
      [
        fold(
          "best",
          "Any ten and any seven has a full house. What else called $40 and $60 and then shoves?",
        ),
        call(
          "wrong",
          "It's only 22%. You're beating a missed draw that decided to go for it, and splitting with the other jack-nine.",
        ),
      ],
      "From the nuts to a hand that beats a bluff in two cards. The flop raise was for this: he's paid $100 to get here.",
    ),
  ),
  drill(
    "ace-jack-missed-over-limps",
    spot["ace-jack-missed-over-limps"],
    tags(1, "flop", "in", "single", "normal", ["station", "rec"]),
    act(
      "move",
      ["choose", ["gutshot", "station"]],
      "You raised two limpers to $16 with [Ah Js] and all of them came. [Ks Td 6c], two checks, and the station bets $35. $100.",
      [
        fold("best", "She doesn't bet much, and four queens is all you've really got."),
        call("wrong", "26% needed. You've got about 21, with two people still to answer."),
        raise("wrong", "At a station. With a gutshot.", 0.8),
      ],
      "Raising limpers and then folding the flop feels like giving up. It's just what happens two times in three.",
    ),
  ),
  drill(
    "pocket-eights-limped-flop",
    spot["pocket-eights-limped-flop"],
    tags(2, "flop", "middle", "single", "deep", ["rec"]),
    act(
      "move",
      ["choose", ["showdown-value", "wet"]],
      "Eights, raised to $16 over two limps, three callers. [Jd 9d 6s]. Two checks to you with the button behind. $67.",
      [
        check("best", "Third pair with two overcards on the board, and everything calls."),
        bet("wrong", "$25. Jacks, nines, diamonds, sevens and tens all say yes.", 0.35),
        bet(
          "wrong",
          "$65 is a bluff into three people with a hand that could win a showdown.",
          1,
          "pot",
        ),
      ],
      "You win about a quarter of the time if it gets checked down, which is your share. A bet only makes the pot bigger for the people beating you.",
    ),
    choice(
      "ten",
      ["predict", ["gutshot", "reverse-implied-odds"]],
      "It's checked round and the turn's the [Th]. Now you've got a pair and an open-ended straight draw. How excited should you be?",
      [
        wrong(
          "very",
          "Very. Eight outs and a pair",
          "Count what a seven does: jack-high for you, and any queen-eight or king-queen is already there.",
        ),
        best(
          "bit",
          "A bit. A queen is good. A seven gives you the low end",
          "On jack-ten-nine-seven, queen-eight beats you.",
        ),
        wrong(
          "none",
          "Not at all. The board's too dangerous",
          "You've still got a real draw. You'd call a small bet with it.",
        ),
      ],
      "Eight outs isn't always eight outs. Ask which end of the straight you've got when it comes.",
    ),
  ),
  drill(
    "king-jack-river-raise",
    spot["king-jack-river-raise"],
    tags(1, "river", "in", "limped", "normal", ["station", "rec"], false),
    act(
      "flop",
      ["choose", ["value-bet"], flop(3)],
      "King-jack on the button in a limped pot, [Kh 8c 3d]. Three checks. $9.",
      [
        check("wrong", "Top pair, last to act, three people who came to call."),
        bet("best", "$8. That's nearly the pot, and it's still only $8.", 0.9),
        bet("wrong", "$2.", 0.25, "tiny"),
      ],
      "Think in dollars in a pot this small. $8 is what an eight pays without looking up.",
    ),
    act(
      "river",
      ["choose", ["station", "overcard"]],
      "They call your $8, and $20 on the [5s] turn. You bet $35 on the [Tc] river. The rec folds, and the station, who hasn't raised a thing tonight, makes it $120. $248 in there.",
      [
        fold(
          "best",
          "She calls for a living. This is king-ten, eights up, or a set she's been minding.",
        ),
        call("wrong", "$85 to learn what you know."),
        shove("wrong", "She's not folding. That's the one thing we know about her."),
      ],
      "Two hours of calling is what makes this easy. Say “nice hand” and mean it.",
    ),
  ),
  drill(
    "fives-that-missed",
    spot["fives-that-missed"],
    tags(1, "flop", "in", "limped", "deep", ["rec", "station"]),
    act(
      "move",
      ["choose", ["set-mining"]],
      "Fives, limped along for $2. The flop's [Qc Tc 8h], a bet of $7 and a call. $23 in the middle.",
      [
        fold("best", "You were hoping for a five and it isn't there."),
        call("wrong", "Two outs, and even a five loses if somebody's already got jack-nine."),
        raise("wrong", "On queen-ten-eight, into two people who like it.", 1),
      ],
      "The whole appeal of small pairs is how easy this bit is. Two dollars, no five, next hand.",
    ),
  ),
  drill(
    "ace-queen-blind-wakes-up",
    spot["ace-queen-blind-wakes-up"],
    tags(2, "pre", "in", "limped", "normal", ["nit", "rec"], false),
    act(
      "move",
      ["choose", ["nit", "3-bet", "domination"]],
      "Two limps, you make it $16 with [Ad Qh], and the nit in the big blind makes it $55. The limpers run for it. $39 more, $76 in the middle.",
      [
        fold(
          "best",
          "He's looked at a raise and two limpers and put in $55. That's queens or better and ace-king.",
        ),
        call("wrong", "An ace is only good news if he hasn't got a better one, and he has."),
        shove("wrong", "He's never been so pleased to see anyone."),
      ],
      "Your raise was right and so is this. You raised the limpers. He's somebody else.",
    ),
  ),
  drill(
    "ace-ten-big-blind",
    spot["ace-ten-big-blind"],
    tags(2, "pre", "out", "limped", "normal", ["rec", "station"]),
    act(
      "move",
      ["choose", ["blinds", "isolation"]],
      "Three limps and you've got [Ah Td] in the big blind. $9 out there. You can check.",
      [
        check(
          "best",
          "Free, and you'll be first to act against three people. Ace-ten doesn't want that pot bigger.",
        ),
        raise("fine", "$22 isn't awful if they'd fold. These don't, much.", { to: 22 }),
        raise("wrong", "$8 gets three calls and the worst seat.", { to: 8 }, "small"),
      ],
      "On the button you'd raise one of them with this and like it. From here you'd be out of position in a four-way pot with a middling kicker. Save the raise for ace-queen and tens.",
    ),
  ),
  drill(
    "threes-in-a-tiny-pot",
    spot["threes-in-a-tiny-pot"],
    tags(2, "flop", "middle", "limped", "normal", ["rec", "station"]),
    number(
      "how-deep",
      ["read", ["spr"]],
      "A set of threes on [Kd 9c 3s], free. $8 in the middle, $198 behind. Bet the pot on every street with one caller each time. How big is the pot after the *river* bet is called?",
      [216, 16, "$"],
      "$8, $24, $72, $216. It triples each time. That's three whole pots, and you'd still have about $95 behind. Limped pots start a long way from anybody's stack.",
    ),
    size(
      "size",
      ["choose", ["set", "value-target"]],
      "The small blind checks. How much do you bet into the $8?",
      0.25,
      [
        [0.5, "wrong", "$2 or $3. You'll need a miracle to get $198 in from there."],
        [2, "best", "A king calls $8, and it very likely calls $15 too."],
        [5, "wrong", "$25 or more, and the nines you'd like to keep have gone."],
      ],
      "Forget the fraction and think of a number a king pays without a meeting. It's somewhere from $6 to $15.",
    ),
  ),
  run(
    "fours-and-a-raise",
    tags(2, "pre", "in", "single", "normal", ["rec", "station"]),
    "You limped, and then somebody didn't",
    [
      spot["fours-and-a-raise"],
      act(
        "start",
        ["choose", ["set-mining", "implied-odds"]],
        "You limped along with [4c 4h]. The big blind makes it $16 and both limpers call. $14 more to you.",
        [
          fold("wrong", "$51 in the middle, three people, $184 behind, and nobody left to raise."),
          call(
            "best",
            "You flop a set one time in eight and a half, and there's plenty to win when you do.",
          ),
          raise("wrong", "Fours, against three people who aren't leaving.", { to: 70 }),
        ],
        "$14 into $51, and the last word. That's as good a price as small pairs get.",
      ),
    ],
    [
      twist(
        "bigger",
        "size",
        "Same people, but he makes it $45.",
        [
          changed["fours-raised-big"],
          act(
            "forty-five",
            ["choose", ["set-mining", "implied-odds"]],
            "$43 more, $138 in the middle, $155 behind.",
            [
              fold("best", "Seven times in eight you've paid $43 for a look."),
              call(
                "wrong",
                "The price seems the same. What's *behind* it isn't: $155 for a $43 ticket.",
              ),
              shove("wrong", "One of three people wakes up often enough."),
            ],
            "24% against 22%, so by the pot alone it's nearly the same call. A set gets paid from what's behind, and there isn't enough.",
          ),
        ],
        "How often you hit didn't move. The ticket tripled and the prize shrank.",
      ),
      twist(
        "short",
        "depth",
        "Back to $16, but everybody sat down with $70.",
        [
          changed["fours-seventy-each"],
          act(
            "seventy",
            ["choose", ["set-mining", "effective-stack"]],
            "$14 more, $51 in there, $54 behind.",
            [
              fold(
                "best",
                "You'd be paying $14 to win about $50 more, once every eight and a half goes.",
              ),
              call(
                "fine",
                "With three of them in it's close. If two get it in with you, it even works.",
              ),
              shove(
                "wrong",
                "They call $70 with a lot of things. All of them are at least even with fours.",
              ),
            ],
            "Look past the pot at the stacks. Fours need somewhere for the money to come from.",
          ),
        ],
        "The same $14, the same people. This time it was the stacks that went.",
      ),
    ],
    "For a small pair: how much now, how much later, and can anybody raise? Fifteen times the call behind is comfortable. Four times isn't.",
  ),
  run(
    "king-jack-one-limper",
    tags(2, "pre", "in", "limped", "deep", ["whale"], false),
    "King-jack, and who limped",
    [
      spot["king-jack-one-limper"],
      act(
        "start",
        ["choose", ["isolation", "whale"]],
        "The whale limps from the hijack. You're next with [Ks Jd].",
        [
          fold("wrong", "You've been waiting all night to play a pot with him."),
          call("wrong", "Then the button and the blinds come too, and it's a raffle."),
          raise("best", "$14. Just him, you're last, and he's got every worse king and jack.", {
            to: 14,
          }),
        ],
        "It isn't that king-jack's great. He limps two hands in three, and you'd like him to yourself.",
      ),
    ],
    [
      twist(
        "nit",
        "player",
        "The limper's a nit.",
        [
          changed["king-jack-nit-limps"],
          act(
            "nit-limp",
            ["choose", ["nit", "domination"]],
            "$2 from him, and he's looking at the ceiling.",
            [
              fold("best", "His limps are pocket pairs, ace-jack and king-queen."),
              call("fine", "$2 is $2. You'll flop a jack and wonder."),
              raise("wrong", "He folds sevens and calls with the hands that have you beaten.", {
                to: 14,
              }),
            ],
            "When a nit limps, the worse kings and jacks aren't in there.",
          ),
        ],
        "Same cards, seat and $2. All the profit was in what he limps.",
      ),
      twist(
        "crowd",
        "players",
        "The whale's back, and two recs have limped in front of him.",
        [
          changed["king-jack-three-limpers"],
          act(
            "three-limps",
            ["choose", ["multiway", "overlimp"]],
            "Three limps to you with [Ks Jd].",
            [
              fold(
                "best",
                "You can't get him alone, and offsuit big cards are poor in a five-way pot.",
              ),
              call(
                "fine",
                "For $2 in late position nobody's going to report you. Fold a jack to real money.",
              ),
              raise("wrong", "$20 gets two or three calls and you've got king-jack in a $70 pot.", {
                to: 20,
              }),
            ],
            "The raise was to play one person. There are three of them now and they're all staying.",
          ),
        ],
        "The whale didn't change. The company did, and the company was the point.",
      ),
    ],
    "Raise a limper to get *that person* alone. If it's the wrong person, or you can't get them alone, there's no raise.",
  ),
  run(
    "ten-nine-free-draw",
    tags(2, "flop", "out", "limped", "normal", ["rec"]),
    "Eight outs, sometimes",
    [
      spot["ten-nine-free-draw"],
      act(
        "start",
        ["choose", ["open-ender", "pot-odds"]],
        "Free flop: [Td 9d] on [Qs Jc 3d]. A bet of $8 and a call. $24, and you close it.",
        [
          fold("wrong", "Kings and eights, $190 behind them."),
          call("best", "25% needed, around 30% in hand, and it hides well."),
          raise("fine", "It can win it now. With two in, the call's simpler.", 0.8),
        ],
        "An eight gives you the best straight. A king gives you one too, and then ace-ten has a bigger one, so go a bit easier on that card.",
      ),
    ],
    [
      twist(
        "raised",
        "action",
        "The second one doesn't call. He raises to $40.",
        [
          changed["ten-nine-raised"],
          act(
            "cold",
            ["choose", ["pot-odds", "open-ender"]],
            "$40 to you, $56 in the middle, and the bettor still to act.",
            [
              fold("best", "42% needed and you've got about 30%."),
              call(
                "wrong",
                "You'd need a lot more money later, from the front, with somebody still to raise.",
              ),
              shove("wrong", "$198 into two people who both like it."),
            ],
            "A good draw at $8 and a bad one at $40. The cards don't know what it cost, but you should.",
          ),
        ],
        "The outs stayed at eight. The price nearly doubled, and the pot has a real hand in it now.",
      ),
      twist(
        "hearts",
        "board",
        "Back to $8 and a call, on [Qh Jh 3h].",
        [
          changed["ten-nine-hearts-board"],
          act(
            "three-hearts",
            ["choose", ["monotone", "clean-out"]],
            "You've got no heart. $8 to you, $24.",
            [
              fold(
                "best",
                "Two of your outs are hearts, and some of the time you're drawing at nothing.",
              ),
              call("wrong", "It's only $8, and it's the start of a bigger bill."),
              raise("wrong", "Representing a flush to people who might have one.", 0.8),
            ],
            "Against two people who like a three-heart flop you win about one time in eight. The straight you're after is a second-best hand.",
          ),
        ],
        "The price, the people and your eight outs were all still there. The outs stopped being worth anything.",
      ),
    ],
    "Before you count the outs, ask whether you'd be happy when one comes.",
  ),
  run(
    "queens-limp-raised",
    tags(3, "pre", "in", "limped", "normal", ["rec"], false),
    "Limp, then a raise",
    [
      spot["queens-limp-raised"],
      act(
        "start",
        ["choose", ["overpair", "population-read"]],
        "A rec limps first in. You make it $14 with queens. He makes it $55.",
        [
          fold(
            "best",
            "Most people who do this have aces or kings, and against those you win less than one in five.",
          ),
          call("fine", "If he can have ace-king too, you're close to the 36% you need."),
          shove("wrong", "Aces and kings call. Tens fold. You've arranged it badly for yourself."),
        ],
        "It's an ugly fold and a close one. It rests on one thing: the ordinary player limps and re-raises with the top two pairs, because he read somewhere that it's a trap.",
      ),
    ],
    [
      twist(
        "nit",
        "player",
        "It's a nit doing it.",
        [
          changed["queens-nit-limp-raise"],
          act(
            "nit-raise",
            ["choose", ["nit"]],
            "$41 more to you.",
            [
              fold("best", "You could ask him to turn them over and he probably would."),
              call("wrong", "You're paying $41 to flop a queen one time in eight."),
              shove("wrong", "Kings or aces, every time."),
            ],
            "The easy version of the last one.",
          ),
        ],
        "The play's the same and the doubt has gone.",
      ),
      twist(
        "maniac",
        "player",
        "It's a maniac.",
        [
          changed["queens-maniac-limp-raise"],
          act(
            "maniac-raise",
            ["choose", ["maniac"]],
            "$41 more to you, $145 behind him.",
            [
              fold(
                "wrong",
                "He'd do this with ace-jack. He'd do it with tens. He'd do it for a laugh.",
              ),
              call(
                "fine",
                "All right, but an ace or a king comes four times in ten and you'll hate it.",
              ),
              shove(
                "best",
                "You're ahead of what he does this with, and he doesn't fold much of it.",
              ),
            ],
            "Queens are a big favourite over a range with ace-jacks and tens in it.",
          ),
        ],
        "Same two cards, same $55. The bet isn't a trap when he makes it. It's Tuesday.",
      ),
    ],
    "A limp and a re-raise means aces from nearly everybody. Know who the exceptions are before it happens.",
  ),
  run(
    "jack-ten-no-raise",
    tags(2, "flop", "out", "limped", "deep", ["rec"]),
    "Jack-ten, raised and not",
    [
      spot["jack-ten-no-raise"],
      act(
        "start",
        ["choose", ["value-bet", "limp"]],
        "Three limpers, and your free [Jd Ts] has hit: [Jc 7d 3s]. $9, and you're first.",
        [
          check("fine", "You'll win a small one. Nobody's going to bet it for you."),
          bet("best", "$8. Jack-nine, jack-eight, sevens. Ace-jack would mostly have raised.", 0.9),
          bet("wrong", "$30 into $9.", 3.3, "huge"),
        ],
        "The good jacks aren't here, so a jack with a ten is one of the better ones.",
      ),
    ],
    [
      twist(
        "raised-pot",
        "action",
        "This time under the gun made it $10 before the flop and three of you called. You check, he bets $35, and one person calls.",
        [
          changed["jack-ten-raised-pot"],
          act(
            "raised",
            ["choose", ["kicker", "out-of-position"]],
            "Same flop. $35 to you, $111 in the middle.",
            [
              fold(
                "best",
                "Now ace-jack, queens and kings are all in somebody's hand, and he bets them into three people.",
              ),
              call("wrong", "24% needed and you've got about 19, first to act from here on."),
              raise("wrong", "The jacks that call are the ones that beat you.", 0.8),
            ],
            "If it were only his bet you'd be close to calling. The second man is what makes it easy.",
          ),
        ],
        "The flop and your hand are the same. The raise put the big hands back in the deck.",
      ),
      twist(
        "played-with",
        "action",
        "The limped pot again. You bet $8, under the gun makes it $35 and the next one *calls* it.",
        [
          changed["jack-ten-led-and-raised"],
          act(
            "raise-and-call",
            ["choose", ["overpair", "read"]],
            "$27 more to you, $87 in the middle.",
            [
              fold(
                "best",
                "One pair wins small limped pots, and this one has stopped being small.",
              ),
              call(
                "wrong",
                "24% needed. A raise and a cold call don't leave you anything like that.",
              ),
              shove("wrong", "Into two pair and a set."),
            ],
            "Anybody can have jack-seven when it cost $2. Somebody does.",
          ),
        ],
        "The limp that made your jack good is also why they can have two pair.",
      ),
    ],
    "How the money went in before the flop tells you which jacks are out there.",
  ),
  run(
    "six-four-bottom-two",
    tags(2, "turn", "out", "limped", "normal", ["rec", "station"]),
    "Three turns for a little two pair",
    [
      spot["six-four-bottom-two"],
      act(
        "start",
        ["choose", ["value-bet"]],
        "Free flop, [6h 4h] on [Ks 6c 4d]. You bet $9 and got two calls. The turn's the [Th]. $36.",
        [
          check("wrong", "Kings are sitting there waiting to be charged."),
          bet("best", "$25. Any king pays, and king-ten's the only new problem.", 0.7),
          shove("wrong", "$189 into $36 folds the kings."),
        ],
        "A ten did very little. Keep going.",
      ),
    ],
    [
      twist(
        "king",
        "board",
        "The turn's the [Kd] instead.",
        [
          changed["six-four-king-turn"],
          act(
            "king-turn",
            ["choose", ["paired-board", "showdown-value"]],
            "[Ks 6c 4d Kd], $36, you first.",
            [
              check(
                "best",
                "Kings and sixes, with the fours gone. Every king has three of them and every pair over six beats you.",
              ),
              bet("wrong", "$25. A king raises and nothing much else calls.", 0.7),
            ],
            "Your two pair became the board's pair and your six. Check and give up cheaply.",
          ),
        ],
        "They were calling with kings, and a king came. The hand you were beating now has you drawing nearly dead.",
      ),
      twist(
        "five",
        "board",
        "Or it's the [5s].",
        [
          changed["six-four-five-turn"],
          act(
            "five-turn",
            ["choose", ["value-bet", "scare-card"]],
            "[Ks 6c 4d 5s], $36.",
            [
              check(
                "fine",
                "Seven-three, three-deuce and eight-seven got there. It's understandable.",
              ),
              bet("best", "$25. The kings are still the biggest group, and they still pay.", 0.7),
              shove("wrong", "Now the straights are the only ones interested."),
            ],
            "It's a worse card than the ten and still a bet. If somebody raises, it's a straight and you can go.",
          ),
        ],
        "It looks scary, and the hands that were paying you didn't improve. The king looked friendly and ruined you.",
      ),
    ],
    "Ask what the card did to the hands that called, not how the board looks.",
  ),
  run(
    "queen-nine-huge-bet",
    tags(2, "flop", "in", "limped", "short", ["rec"]),
    "$30 into $9",
    [
      spot["queen-nine-huge-bet"],
      act(
        "start",
        ["choose", ["bet-sizing-tell", "pot-odds"]],
        "Limped pot, [Qc 9c] on [Qh 8d 3s]. A rec bets $30 into $9 and another one *calls*. $69, and it's you.",
        [
          fold(
            "best",
            "30% needed and you've got about 26. One of them loves his hand and the other one paid $30 to agree.",
          ),
          call("wrong", "You'd have to beat both of them, with a nine for a kicker."),
          shove("wrong", "$98. What worse hand calls it?"),
        ],
        "The pot was nine dollars. Nobody's stealing it for $30. He either loves his hand or is afraid of somebody else's. On your own against him it'd be close to a coin's width. With a caller in there too, it isn't.",
      ),
    ],
    [
      twist(
        "maniac",
        "player",
        "It's the maniac betting $30.",
        [
          changed["queen-nine-maniac-bets"],
          act(
            "maniac-bet",
            ["choose", ["maniac", "bluff-catcher"]],
            "$30 into $9, one call, and he's already looking at his phone.",
            [
              fold("wrong", "He's done this with six-high."),
              call(
                "best",
                "Top pair's a mile ahead of what he bets, and the caller knows what he's like too. Let him do it again.",
              ),
              shove(
                "fine",
                "You're ahead, and $68 more is soon gone. It does stop him betting the rest himself.",
              ),
            ],
            "From him it's a number he liked the sound of.",
          ),
        ],
        "The size only tells you something when the person means something by it.",
      ),
      twist(
        "small",
        "size",
        "The rec again, but he bets $7. It still gets called.",
        [
          changed["queen-nine-small-bet"],
          act(
            "seven",
            ["choose", ["pot-control", "pot-odds"]],
            "$7 to you, $23 in the middle.",
            [
              fold("wrong", "Top pair for $7."),
              call("best", "Eights, threes, worse queens. You're fine."),
              raise("fine", "$30 charges the gutshots. It chases off the eights too.", 0.8),
            ],
            "An ordinary bet from an ordinary hand.",
          ),
        ],
        "Four times cheaper, and a much worse hand on the other end of it.",
      ),
    ],
    "In a tiny pot, look at the dollars against the pot *and* at who's holding them.",
  ),
  run(
    "ace-four-free",
    tags(2, "flop", "out", "limped", "normal", ["rec"]),
    "One bet, one call, eight dollars",
    [
      spot["ace-four-free"],
      act(
        "start",
        ["choose", ["kicker", "pot-control"]],
        "[Ac 4s] in the big blind for nothing, on [Ad 9h 6d]. You check, a bet of $8, a call, two folds. $26.",
        [
          fold("fine", "You're often looking at a better ace."),
          call(
            "best",
            "24% needed and you've got a bit more. Keep it small and don't put in a second big bet.",
          ),
          raise(
            "wrong",
            "Worse aces are ace-three and ace-deuce. That's a lot of raise for two hands.",
            0.9,
          ),
        ],
        "Everybody limps an ace. Yours is one of the bad ones, so it's a hand for a cheap showdown.",
      ),
    ],
    [
      twist(
        "two-pair",
        "cards",
        "You've got [Ac 9s].",
        [
          changed["ace-nine-free"],
          act(
            "aces-up",
            ["choose", ["check-raise", "fast-play"]],
            "$8 to you, $26 in the middle.",
            [
              fold("wrong", "Aces and nines."),
              call("wrong", "Diamonds and eight-sevens are coming along for $8."),
              raise("best", "To $40. Every ace in here pays, and there are plenty.", 0.9),
            ],
            "All those aces with bad kickers used to be your problem. Now they're your income.",
          ),
        ],
        "The bet and the call mean what they meant: an ace, and something. You went from sharing it to beating it.",
      ),
      twist(
        "small-diamonds",
        "cards",
        "You've got [5d 4d].",
        [
          changed["diamonds-free"],
          act(
            "low-flush-draw",
            ["choose", ["flush-draw", "reverse-implied-odds"]],
            "$8 to you, $26.",
            [
              fold("fine", "Limped pots are full of diamonds bigger than yours."),
              call(
                "best",
                "The price is right today, and you close it. Keep the pot small when it comes in.",
              ),
              raise("wrong", "Five-high into two people with aces.", 0.9),
            ],
            "Good enough for $8. If a diamond comes and somebody puts $60 in, remember what everybody limps with.",
          ),
        ],
        "Another call, for another reason. The ace wanted a cheap showdown and this wants a cheap card.",
      ),
    ],
    "The same $8 can be a shrug, a chance to raise, or a ticket. Your cards decide which.",
  ),
  run(
    "ace-ten-one-came",
    tags(1, "flop", "in", "single", "normal", ["rec"], false),
    "How many came along",
    [
      spot["ace-ten-one-came"],
      act(
        "start",
        ["choose", ["value-bet", "heads-up"]],
        "You raised one limper to $14 with [Ad Td] and got just him. [Tc 8h 4s], he checks. $31.",
        [
          check("wrong", "This is what you raised for."),
          bet("best", "$19. Eights, fours, worse tens, gutshots.", 0.6),
          bet("wrong", "$60 and he remembers an appointment.", 2, "huge"),
        ],
        "Top pair, top kicker, last to act, one opponent. Three streets if he keeps calling and the board's quiet.",
      ),
    ],
    [
      twist(
        "three",
        "players",
        "The button and the big blind called too. Four of you.",
        [
          changed["ace-ten-three-came"],
          act(
            "four-way",
            ["choose", ["multiway", "value-bet"]],
            "Two checks to you, the button still behind. $57.",
            [
              check("wrong", "Three people get a free card, and nine-seven is delighted."),
              bet("best", "$35. More people with an eight or a gutshot, and more to protect.", 0.6),
              shove("wrong", "$186 into $57."),
            ],
            "Still ahead of the lot of them about half the time, which is twice your share.",
          ),
        ],
        "The bet stayed. The plan got shorter: heads-up you were hoping for three streets, and here it's one or two, and out if somebody raises.",
      ),
      twist(
        "ace-king",
        "cards",
        "Same crowd. You've got [Ad Kd].",
        [
          changed["ace-king-missed-three-came"],
          act(
            "missed",
            ["choose", ["multiway", "overcard"]],
            "[Tc 8h 4s], two checks, $57.",
            [
              check("best", "Nothing yet, and three people to get through."),
              bet("wrong", "$20. An eight calls. A ten calls. Somebody has one.", 0.35),
            ],
            "Heads-up a small bet's fine with this. With three of them there's always a pair.",
          ),
        ],
        "The crowd didn't stop the ace-ten betting. It stopped the ace-king.",
        "last",
      ),
    ],
    "More people means hands that hit still bet, and hands that missed stop.",
  ),
  run(
    "ace-eight-small-blind",
    tags(2, "pre", "out", "limped", "normal", ["station"], false),
    "Ace-eight from two chairs",
    [
      spot["ace-eight-small-blind"],
      act(
        "start",
        ["choose", ["out-of-position", "station"]],
        "A station limps the cutoff, the button folds, and you've got [As 8d] in the small blind.",
        [
          fold("wrong", "It's a dollar."),
          call("best", "See it for $1. You'll be first to act against somebody who doesn't fold."),
          raise(
            "fine",
            "You're a bit ahead of what she limps. It'll feel less clever when you miss.",
            { to: 16 },
          ),
        ],
        "The raise has to win by having the best hand at the end, from the worst seat. Ace-eight does that a bit more than half the time. Hardly worth the trouble.",
      ),
    ],
    [
      twist(
        "button",
        "position",
        "Same limp, same cards, and you're on the button.",
        [
          changed["ace-eight-button"],
          act(
            "on-the-button",
            ["choose", ["isolation", "in-position"]],
            "She limps and it's you, with only the blinds behind.",
            [
              fold("wrong", "You've got the seat, the better hand and the right opponent."),
              call("fine", "Cheap, and you've let the blinds in."),
              raise("best", "$14. She calls with every worse ace and you act last on all of it.", {
                to: 14,
              }),
            ],
            "Now when you miss you can check, and when you hit you can bet three times.",
          ),
        ],
        "She limps the same hands and calls with the same hands. The chair is worth more than the cards.",
      ),
      twist(
        "queen-tens",
        "cards",
        "Back in the small blind, with [Qc Qd].",
        [
          changed["queens-small-blind"],
          act(
            "queens",
            ["choose", ["isolation", "value-bet"]],
            "She's limped, and you've got a real hand.",
            [
              fold("wrong", "No."),
              call(
                "wrong",
                "You'd be letting the big blind in for free to be sneaky with someone who doesn't notice.",
              ),
              raise("best", "$16. She calls with anything, and you're ahead of anything.", {
                to: 16,
              }),
            ],
            "A bad seat costs you a little. Queens can afford it.",
          ),
        ],
        "The seat and the station are what they were. A hand good enough to win without help doesn't mind.",
      ),
    ],
    "Out of position you need the better hand. In position a decent one will do.",
  ),
  run(
    "eight-seven-and-the-button",
    tags(2, "pre", "middle", "limped", "deep", ["rec", "station"]),
    "Who's left behind you",
    [
      spot["eight-seven-and-the-button"],
      act(
        "start",
        ["choose", ["overlimp", "suited-connector"]],
        "Two limps, and you've got [8s 7s] in the cutoff. The button's a quiet rec.",
        [
          fold("wrong", "Two dollars, a crowd, and a hand that makes straights."),
          call("best", "This wants company and a cheap flop, and it's getting both."),
          raise(
            "fine",
            "$16 can buy you the button and a smaller field. These two don't fold much.",
            { to: 16 },
          ),
        ],
        "You're hoping to flop something nobody can see, in front of several people, for $2.",
      ),
    ],
    [
      twist(
        "maniac",
        "player",
        "The button's a maniac who raises limpers for sport.",
        [
          changed["eight-seven-maniac-behind"],
          act(
            "maniac-behind",
            ["choose", ["maniac", "limp"]],
            "Same two limps, same cards.",
            [
              fold(
                "best",
                "It isn't a $2 flop. It's a $16 or $20 one, and you'll find out after you've limped.",
              ),
              call(
                "fine",
                "If the limpers always come along, even $18 can be all right with eight-seven.",
              ),
              raise("wrong", "He re-raises and you've got eight-high.", { to: 16 }),
            ],
            "The hand's worth playing for $2. Look left before you assume that's what it costs.",
          ),
        ],
        "Your cards and the limpers stayed. The person who hasn't acted set the price.",
      ),
      twist(
        "aces",
        "cards",
        "The maniac's still there, and you look down at [As Ah].",
        [
          changed["aces-maniac-behind"],
          act(
            "aces-limp",
            ["choose", ["inducing", "maniac"]],
            "Two limps to you.",
            [
              fold("wrong", "I'll pretend I didn't see that."),
              call(
                "fine",
                "Risky and rather lovely: he raises, the limpers call, and you come back for the lot. When he doesn't, five people see a flop.",
              ),
              raise(
                "best",
                "$18. He re-raises that as well, and if he doesn't you've still got money in with aces.",
                { to: 18 },
              ),
            ],
            "Both can work. The raise doesn't need him to do anything.",
          ),
        ],
        "He was the reason to fold a minute ago. With aces he's the best thing that could be sitting there.",
        "last",
      ),
    ],
    "Before you put in $2, look at everyone who can make it $20.",
  ),
  run(
    "nine-eight-limped-and-raised",
    tags(2, "pre", "middle", "single", "normal", ["rec", "station"]),
    "You limped along. The button didn't",
    [
      spot["nine-eight-limped-and-raised"],
      act(
        "start",
        ["choose", ["implied-odds", "suited-connector"]],
        "You limped behind with [9s 8s]. The button makes it $20, the station calls, the first limper calls. $18 to you, and you close it. $63.",
        [
          fold("fine", "It's only two dollars gone."),
          call("best", "Four to a flop, a suited hand, and nobody left to raise."),
          raise("wrong", "$70 with nine-high at two people who don't fold.", { to: 70 }),
        ],
        "22% needed and it's about what you've got, with $180 behind for the flops that love you.",
      ),
    ],
    [
      twist(
        "nobody",
        "action",
        "Nobody calls in between. It's you and the button.",
        [
          changed["nine-eight-nobody-calls"],
          act(
            "heads-up",
            ["choose", ["out-of-position", "pot-odds"]],
            "$18 to you, $27 in the middle.",
            [
              fold(
                "best",
                "40% needed and you've got about 37, out of position, against somebody who raised two limpers.",
              ),
              call("fine", "It's only a little short. Then you check and fold most flops."),
              raise("wrong", "A bluff out of a limp. He'll look you up.", { to: 50 }),
            ],
            "A hand like this gets paid by a crowd. There isn't one.",
          ),
        ],
        "Your cards are the same. The callers were paying for most of your ticket, and now they've gone.",
      ),
      twist(
        "ace-eight",
        "cards",
        "The callers are back. You limped [As 8c] instead.",
        [
          changed["ace-eight-limped-and-raised"],
          act(
            "offsuit",
            ["choose", ["domination", "multiway"]],
            "$18 to you, $63 in the middle.",
            [
              fold(
                "best",
                "A shade short on the price, and when an ace comes you won't know where you are.",
              ),
              call("fine", "It's a point or so. It's the rest of the hand that costs."),
              raise("wrong", "$70 to be called by better aces.", { to: 70 }),
            ],
            "Nine-eight wins its share with straights and flushes. Ace-eight wins with one pair, in a four-way pot, against people who also play aces.",
          ),
        ],
        "It looks like the better hand and it's the worse one here.",
      ),
    ],
    "Before you call a raise after limping, ask who's paying for it and what you'll have when you win.",
  ),
  drill(
    "two-limps-on-the-button",
    undefined,
    tags(2, "pre", "in", "limped", "normal", ["rec"]),
    sort(
      "hands",
      ["choose", ["isolation", "overlimp"]],
      "Two ordinary limpers in front, you're on the button, $200 each. Where does each hand go?",
      { raise: "Raise", along: "Limp along", fold: "Fold" },
      [
        item("queens", "[Qh Qd]", "raise"),
        item(
          "ace-jack",
          "[As Jc]",
          "raise",
          undefined,
          "Ahead of what they limp, and it makes strong top pairs.",
        ),
        item("king-queen", "[Kd Qs]", "raise"),
        item(
          "threes",
          "[3h 3c]",
          "along",
          undefined,
          "Hoping for a three, and a crowd to pay for it.",
        ),
        item(
          "suited-ace",
          "[Ad 4d]",
          "along",
          undefined,
          "It makes the best flush, and nothing else you'd be proud of.",
        ),
        item("nine-eight", "[9c 8c]", "along"),
        item(
          "king-seven",
          "[Kh 7d]",
          "fold",
          undefined,
          "A king with a bad kicker in a four-way pot is how money leaves.",
        ),
        item("queen-six", "[Qs 6h]", "fold"),
      ],
      "Good big cards raise to get one of them alone. Hands that make straights, flushes and sets pay $2 for a crowd. Bad big cards do neither.",
    ),
  ),
  drill(
    "paint-the-big-blind",
    undefined,
    tags(2, "pre", "out", "limped", "normal", ["rec"]),
    paint(
      "raise",
      ["choose", ["isolation", "out-of-position", "linear"]],
      "Three recs limp and you're in the big blind, where checking is free. Paint what you'd raise to $20.",
      {
        must: "TT+, AQs+, AQo+",
        not: "22-66, 54s, 65s, 76s, 87s, 98s, A2o-A9o, K2o-KTo, Q2o-QTo, J2o-JTo, A2s-A7s",
      },
      "Tens and up, ace-queen and up. Ace-jack suited, king-queen suited and nines are up to you. Small pairs and suited cards already have what they wanted: a cheap flop and a crowd. You'll be first to act, so a raise has to be for value.",
    ),
  ),
  drill(
    "what-to-bet-into-limpers",
    undefined,
    tags(1, "flop", "out", "limped", "normal", ["rec"]),
    pick(
      "hands",
      ["choose", ["value-bet", "limp"]],
      "Four limpers and your big blind, $10 in the middle, flop [Ks 9d 4c]. You're first. Which of these do you bet $8 with?",
      [
        yes("king-jack", "[Kh Jd]", "The better kings mostly raised."),
        yes("nine-four", "[9h 4h]", "Nobody will ever believe it."),
        yes("fours", "[4h 4d]", "Yes. For as much as they'll pay."),
        no("nine-six", "[9c 6c]", "Second pair, four people behind. See if it's checked."),
        no("ace-queen", "[Ad Qh]", "Nothing yet, and someone out of four has something."),
        no(
          "eight-seven",
          "[8h 7h]",
          "No pair, a backdoor or two, and four people who'd call. Free is a better price.",
        ),
      ],
      "If you've hit it properly, bet it: nobody else will. If you've hit it a bit, check. If you've missed, there's only ten dollars to steal and four people guarding it.",
    ),
  ),
  drill(
    "say-the-limped-plan",
    spot["jack-ten-no-raise"],
    tags(3, "flop", "out", "limped", "deep", ["rec"]),
    say(
      "plan",
      ["goal", ["line", "pot-control"]],
      "Your free [Jd Ts] on [Jc 7d 3s], three limpers behind. Say how many bets you've got in you, what a raise means, and which turn cards make you stop.",
      [
        "One bet now, about the pot, and a second if it's quiet",
        "It's a hand for a $40 pot, not a $400 one",
        "A raise is two pair or better, so fold",
        "Aces, kings and queens slow you down, and so does another seven",
      ],
      "I bet $8 because nobody else will. If one or two call and the turn's small, I bet again, maybe $20. A king or a queen and I check. If anyone raises me I fold, because in a limped pot jack-seven is a real hand. I'm trying to win forty dollars.",
      "People go broke in limped pots because they never decided how big the hand was. Decide on the flop, when it's nine dollars.",
    ),
  ),
];

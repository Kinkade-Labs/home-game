/** Raised pots with two or more people still in: who bets, who calls, and what's left worth betting. */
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
  later,
  no,
  number,
  paint,
  pick,
  pre,
  raise,
  run,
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
  "queens-nine-high": {
    hero: "BTN",
    cards: "Qs Qh",
    villains: { HJ: { type: "rec" }, BB: { type: "station" } },
    line: {
      pre: "HJ call, BTN raise 14, SB fold, BB call, HJ call",
      flop: { cards: "9c 6d 2h", acts: "BB check, HJ check, BTN bet 25, BB call, HJ call" },
      turn: { card: "Kc", acts: "BB check, HJ check, BTN bet 55, BB call, HJ call" },
      river: { card: "9d", acts: "BB check, HJ check" },
    },
  },
  "aces-and-two-callers": {
    stack: 300,
    hero: "SB",
    cards: "As Ad",
    villains: { CO: { type: "rec" }, BTN: { type: "station" } },
    line: {
      pre: "CO raise 10, BTN call, SB raise 50, BB fold, CO call, BTN call",
      flop: { cards: "Jd Tc 6c", acts: "SB bet 90, CO call, BTN call" },
      turn: { card: "2h", acts: "" },
    },
  },
  "eights-after-silence": {
    hero: "BB",
    cards: "8s 8h",
    villains: { UTG: { type: "rec" }, HJ: { type: "rec" }, BTN: { type: "station" } },
    line: {
      pre: "UTG raise 10, HJ call, BTN call, SB fold, BB call",
      flop: { cards: "Td 5c 2h", acts: "BB check, UTG check, HJ check, BTN check" },
      turn: { card: "3c", acts: "BB bet 20, UTG fold, HJ call, BTN call" },
      river: { card: "Kd", acts: "" },
    },
  },
  "eight-seven-two-pair": {
    stack: 300,
    hero: "BB",
    cards: "8c 7c",
    villains: { UTG: { type: "reg" }, CO: { type: "rec" }, BTN: { type: "rec" } },
    line: {
      pre: "UTG raise 10, CO call, BTN call, SB fold, BB call",
      flop: {
        cards: "Qs 8d 7s",
        acts: "BB check, UTG bet 25, CO call, BTN fold, BB raise 110, UTG call, CO call",
      },
      turn: { card: "9s", acts: "BB check, UTG check, CO allin" },
    },
  },
  "king-ten-nit-bets": {
    hero: "BTN",
    cards: "Kh Th",
    villains: { UTG: { type: "nit" }, HJ: { type: "rec" }, BB: { type: "rec" } },
    line: {
      pre: "UTG raise 12, HJ call, BTN call, SB fold, BB call",
      flop: { cards: "Kd 9s 4c", acts: "BB check, UTG bet 35, HJ call" },
    },
  },
  "nut-draw-gets-there": {
    stack: 300,
    hero: "BB",
    cards: "Ah 6h",
    villains: { UTG: { type: "rec" }, HJ: { type: "station" }, BTN: { type: "rec" } },
    line: {
      pre: "UTG raise 10, HJ call, BTN call, SB fold, BB call",
      flop: { cards: "Kh 9h 4s", acts: "BB check, UTG bet 25, HJ call, BTN fold, BB call" },
      turn: { card: "2c", acts: "BB check, UTG bet 75, HJ call, BB call" },
      river: { card: "3h", acts: "" },
    },
  },
  "ace-ten-overcall": {
    stack: 300,
    hero: "BTN",
    cards: "Ac Tc",
    villains: { SB: { type: "rec" }, CO: { type: "station" } },
    line: {
      pre: "CO call, BTN raise 14, SB call, BB fold, CO call",
      flop: { cards: "Ts 7d 3h", acts: "SB check, CO check, BTN bet 25, SB call, CO call" },
      turn: { card: "5s", acts: "SB check, CO check, BTN bet 60, SB call, CO call" },
      river: { card: "4s", acts: "SB bet 90, CO allin" },
    },
  },
  "ace-king-turned-ace": {
    stack: 300,
    hero: "BTN",
    cards: "As Kh",
    villains: { SB: { type: "rec" }, BB: { type: "station" }, CO: { type: "rec" } },
    line: {
      pre: "CO call, BTN raise 14, SB call, BB call, CO call",
      flop: { cards: "Jh 8h 4c", acts: "SB check, BB check, CO check, BTN check" },
      turn: {
        card: "Ac",
        acts: "SB check, BB check, CO check, BTN bet 35, SB fold, BB call, CO call",
      },
      river: { card: "7h", acts: "BB bet 75, CO call" },
    },
  },
  "jack-ten-flopped-straight": {
    stack: 300,
    hero: "BTN",
    cards: "Js Ts",
    villains: { SB: { type: "rec" }, HJ: { type: "rec" }, CO: { type: "rec" } },
    line: {
      pre: "HJ raise 10, CO call, BTN call, SB call, BB fold",
      flop: {
        cards: "Qh 9h 8c",
        acts: "SB check, HJ bet 25, CO call, BTN raise 110, SB fold, HJ call, CO call",
      },
      turn: { card: "2h", acts: "HJ allin, CO call" },
    },
  },
  "nine-eight-trips": {
    stack: 300,
    hero: "BB",
    cards: "9d 8d",
    villains: { UTG: { type: "reg" }, CO: { type: "rec" }, BTN: { type: "station" } },
    line: {
      pre: "UTG raise 10, CO call, BTN call, SB fold, BB call",
      flop: {
        cards: "9s 9c 4h",
        acts: "BB check, UTG bet 15, CO call, BTN call, BB raise 80, UTG call, CO fold, BTN call",
      },
      turn: { card: "Kd", acts: "" },
    },
  },
  "jacks-and-an-ace": {
    hero: "BTN",
    cards: "Jh Jc",
    villains: { HJ: { type: "rec" }, BB: { type: "rec" } },
    line: {
      pre: "HJ call, BTN raise 14, SB fold, BB call, HJ call",
      flop: { cards: "Ac 8d 3s", acts: "BB check, HJ check, BTN check" },
      turn: { card: "5h", acts: "BB check, HJ check, BTN bet 20, BB call, HJ call" },
      river: { card: "9c", acts: "BB check, HJ check" },
    },
  },
  "nine-eight-draw-raised": {
    hero: "BTN",
    cards: "9d 8d",
    villains: { SB: { type: "rec" }, UTG: { type: "reg" }, CO: { type: "rec" } },
    line: {
      pre: "UTG raise 10, CO call, BTN call, SB call, BB fold",
      flop: { cards: "Kd 6d 2s", acts: "SB bet 20, UTG raise 70, CO fold" },
    },
  },
  "ace-queen-side-pot": {
    stack: 300,
    hero: "BTN",
    cards: "As Qs",
    villains: { HJ: { type: "rec" }, BB: { type: "whale", stack: 55 } },
    line: {
      pre: "HJ raise 10, BTN call, SB fold, BB call",
      flop: { cards: "Qd 8d 3c", acts: "BB allin, HJ call, BTN call" },
      turn: { card: "5h", acts: "HJ check" },
    },
  },
  "queen-jack-gutshot": {
    stack: 300,
    hero: "BTN",
    cards: "Qc Jc",
    villains: { SB: { type: "rec" }, HJ: { type: "rec" }, CO: { type: "station" } },
    line: {
      pre: "HJ raise 10, CO call, BTN call, SB call, BB fold",
      flop: { cards: "Kd 9s 4c", acts: "SB check, HJ bet 15, CO call, BTN call, SB fold" },
      turn: { card: "7h", acts: "HJ bet 60, CO call" },
    },
  },
  "king-queen-all-clubs": {
    hero: "BTN",
    cards: "Ks Qh",
    villains: { UTG: { type: "rec" }, SB: { type: "rec" }, BB: { type: "rec" } },
    line: {
      pre: "UTG call, BTN raise 14, SB call, BB call, UTG call",
      flop: {
        cards: "Kc 8c 4c",
        acts: "SB check, BB check, UTG check, BTN bet 25, SB fold, BB call, UTG call",
      },
      turn: { card: "2c", acts: "BB bet 50, UTG call" },
    },
  },
  "sevens-on-ace-high": {
    stack: 300,
    hero: "BTN",
    cards: "7s 7c",
    villains: { UTG: { type: "station" }, HJ: { type: "rec" }, BB: { type: "rec" } },
    line: {
      pre: "UTG call, HJ call, BTN raise 16, SB fold, BB fold, UTG call, HJ call",
      flop: { cards: "Ad 7h 2c", acts: "UTG check, HJ check, BTN bet 30, UTG call, HJ call" },
      turn: { card: "Jd", acts: "UTG check, HJ check, BTN bet 85, UTG call, HJ call" },
      river: { card: "Js", acts: "UTG check, HJ check" },
    },
  },
  "queen-jack-monster-draw": {
    hero: "SB",
    cards: "Qd Jd",
    villains: { UTG: { type: "rec" }, BTN: { type: "rec" }, HJ: { type: "rec" } },
    line: {
      pre: "UTG raise 10, HJ call, BTN call, SB call, BB fold",
      flop: { cards: "Td 9d 3c", acts: "SB check, UTG bet 30, HJ fold, BTN raise 90" },
    },
  },
  "king-queen-check-raised": {
    stack: 300,
    hero: "BTN",
    cards: "Kd Qc",
    villains: { SB: { type: "rec" }, CO: { type: "station" }, BB: { type: "rec" } },
    line: {
      pre: "CO call, BTN raise 14, SB call, BB call, CO call",
      flop: {
        cards: "Kh 7s 5d",
        acts: "SB check, BB check, CO check, BTN bet 30, SB raise 95, BB fold, CO call",
      },
    },
  },
  "tens-low-flop": {
    hero: "BTN",
    cards: "Tc Ts",
    villains: { HJ: { type: "rec" }, BB: { type: "rec" } },
    line: {
      pre: "HJ call, BTN raise 14, BB call, HJ call",
      flop: { cards: "8h 5d 3c", acts: "BB check, HJ check" },
    },
  },
  "little-clubs": {
    stack: 300,
    hero: "BB",
    cards: "6c 5c",
    villains: { UTG: { type: "rec" }, HJ: { type: "rec" }, BTN: { type: "rec" } },
    line: {
      pre: "UTG raise 10, HJ call, BTN call, SB fold, BB call",
      flop: { cards: "Kc 9c 2d", acts: "BB check, UTG bet 35, HJ call, BTN fold" },
    },
  },
  "king-queen-on-a-queen": {
    stack: 300,
    hero: "BTN",
    cards: "Ks Qd",
    villains: { HJ: { type: "rec" }, CO: { type: "station" }, BB: { type: "rec" } },
    line: {
      pre: "HJ raise 10, CO call, BTN call, SB fold, BB call",
      flop: { cards: "Qc 8h 4d", acts: "BB check, HJ bet 15, CO call" },
    },
  },
  "one-bet-four-hands": {
    stack: 300,
    hero: "BB",
    cards: "Jh Td",
    villains: { UTG: { type: "rec" }, CO: { type: "rec" }, BTN: { type: "rec" } },
    line: {
      pre: "UTG raise 10, CO call, BTN call, SB fold, BB call",
      flop: { cards: "Js 9s 5d", acts: "BB check, UTG bet 35, CO call, BTN fold" },
    },
  },
  "king-ten-quiet-river": {
    hero: "BTN",
    cards: "Kc Tc",
    villains: { HJ: { type: "rec" }, BB: { type: "rec" } },
    line: {
      pre: "HJ call, BTN raise 14, SB fold, BB call, HJ call",
      flop: { cards: "Kd 7s 4h", acts: "BB check, HJ check, BTN bet 25, BB call, HJ call" },
      turn: { card: "9c", acts: "BB check, HJ check, BTN check" },
      river: { card: "2d", acts: "BB check, HJ check" },
    },
  },
  "seven-six-open-ender": {
    stack: 300,
    hero: "BTN",
    cards: "7h 6h",
    villains: { HJ: { type: "rec" }, CO: { type: "station" }, BB: { type: "rec" } },
    line: {
      pre: "HJ raise 10, CO call, BTN call, SB fold, BB call",
      flop: { cards: "Ks 8s 5c", acts: "BB check, HJ bet 35, CO call" },
    },
  },
  "queen-jack-missed": {
    hero: "BTN",
    cards: "Qh Jh",
    villains: { HJ: { type: "rec" }, BB: { type: "station" } },
    line: {
      pre: "HJ call, BTN raise 14, SB fold, BB call, HJ call",
      flop: { cards: "Th 8h 3c", acts: "BB check, HJ check, BTN bet 20, BB call, HJ call" },
      turn: { card: "2s", acts: "BB check, HJ check, BTN bet 50, BB call, HJ call" },
      river: { card: "5d", acts: "BB check, HJ check" },
    },
  },
  "kings-under-the-gun": {
    stack: 300,
    hero: "UTG",
    cards: "Kc Ks",
    villains: { HJ: { type: "rec" }, CO: { type: "station" }, BTN: { type: "rec" } },
    line: {
      pre: "UTG raise 12, HJ call, CO call, BTN call",
      flop: { cards: "Jd 7s 2h", acts: "" },
    },
  },
  "jack-nine-callers-behind": {
    hero: "BB",
    cards: "Jd 9d",
    villains: { UTG: { type: "rec" }, HJ: { type: "rec" }, BTN: { type: "rec" } },
    line: {
      pre: "UTG raise 10, HJ call, BTN call, SB fold, BB call",
      flop: { cards: "Jh 6s 3c", acts: "BB check, UTG bet 30, HJ call, BTN call" },
    },
  },
  "kings-and-a-short-stack": {
    stack: 300,
    hero: "BTN",
    cards: "Kc Kd",
    villains: { HJ: { type: "whale", stack: 45 }, BB: { type: "rec" } },
    line: {
      pre: "HJ raise 10, BTN raise 35, SB fold, BB call, HJ allin, BTN call, BB call",
      flop: { cards: "Ts 6h 3d", acts: "BB check" },
    },
  },
  "aces-first-in": {
    stack: 300,
    hero: "HJ",
    cards: "As Ah",
    villains: {
      CO: { type: "rec" },
      BTN: { type: "station" },
      SB: { type: "rec" },
      BB: { type: "whale" },
    },
    line: { pre: "UTG fold" },
  },
  "ace-king-first-of-four": {
    stack: 400,
    hero: "SB",
    cards: "Ac Ks",
    villains: { UTG: { type: "rec" }, HJ: { type: "station" }, BTN: { type: "rec" } },
    line: {
      pre: "UTG call, HJ call, BTN call, SB raise 20, BB fold, UTG call, HJ call, BTN call",
      flop: { cards: "Kd Qd 6s", acts: "SB bet 45, UTG call, HJ raise 150, BTN fold" },
    },
  },
  "eights-on-king-high": {
    stack: 300,
    hero: "BB",
    cards: "8c 8d",
    villains: { UTG: { type: "rec" }, HJ: { type: "rec" }, BTN: { type: "station" } },
    line: {
      pre: "UTG raise 10, HJ call, BTN call, SB fold, BB call",
      flop: { cards: "Kh 7s 2d", acts: "BB check, UTG bet 45, HJ call, BTN fold" },
    },
  },
  "ten-nine-flush-river": {
    stack: 300,
    hero: "BTN",
    cards: "Th 9h",
    villains: { UTG: { type: "rec" }, CO: { type: "rec" } },
    line: {
      pre: "UTG raise 10, CO call, BTN call, SB fold, BB fold",
      flop: { cards: "Kh 7h 4c", acts: "UTG bet 20, CO call, BTN call" },
      turn: { card: "2s", acts: "UTG check, CO check, BTN check" },
      river: { card: "Qh", acts: "UTG bet 45, CO call" },
    },
  },
  "ace-king-three-callers": {
    stack: 300,
    hero: "BTN",
    cards: "Ac Kd",
    villains: { SB: { type: "rec" }, BB: { type: "rec" }, CO: { type: "rec" } },
    line: {
      pre: "CO call, BTN raise 14, SB call, BB call, CO call",
      flop: { cards: "Qh 7s 3d", acts: "SB check, BB check, CO check" },
    },
  },
  "jacks-second-barrel": {
    stack: 300,
    hero: "BB",
    cards: "Js Jc",
    villains: { UTG: { type: "rec" }, CO: { type: "rec" }, BTN: { type: "station" } },
    line: {
      pre: "UTG raise 10, CO call, BTN call, SB fold, BB call",
      flop: { cards: "9h 6c 2s", acts: "BB check, UTG bet 25, CO call, BTN fold, BB call" },
      turn: { card: "Kd", acts: "BB check, UTG bet 90, CO call" },
    },
  },
  "ace-ten-spades-missed": {
    hero: "BTN",
    cards: "As Ts",
    villains: { CO: { type: "station" }, BB: { type: "rec" } },
    line: {
      pre: "CO call, BTN raise 14, SB fold, BB call, CO call",
      flop: { cards: "Js 8s 4d", acts: "BB check, CO check, BTN bet 25, BB call, CO call" },
      turn: { card: "8h", acts: "BB check, CO check, BTN check" },
      river: { card: "3c", acts: "BB check, CO check" },
    },
  },
});

const changed = {
  "tens-five-ways": change(spot["tens-low-flop"], "tens-five-ways", {
    villains: { CO: { type: "rec" }, SB: { type: "rec" } },
    line: {
      pre: "HJ call, CO call, BTN raise 14, SB call, BB call, HJ call, CO call",
      flop: { cards: "8h 5d 3c", acts: "SB check, BB check, HJ check, CO check" },
    },
  }),
  "tens-ace-queen-flop": change(spot["tens-low-flop"], "tens-ace-queen-flop", {
    line: { flop: { cards: "Ah Qd 8c", acts: "BB check, HJ check" } },
  }),
  "tens-bet-and-called": change(spot["tens-low-flop"], "tens-bet-and-called", {
    line: { flop: { cards: "8h 5d 3c", acts: "BB bet 35, HJ call" } },
  }),
  "ace-high-clubs": change(spot["little-clubs"], "ace-high-clubs", { cards: "Ac 5c" }),
  "ace-high-clubs-raised": change(spot["little-clubs"], "ace-high-clubs-raised", {
    cards: "Ac 5c",
    line: { flop: { cards: "Kc 9c 2d", acts: "BB check, UTG bet 35, HJ raise 110, BTN fold" } },
  }),
  "little-clubs-raised": change(spot["little-clubs"], "little-clubs-raised", {
    line: { flop: { cards: "Kc 9c 2d", acts: "BB check, UTG bet 35, HJ raise 110, BTN fold" } },
  }),
  "king-queen-nit-bets": change(spot["king-queen-on-a-queen"], "king-queen-nit-bets", {
    villains: { HJ: { type: "nit" } },
  }),
  "king-queen-bet-big": change(spot["king-queen-on-a-queen"], "king-queen-bet-big", {
    line: { flop: { cards: "Qc 8h 4d", acts: "BB check, HJ bet 45, CO call" } },
  }),
  "one-bet-fives": change(spot["one-bet-four-hands"], "one-bet-fives", { cards: "5h 5c" }),
  "one-bet-ace-spades": change(spot["one-bet-four-hands"], "one-bet-ace-spades", {
    cards: "As 4s",
  }),
  "one-bet-queens": change(spot["one-bet-four-hands"], "one-bet-queens", { cards: "Qh Qc" }),
  "king-ten-stations": change(spot["king-ten-quiet-river"], "king-ten-stations", {
    villains: { HJ: { type: "station" }, BB: { type: "station" } },
  }),
  "king-five-quiet-river": change(spot["king-ten-quiet-river"], "king-five-quiet-river", {
    cards: "Kc 5c",
  }),
  "king-ten-river-bet": change(spot["king-ten-quiet-river"], "king-ten-river-bet", {
    line: { river: { card: "2d", acts: "BB bet 60, HJ call" } },
  }),
  "seven-six-of-spades": change(spot["seven-six-open-ender"], "seven-six-of-spades", {
    cards: "7s 6s",
  }),
  "seven-six-turn": change(spot["seven-six-open-ender"], "seven-six-turn", {
    line: {
      flop: { cards: "Ks 8s 5c", acts: "BB check, HJ bet 35, CO call, BTN call, BB fold" },
      turn: { card: "2d", acts: "HJ bet 120, CO call" },
    },
  }),
  "kings-on-the-button": change(spot["kings-under-the-gun"], "kings-on-the-button", {
    hero: "BTN",
    villains: { UTG: { type: "rec" }, HJ: { type: "station" }, CO: { type: "rec" } },
    line: {
      pre: "UTG call, HJ call, CO call, BTN raise 12, SB fold, BB fold, UTG call, HJ call, CO call",
      flop: { cards: "Jd 7s 2h", acts: "UTG check, HJ check, CO check" },
    },
  }),
  "kings-raised-and-called": change(spot["kings-under-the-gun"], "kings-raised-and-called", {
    line: { flop: { cards: "Jd 7s 2h", acts: "UTG bet 30, HJ raise 100, CO allin, BTN fold" } },
  }),
  "jack-nine-one-caller": change(spot["jack-nine-callers-behind"], "jack-nine-one-caller", {
    line: { flop: { cards: "Jh 6s 3c", acts: "BB check, UTG bet 30, HJ call, BTN fold" } },
  }),
  "jack-nine-alone": change(spot["jack-nine-callers-behind"], "jack-nine-alone", {
    line: { flop: { cards: "Jh 6s 3c", acts: "BB check, UTG bet 30, HJ fold, BTN fold" } },
  }),
  "eights-flop-a-set": change(spot["eights-on-king-high"], "eights-flop-a-set", {
    line: { flop: { cards: "Kh 8s 2d", acts: "BB check, UTG bet 45, HJ call, BTN fold" } },
  }),
  "eights-over-the-board": change(spot["eights-on-king-high"], "eights-over-the-board", {
    line: { flop: { cards: "6h 5s 2d", acts: "BB check, UTG bet 45, HJ call, BTN fold" } },
  }),
  "sevens-flush-river": change(spot["ten-nine-flush-river"], "sevens-flush-river", {
    cards: "7c 7d",
  }),
  "sevens-flush-raised": change(spot["ten-nine-flush-river"], "sevens-flush-raised", {
    cards: "7c 7d",
    line: { river: { card: "Qh", acts: "UTG bet 45, CO raise 150" } },
  }),
  "ace-king-one-caller": change(spot["ace-king-three-callers"], "ace-king-one-caller", {
    villains: { SB: undefined, BB: undefined },
    line: { pre: "CO call, BTN raise 14, CO call", flop: { cards: "Qh 7s 3d", acts: "CO check" } },
  }),
  "ace-king-led-into-three": change(spot["ace-king-three-callers"], "ace-king-led-into-three", {
    line: { flop: { cards: "Qh 7s 3d", acts: "SB check, BB bet 30, CO call" } },
  }),
};

export const MULTIWAY: DrillItem[] = [
  drill(
    "queens-nine-high",
    spot["queens-nine-high"],
    tags(2, "river", "in", "single", "normal", ["rec", "station"]),
    act(
      "flop",
      ["choose", ["overpair", "value-bet"], flop(2)],
      "You made it $14 over a limp and both of them came. $43 in there, two checks.",
      [
        check("wrong", "Two people get a free card, and nines and sixes would have paid."),
        bet(
          "best",
          "$25. Any nine, any six, any pair in the pocket that doesn't believe you.",
          0.6,
        ),
        bet("wrong", "$85 leaves you alone with the hands that beat queens.", 2, "huge"),
      ],
      "Nearly every pair they can have is under yours, and there's nobody left to act. Bet something a six will call.",
    ),
    act(
      "turn",
      ["choose", ["overcard", "barrel"], turn(2)],
      "Both of them called $25. The [Kc] comes and they check again. $118 now.",
      [
        check("fine", "Careful, and not terrible. It lets every nine and six off, though."),
        bet(
          "best",
          "$55. The hands that called the flop had a nine or a six in them, not a bare king.",
          0.45,
        ),
        shove("wrong", "$161 into $118 with one pair. Now you do only hear from kings and better."),
      ],
      "A king is on the board and it's hardly in their hands. King-queen and king-jack without a pair mostly folded to $25. Ask what called you, then ask what the card did to *that*.",
    ),
    act(
      "river",
      ["choose", ["thin-value", "paired-board"]],
      "They both called again. The river's the [9d]. $283 in the middle, $106 behind, two checks.",
      [
        check(
          "best",
          "You've still got the best hand about one time in three against the pair of them, in a $283 pot, and it's free.",
        ),
        bet(
          "fine",
          "$85. A six pays it sometimes. Every nine pays it, and there are plenty of those here.",
          0.3,
        ),
        shove(
          "wrong",
          "The rec folds everything but a nine, and you've stopped being paid by sixes.",
        ),
      ],
      "What called $25 and then $55? Mostly nines, and the [9d] just made all of them three of a kind. There were three nines left for them to hold and now there are two, which helps a bit and not enough. If you've watched this rec pay off with sixes, and you think he'd have bet a nine himself, the small bet is fine. Otherwise turn them over.",
    ),
  ),
  drill(
    "aces-and-two-callers",
    spot["aces-and-two-callers"],
    tags(2, "turn", "out", "3bet", "deep", ["rec", "station"]),
    act(
      "flop",
      ["choose", ["3-bet-pot", "spr", "overpair"], flop(0)],
      "You re-raised to $50 and got both of them. $152 in the middle, $250 behind, and you're first on [Jd Tc 6c].",
      [
        check(
          "wrong",
          "Neither has shown you they'll bet it for you, and half the deck helps somebody.",
        ),
        bet("best", "$90. Jacks, tens and draws all come along, and the turn finishes it.", 0.6),
        shove(
          "fine",
          "$250 into $152 is clumsy, but against people who don't fold jacks it's hardly a mistake.",
        ),
      ],
      "There's less than two pots behind. With aces against two people who like calling, the money's going in, and the only question is whether it takes one bet or two.",
    ),
    number(
      "left",
      ["goal", ["spr"], flop(3)],
      "You bet $90 and they both called. You've got $160 left. What share of the pot is that?",
      [38, 4, "%"],
      "$152 plus three lots of $90 is $422, and $160 is 38% of it. Whoever calls the rest is putting in $160 to win $742 or so, and needs about 22%. Remember that number for the next card.",
    ),
    act(
      "turn",
      ["choose", ["commitment"]],
      "The turn's the [2h]. $422 in the middle, $160 behind.",
      [
        check("wrong", "It gives two draws the river for nothing in the biggest pot of the night."),
        bet(
          "wrong",
          "$40 leaves $120 behind in a pot of over $500. You can't fold later, so don't pretend.",
          0.1,
        ),
        shove(
          "best",
          "Jacks, tens and bare draws all pay it, and hardly any of them can afford to.",
        ),
      ],
      "A deuce changed nothing. A caller needs 22%, and ace-jack has about one chance in twenty. [Kc Qc], with a flush draw and a straight draw, is the sort of hand that has the price. When what's left is less than half the pot and you're ahead of nearly everything that calls, all in *is* the normal-sized bet.",
    ),
  ),
  drill(
    "eights-after-silence",
    spot["eights-after-silence"],
    tags(2, "river", "out", "single", "normal", ["rec", "station"]),
    act(
      "flop",
      ["choose", ["showdown-value", "pot-control"], flop(0)],
      "Four of you, $41, and you've got second pair of a sort: eights under the ten. You're first.",
      [
        check("best", "Three people haven't spoken and one of them raised. Listen first."),
        bet(
          "wrong",
          "$20 into three people. A ten calls, fives might, and you act first for two more streets.",
          0.5,
        ),
      ],
      "Against any one of them eights are doing well. Against all three it's about a one-in-four hand, which is what you'd have for turning up.",
    ),
    act(
      "turn",
      ["choose", ["thin-value", "equity-denial"], turn(0)],
      "It gets checked all the way round. The turn's the [3c]. Still $41, still you first.",
      [
        check(
          "fine",
          "Cheap, and you'll win some. You're letting two overcards have a second free look each.",
        ),
        bet(
          "best",
          "$20. Three people have told you they don't love a ten. Fives, sevens and hope can call.",
          0.5,
        ),
        bet("wrong", "$80 gets rid of everything you beat.", 2, "huge"),
      ],
      "What changed is what you know. A ten usually bets that flop once everyone's checked to it, so your eights are the best hand a lot more often than they were a minute ago.",
    ),
    act(
      "river",
      ["choose", ["showdown-value"]],
      "The raiser folds and the other two call. The river's the [Kd]. $101 in there.",
      [
        check(
          "best",
          "You're after a cheap showdown. A king or a slow ten beats you and the rest folds to a bet.",
        ),
        bet("wrong", "$35 into two people who both called the turn. Not much worse can pay.", 0.35),
      ],
      "The turn bet was for when they had nothing. They called, so they've got something, and a king landed on top. If one of them bets big, let it go.",
    ),
  ),
  drill(
    "eight-seven-two-pair",
    spot["eight-seven-two-pair"],
    tags(3, "turn", "out", "single", "deep", ["reg", "rec"]),
    act(
      "flop",
      ["choose", ["check-raise", "wet"], flop(4)],
      "Bottom two on [Qs 8d 7s]. The reg who raised bets $25, the cutoff calls. $91 in there.",
      [
        fold("wrong", "You're ahead of nearly everything both of them have."),
        call(
          "fine",
          "You'll hate about twenty turn cards, and you'll have charged nobody for them.",
        ),
        raise("best", "To $110. Queens and draws pay, and it won't be this good for long.", 0.73),
      ],
      "Two pair on a board like this is strong for exactly one street. Any six, nine, ten or jack makes a mess, and so does any spade but the eight, so the money goes in before they do.",
    ),
    act(
      "turn",
      ["choose", ["scare-card", "runout"], turn(0)],
      "They *both* called $110. The turn's the [9s]. $371 in the middle, $180 behind, and you're first.",
      [
        check("best", "Spades got there, jack-ten got there, six-five got there."),
        bet(
          "wrong",
          "$150 gets called by all the hands you were charging, now that they've arrived.",
          0.4,
        ),
        shove("wrong", "Same again. The queens that might fold were the ones you beat."),
      ],
      "You had a plan for blank turns and this is about the worst card in the deck. The plan goes in the bin with it.",
    ),
    sort(
      "who-shoves",
      ["read", ["nuts", "combo"]],
      "The reg checks and the cutoff goes all in for $180. Put his hands where they belong.",
      { ahead: "Beats you", behind: "You beat it" },
      [
        item(
          "spades",
          "Two spades",
          "ahead",
          "AsKs, AsJs, AsTs, As6s, As5s, As4s, As3s, As2s, KsJs, KsTs, Js8s, Ts8s",
        ),
        item(
          "jack-ten",
          "Jack-ten, suited or not",
          "ahead",
          "JT",
          "The best straight, and he called $25 and $110 with it hoping.",
        ),
        item("six-five", "Six-five suited", "ahead", "65s"),
        item("sets", "Three sevens, eights or nines", "ahead", "77-99"),
        item(
          "ace-queen",
          "Ace-queen that's had enough",
          "behind",
          "AQ",
          "It could shove. It's an odd card to pick, though.",
        ),
      ],
      "The top three lines alone are more hands than ace-queen, and most ace-queens check here. Naming them is what makes the next decision easy.",
    ),
    act(
      "shove",
      ["choose", ["pot-odds", "commitment"]],
      "$180 to call, $551 in the middle, and the reg still has cards.",
      [
        fold(
          "best",
          "You need one time in four. Against the hands that got there you win about one in thirteen.",
        ),
        call("wrong", "It feels priced in. Four cards in the deck help you."),
      ],
      "$120 of your money is in there and it's gone either way. What's left to decide is a $180 call with four outs, and somebody else still to speak.",
    ),
  ),
  run(
    "ace-king-by-the-crowd",
    tags(1, "flop", "in", "single", "deep", ["rec"]),
    "Ace-king that missed",
    [
      spot["ace-king-three-callers"],
      act(
        "start",
        ["choose", ["c-bet", "multiway"]],
        "[Ac Kd] on [Qh 7s 3d]. Three callers, all of them checked. $56.",
        [
          check("best", "Three people, one queen-high board. Somebody's got a piece."),
          bet(
            "fine",
            "$20 gets through now and then. More often you've put $20 in with ace-high.",
            0.35,
          ),
          bet("wrong", "$55 tells the same story louder.", 1, "pot"),
        ],
        "They'd all have to miss at once. Take the free card: an ace or a king is worth having.",
      ),
    ],
    [
      twist(
        "alone",
        "players",
        "Only the cutoff called. Two of you, $31.",
        [
          changed["ace-king-one-caller"],
          act(
            "one-caller",
            ["choose", ["c-bet", "heads-up"]],
            "He checks.",
            [
              check("fine", "It's all right. You're often ahead of him already."),
              bet("best", "$12. One person misses that flop more than half the time.", 0.4),
              bet(
                "wrong",
                "$45. A queen isn't leaving, and the rest would have gone for twelve.",
                1.5,
                "huge",
              ),
            ],
            "A dry board, one opponent and a small price. This is the bet everybody learns first, and here it's right.",
          ),
        ],
        "The board and your cards are the same. Two people went home and took their queens with them.",
      ),
      twist(
        "led-into",
        "action",
        "Three callers again. The big blind bets $30 and the cutoff calls.",
        [
          changed["ace-king-led-into-three"],
          act(
            "facing",
            ["choose", ["overcard", "pot-odds"]],
            "$30 to you, $116 in the middle.",
            [
              fold(
                "best",
                "Six outs, two people with a pair, and one of your aces or kings is probably in somebody's hand.",
              ),
              call("wrong", "21% needed. You've got about 15."),
              raise("wrong", "Both of them have just told you they like it.", 0.8),
            ],
            "Ace-king was the best hand before the flop. That was a while ago.",
          ),
        ],
        "A minute ago you were deciding whether to try for it. They've decided for you.",
      ),
    ],
    "Ace-high wants one opponent or none. Count them before you reach for chips.",
  ),
  drill(
    "king-ten-nit-bets",
    spot["king-ten-nit-bets"],
    tags(1, "flop", "in", "single", "normal", ["nit", "rec"]),
    choice(
      "read",
      ["read", ["nit", "bet-sizing-tell"], flop(2)],
      "A nit raised from the first seat, three of you called, and now he bets $35 into $49 on [Kd 9s 4c]. What's that usually?",
      [
        wrong(
          "tens",
          "Tens or jacks, hoping to win it now",
          "He'd check those. Three people called and there's a king.",
        ),
        best(
          "king",
          "A king with a better kicker than yours, or aces",
          "Ace-king, king-queen, aces. He raised up front and bet big into three.",
        ),
        wrong(
          "draw",
          "A draw he's pushing",
          "On king-nine-four with no suits there's hardly one to have.",
        ),
      ],
      "Big, into three people, from someone who folds for a living. He isn't asking a question.",
    ),
    act(
      "move",
      ["choose", ["domination", "multiway"]],
      "The rec in between calls the $35. It's on you with [Kh Th], $119 in the middle.",
      [
        fold(
          "best",
          "Top pair, and behind the first man nearly always. The second one makes it worse.",
        ),
        call(
          "wrong",
          "You need 23% and you've got something like one time in ten. Your real outs are three tens.",
        ),
        raise("wrong", "Every hand that calls has you beat. Every hand you beat goes home.", 0.8),
      ],
      "King-ten looks like the hand you came for. But you have to beat a nit's bet *and* a cold call. If the bettor were a maniac you'd call and be glad to.",
    ),
  ),
  drill(
    "nut-draw-gets-there",
    spot["nut-draw-gets-there"],
    tags(2, "river", "out", "single", "deep", ["rec", "station"]),
    act(
      "flop",
      ["choose", ["nut-draw", "pot-odds"], flop(4)],
      "The best heart draw in the big blind. The raiser bets $25, the station calls. $91 in the middle.",
      [
        fold("wrong", "Nine hearts, two people paying, and 22% needed."),
        call("best", "You want them both here when a heart comes."),
        raise(
          "fine",
          "Nothing wrong with it. The station isn't folding, though, so you'd be building it with ace-high.",
          0.9,
        ),
      ],
      "You're at least level with your fair share right now, and when the flush comes nobody can have a better one. That's the draw to have in a crowd.",
    ),
    act(
      "turn",
      ["choose", ["implied-odds", "out"], turn(3)],
      "The [2c] misses. He bets $75 and she calls again. $266 in there, $190 behind each of them.",
      [
        fold("fine", "Counting only what's in the middle, it's a little short."),
        call("best", "22% needed, about 20% to hit, and two people with $190 each waiting to pay."),
        shove("wrong", "Neither of them is folding a king for the rest."),
      ],
      "One card to come, so it's nine outs in 46. You're about $8 short on the pot alone, and one call on a heart river covers that many times over. With [8h 7h] in your hand you'd be paying for a flush you'd be scared of.",
    ),
    act(
      "river",
      ["choose", ["value-bet", "nuts"]],
      "[3h]. There it is, and there's no pair on the board. $341 in the middle, $190 behind, and you act first.",
      [
        check(
          "wrong",
          "He might bet it for you. He might look at three hearts and tap the table, too.",
        ),
        bet("fine", "$85 gets called a lot. So does more.", 0.25),
        shove(
          "best",
          "$190 into $341. A set, two pair, a king that can't believe it: someone always wants to see.",
        ),
      ],
      "You can't lose, so all that matters is how much and how often. Two people called $75 a minute ago. Neither of them is saving money tonight.",
    ),
  ),
  drill(
    "ace-ten-overcall",
    spot["ace-ten-overcall"],
    tags(2, "river", "in", "single", "deep", ["rec", "station"]),
    act(
      "turn",
      ["choose", ["barrel", "value-bet"], turn(2)],
      "You bet $25 on the ten-high flop and both called. The turn's the [5s], they check, $119 in there.",
      [
        check(
          "wrong",
          "Top pair, top kicker, and they've got sevens, eights and draws. They'll pay again.",
        ),
        bet("best", "$60. Every seven, every worse ten, every draw.", 0.5),
        bet("wrong", "$180 asks worse tens to do you a favour by folding.", 1.5, "huge"),
      ],
      "Nothing scary came and nobody's raised. You're well over your share even if both of them call.",
    ),
    act(
      "river",
      ["choose", ["bluff-catcher", "multiway"]],
      "Both called again. The river's the [4s]. The small blind, who has checked and called all hand, bets $90. The station *raises*, all in, for the $201 you've got left.",
      [
        fold("best", "Three spades, and any six is a straight. He bet it and she raised him."),
        call(
          "wrong",
          "You need 25%. She's called all night, and this is the first time she's raised anybody.",
        ),
      ],
      "Against his bet alone you'd have a think, and probably call. A station's raise on the river ends the thinking: it's a straight, a flush or better, and you've got a pair of tens.",
    ),
  ),
  drill(
    "ace-king-turned-ace",
    spot["ace-king-turned-ace"],
    tags(2, "river", "in", "single", "deep", ["rec", "station"]),
    act(
      "flop",
      ["choose", ["multiway", "free-card"], flop(3)],
      "Three callers, [Jh 8h 4c], all check to you with ace-king. $56.",
      [
        check(
          "best",
          "One bet has to get through three people on a board full of pairs and draws. Take the card.",
        ),
        bet(
          "wrong",
          "$20 gets called about twice, and then you've got ace-high in a bigger pot.",
          0.35,
        ),
      ],
      "You'll win this about one time in five from here, and the next card's free. That's the whole case for checking.",
    ),
    act(
      "turn",
      ["choose", ["value-bet", "value-target"], turn(3)],
      "Free card: the [Ac]. They check to you again.",
      [
        check(
          "wrong",
          "You waited for this card. Hearts and gutshots don't get another one for nothing.",
        ),
        bet("best", "$35. Jacks, eights and flush draws all have a look.", 0.65),
        bet("wrong", "$110 into $56 and only an ace talks to you.", 2, "huge"),
      ],
      "An ace would mostly have bet by now, so you're way in front, and the hands behind you are the kind that call once.",
    ),
    act(
      "river",
      ["choose", ["scare-card", "bluff-catcher"]],
      "Two of them call. The river's the [7h]. The big blind, a station, bets $75 and the cutoff calls. $311 out there.",
      [
        fold("best", "Three hearts, ten-nine got there, and a station who doesn't bet is betting."),
        call(
          "wrong",
          "19% needed. Against her bet alone you're about there, and there's a second hand to beat.",
        ),
        shove("wrong", "Who folds?"),
      ],
      "She's called everything all night. Now she's put in $75 by herself, into two people, on the card that finished everything. Top pair was good for one bet, and you got it.",
    ),
  ),
  drill(
    "jack-ten-flopped-straight",
    spot["jack-ten-flopped-straight"],
    tags(3, "turn", "in", "single", "deep", ["rec"]),
    act(
      "flop",
      ["choose", ["fast-play", "wet"], flop(3)],
      "You've flopped the best hand there is on [Qh 9h 8c]. A bet of $25, a call, and it's you.",
      [
        fold("wrong", "It's the nuts."),
        call(
          "wrong",
          "Hearts, tens, jacks and paired boards all hurt, and there are three people drawing to them.",
        ),
        raise("best", "To $110. Queens, sets, hearts: nobody's folding, so charge them.", 0.72),
      ],
      "Best hand now, and it can only get worse. That's the hand you raise.",
    ),
    number(
      "price",
      ["read", ["pot-odds"]],
      "Say you'd made it $110 and they both called. The turn's the [2h]: three hearts. The hijack shoves $180 and the cutoff calls all in. You've got $180 behind. What share of the time do you have to win?",
      [20, 2, "%"],
      "$732 in the middle, $180 to call. 180 out of 912 is 20%.",
    ),
    act(
      "call-it",
      ["choose", ["pot-odds", "nuts"]],
      "So what do you do?",
      [
        fold(
          "fine",
          "If you think this pair only shove when a heart's come in for them, you're right to go.",
        ),
        call(
          "best",
          "Sets, two pair, and a man with aces and one heart who's had enough of this hand. You need all of it to hold up one time in five.",
        ),
      ],
      "It comes down to who shoves this card. If it's only flushes, sets and the other jack-ten, you're right on the price, because the jack-ten only gives you half. Add some two pairs and a stubborn overpair and you've got a bit more than you need. For their last $180, people do shove those. With $500 behind they'd think twice, and so should you.",
    ),
  ),
  drill(
    "nine-eight-trips",
    spot["nine-eight-trips"],
    tags(3, "turn", "out", "single", "deep", ["reg", "station"]),
    act(
      "flop",
      ["choose", ["trips", "check-raise"], flop(4)],
      "Three nines. The reg bets $15 and two people call. $86 in the middle.",
      [
        fold("wrong", "You have three nines."),
        call("fine", "Keeps the rubbish in. The rubbish wasn't going to pay you much."),
        raise(
          "best",
          "To $80. Overpairs pay it, stubborn fours pay it, and there's $290 to get in.",
          0.65,
        ),
      ],
      "The reg's bet can be a big pair, and a big pair pays exactly now, before a king or an ace slows it down.",
    ),
    act(
      "turn",
      ["choose", ["kicker", "domination"]],
      "The reg calls and so does the station. The turn's the [Kd]. $296 in the middle, $210 behind, you're first.",
      [
        check(
          "fine",
          "Careful, and it hides your hand. It also gives a free card to a table full of pocket pairs.",
        ),
        bet("best", "$120. Sixes, sevens and the big pairs can all still call.", 0.4),
        shove("wrong", "Now you only hear from a better nine and the full houses."),
      ],
      "There's one nine left, and if one of them has it, it's mostly with an ace or a king beside it. But go through what calls $80 on nine-nine-four: ordinary pairs, big and small, outnumber that last nine about two to one. Bet what a pair can stand. If somebody shoves on you, that's the nine, and your *eight* is what you're playing.",
    ),
  ),
  drill(
    "jacks-second-barrel",
    spot["jacks-second-barrel"],
    tags(2, "turn", "out", "single", "deep", ["rec"]),
    act(
      "turn",
      ["choose", ["barrel", "multiway"]],
      "Jacks in the big blind. You called a raise, and then $25 on [9h 6c 2s] with one caller in between. The turn's the [Kd]. The raiser bets $90 into $116 and the cutoff calls *again*. $296.",
      [
        fold(
          "best",
          "The first man bet twice into two people, and the second's called twice with someone behind him.",
        ),
        call("wrong", "23% needed. You beat one of them now and then, and hardly ever both."),
        shove("wrong", "$265 to fold out kings and aces. They won't."),
      ],
      "The king isn't even the problem. Queens and aces were always in there, and ace-king just joined them. The flop call was fine and it's over.",
    ),
  ),
  drill(
    "ace-ten-spades-missed",
    spot["ace-ten-spades-missed"],
    tags(2, "river", "in", "single", "normal", ["station", "rec"]),
    act(
      "turn",
      ["choose", ["free-card", "nut-draw"], turn(2)],
      "[As Ts] on [Js 8s 4d]. You bet $25 and they both called. The [8h] pairs the board, and they check. $118.",
      [
        check(
          "best",
          "Neither of them folds an eight, and she doesn't fold a jack. Take the free one.",
        ),
        bet("fine", "$55 folds a few fours. You'll be called a lot, with one card to come.", 0.47),
        shove("wrong", "$161 with ace-high, at a station."),
      ],
      "You were happy to build it with two cards coming. With one, and a board that helped them, free is a lovely price.",
    ),
    act(
      "river",
      ["choose", ["bluff", "showdown-value"]],
      "The [3c]. Two more checks. $118.",
      [
        check("best", "Ace-high even wins sometimes, when they were both on spades."),
        bet("wrong", "$60 has to get through both of them, and one's a station.", 0.5),
        shove("wrong", "The most expensive way to be shown a pair of jacks."),
      ],
      "Missed, two opponents, and one never folds. There's no clever version.",
    ),
  ),
  drill(
    "jacks-and-an-ace",
    spot["jacks-and-an-ace"],
    tags(2, "river", "in", "single", "normal", ["rec"]),
    act(
      "flop",
      ["choose", ["showdown-value", "overcard"], flop(2)],
      "Jacks, and an ace on the flop. Two callers check. $43.",
      [
        check("best", "Nothing worse is thrilled to call and every ace is."),
        bet("fine", "$15 folds out some junk. It isn't winning you much either.", 0.35),
        bet("wrong", "$45 is a bluff with a hand that didn't need one.", 1, "pot"),
      ],
      "They call $14 with plenty of aces. Between the two of them somebody beats you a bit more than half the time by the end, so see another card for free.",
    ),
    act(
      "turn",
      ["choose", ["thin-value"], turn(2)],
      "The [5h]. They check a second time.",
      [
        check("fine", "It keeps things tidy."),
        bet(
          "best",
          "$20. Eights, fives and small pairs can pay one bet, and most aces have spoken up by now.",
          0.47,
        ),
        bet("wrong", "$65 is back to only getting called by the ace.", 1.5, "huge"),
      ],
      "Two checks each. An ace in this game bets at least once, so jacks have gone from “maybe” to “probably”.",
    ),
    act(
      "river",
      ["choose", ["showdown-value"]],
      "They both called $20. The river's the [9c] and they check. $103.",
      [
        check(
          "best",
          "You got your one bet. Two callers, and some of them are weak aces that were never going to raise.",
        ),
        bet("wrong", "$50. Worse pairs fold about as often as better ones call.", 0.5),
      ],
      "One street of value was the right amount. It's worth knowing when you've had it.",
    ),
  ),
  drill(
    "nine-eight-draw-raised",
    spot["nine-eight-draw-raised"],
    tags(2, "flop", "in", "single", "normal", ["rec", "reg"]),
    act(
      "move",
      ["choose", ["flush-draw", "reverse-implied-odds"]],
      "You've got [9d 8d] on [Kd 6d 2s]. The small blind bets $20, the reg makes it $70, and it's folded to you. $132 in the middle.",
      [
        fold("best", "35% needed, about 30% in hand, and the first bettor hasn't answered yet."),
        call(
          "wrong",
          "You're short on the price before anybody re-raises, and your flush isn't the big one.",
        ),
        shove("wrong", "A reg who raises a bet into three people isn't folding a set."),
      ],
      "A flush draw calls a bet. A bet *and a raise* is a different price: $70 to win $132. Make it [Ad Jd] and you could play.",
    ),
  ),
  run(
    "eights-on-three-flops",
    tags(2, "flop", "out", "single", "deep", ["rec"]),
    "Pocket eights, three flops",
    [
      spot["eights-on-king-high"],
      act(
        "start",
        ["choose", ["set-mining", "multiway"]],
        "You called $10 from the big blind with eights. [Kh 7s 2d]. The raiser bets $45, the hijack calls, the button folds. $131.",
        [
          fold("best", "Two people like a king-high flop. You came for an eight."),
          call("wrong", "26% needed and you've got about a third of that."),
          raise("wrong", "$185, with eights, at a man with a king.", 0.8),
        ],
        "It's the easy version, and most flops are this one.",
      ),
    ],
    [
      twist(
        "low",
        "board",
        "The flop's [6h 5s 2d] instead. Same bet, same call.",
        [
          changed["eights-over-the-board"],
          act(
            "overpair",
            ["choose", ["overpair", "read"]],
            "Eights are over the board now. $45 to you.",
            [
              fold(
                "best",
                "Who bets a six-high flop into three people? Somebody with nines or better.",
              ),
              call(
                "wrong",
                "26% needed, and against two hands that like this flop you've got well under 20.",
              ),
              raise("wrong", "Tens call. Ace-king has already checked.", 0.8),
            ],
            "He raised from the front and bet into a crowd. Overcards that missed don't usually do that, so your overpair is under his.",
          ),
        ],
        "You went from under the board to over it, and it hardly mattered. You were never playing against the board.",
      ),
      twist(
        "eight",
        "board",
        "And here it is: [Kh 8s 2d].",
        [
          changed["eights-flop-a-set"],
          act(
            "set",
            ["choose", ["set", "check-raise"]],
            "$45 and a call. $131.",
            [
              fold("wrong", "One time in eight and a half this happens. Try to be there for it."),
              call("fine", "It's a dry board, so you can. He may stop betting, though."),
              raise(
                "best",
                "To $185. Kings pay, and there's $290 to get in from out of position.",
                0.8,
              ),
            ],
            "He's told you he's got something and another man's come along. That's the whole reason you called $10.",
          ),
        ],
        "The bet and the call were the bad news both times before. Now they're the money.",
      ),
    ],
    "Eights in a crowd are a set or a fold. Being bigger than the board only helps against people who'd bet with less.",
  ),
  drill(
    "ace-queen-side-pot",
    spot["ace-queen-side-pot"],
    tags(3, "turn", "in", "single", "deep", ["rec", "whale"]),
    act(
      "flop",
      ["choose", ["side-pot"], flop(2)],
      "The whale shoves his last $45 on [Qd 8d 3c] and the rec who raised calls. You've got [As Qs]. $121 in there.",
      [
        fold("wrong", "Top pair, best kicker, against a man on his last $45."),
        call(
          "best",
          "You're good often enough, and king-queen and the flush draws stay in for the next bet.",
        ),
        raise(
          "fine",
          "To about $130. It charges the draws, and it chases off king-queen too.",
          0.5,
        ),
      ],
      "Two people to beat for the $166. Only one of them has any more money, so think about which hands *he* pays you with later.",
    ),
    act(
      "turn",
      ["choose", ["side-pot", "value-bet"]],
      "You call. The turn's the [5h] and the rec checks. $166 in the main pot, nothing on the side.",
      [
        check(
          "wrong",
          "“Someone's all in, so we check it down” costs you a bet from every worse queen.",
        ),
        bet(
          "best",
          "$65. Queen-jack, tens and diamonds pay it, and you win that even if the whale has a set.",
          0.4,
        ),
        shove("wrong", "$245 to win a side pot of nothing. Only a better hand stays."),
      ],
      "The whale might have you beaten for the $166. This $65 has nothing to do with him.",
    ),
  ),
  drill(
    "queen-jack-gutshot",
    spot["queen-jack-gutshot"],
    tags(2, "turn", "in", "single", "deep", ["rec", "station"]),
    number(
      "outs",
      ["read", ["gutshot", "out"], flop(3)],
      "[Qc Jc] on [Kd 9s 4c], and it's a bet of $15 and a call to you. How many cards make your straight on the turn?",
      [4, 0, "outs"],
      "The four tens. King to nine, and nobody can have a better one, since king-nine-ten needs exactly queen-jack.",
    ),
    act(
      "flop",
      ["choose", ["gutshot", "implied-odds"], flop(3)],
      "$15 to call, $72 in the middle, and $275 behind each of them. The small blind checked, and he's still in.",
      [
        fold("fine", "Never a big mistake with four outs."),
        call(
          "best",
          "Small bet, two people to pay you, a straight nobody sees, and running clubs as a spare.",
        ),
        raise("wrong", "A station and a man who bet into three. Nobody's leaving.", 0.8),
      ],
      "On the $72 alone it's too dear: one in twelve on the next card. You need another $90 or so when the ten comes. With two of them in and stacks this size that's a bet and a call.",
    ),
    act(
      "turn",
      ["choose", ["pot-odds", "gutshot"]],
      "The [7h]. He bets $60 and she calls. $207 in there, $60 to you.",
      [
        fold("best", "Same four outs, four times the price, one card left."),
        call(
          "wrong",
          "One in twelve, for $60. Every time the ten came, you'd have to win nearly everything both of them have left.",
        ),
      ],
      "The draw was worth $15. It isn't worth $60. Deciding that before the turn card is what makes it easy.",
    ),
  ),
  drill(
    "king-queen-all-clubs",
    spot["king-queen-all-clubs"],
    tags(2, "turn", "in", "single", "normal", ["rec"]),
    act(
      "flop",
      ["choose", ["monotone", "value-bet"], flop(3)],
      "Top pair, no club, on [Kc 8c 4c]. Three checks. $56.",
      [
        check("fine", "Not silly on a board this ugly. The next club is free, though."),
        bet(
          "best",
          "$25. Eights and single clubs both call, and nobody with a flush has said so.",
          0.45,
        ),
        bet("wrong", "$85 only gets answers from flushes and the ace of clubs.", 1.5, "huge"),
      ],
      "Someone has a flush already about one time in five or six. The rest of the time they've got a worse pair or one club, and the one-club people should pay for their card.",
    ),
    act(
      "turn",
      ["choose", ["scare-card", "multiway"]],
      "Two callers, and the [2c] puts a fourth club out there. The big blind bets $50 and under the gun calls.",
      [
        fold("best", "Anybody with a club beats you, and two people have just put $50 in."),
        call("wrong", "18% needed. You're under 10%, and a king on the river doesn't even fix it."),
      ],
      "You bet to charge the single clubs. They paid, and it came. That's the bet working as designed with a bad ending.",
    ),
  ),
  drill(
    "sevens-on-ace-high",
    spot["sevens-on-ace-high"],
    tags(2, "river", "in", "single", "deep", ["station", "rec"]),
    size(
      "flop",
      ["choose", ["set", "value-target"], flop(2)],
      "A set of sevens on [Ad 7h 2c]. Two callers check. $51 in the middle, $284 behind. How much?",
      0.2,
      [
        [0.4, "fine", "They call, and it's hard to get $284 in starting from $15."],
        [1, "best", "An ace calls this without a second thought, and it starts building."],
        [2, "wrong", "A lot of aces with bad kickers go away, and they're the ones paying."],
      ],
      "Nothing on this board scares anybody, so nobody needs chasing off. Pick a number an ace-four calls while it's talking to someone else.",
    ),
    act(
      "turn",
      ["choose", ["geometric", "value-bet"], turn(2)],
      "You bet $30 and they both called. The turn's the [Jd]. $141 in there, $254 behind.",
      [
        check("wrong", "Two people with aces, and you've decided to give them the night off."),
        bet("best", "$85. It leaves a river bet they've half agreed to already.", 0.6),
        shove("wrong", "$254 into $141 lets a weak ace off the hook."),
      ],
      "Work back from the river. $85 and even one call leaves about $170 to put into a pot of $300 or more.",
    ),
    act(
      "river",
      ["choose", ["value-bet", "inelastic"]],
      "They *both* call that too. The river's the [Js]. $396 in the middle, $169 behind, two checks.",
      [
        check("wrong", "You have a full house."),
        bet("wrong", "$40 into $396, to people who just called $85.", 0.1),
        shove("best", "$169 into $396. An ace isn't folding and a jack thinks it's Christmas."),
      ],
      "The board paired and gave you a full house. It gave ace-jack a bigger one, and if that's what he's got you'll pay him. There are six ways to have it, against a whole crowd of plain aces and other jacks. Pocket aces would have mentioned it before the flop.",
    ),
  ),
  drill(
    "queen-jack-monster-draw",
    spot["queen-jack-monster-draw"],
    tags(3, "flop", "out", "single", "normal", ["rec"]),
    number(
      "outs",
      ["read", ["combo-draw", "out"], flop(4)],
      "[Qd Jd] on [Td 9d 3c]. How many cards make you a straight or a flush on the turn?",
      [15, 0, "outs"],
      "Nine diamonds, four kings and four eights is seventeen, less the [Kd] and [8d] you'd have counted twice.",
    ),
    act(
      "move",
      ["choose", ["combo-draw", "semi-bluff"]],
      "Under the gun bets $30 and the button makes it $90. $162 in the middle, and you've got $190.",
      [
        fold("wrong", "You're about as likely to win this as anybody at the table."),
        call(
          "fine",
          "The price is right. Then you miss, and you're first to act with $100 and no idea.",
        ),
        shove(
          "best",
          "Close to even money against the two of them, you get to see both cards, and sometimes they fold.",
        ),
      ],
      "With fifteen outs you want two cards for one decision. Calling buys one, and somebody else sets the price of the next. If the stacks were $600 I'd call.",
    ),
  ),
  drill(
    "king-queen-check-raised",
    spot["king-queen-check-raised"],
    tags(1, "flop", "in", "single", "deep", ["rec", "station"]),
    act(
      "bet",
      ["choose", ["value-bet"], flop(3)],
      "Top pair, queen kicker, on [Kh 7s 5d]. Three checks. $56 in the middle.",
      [
        check(
          "wrong",
          "Three people who call too much, a dry board, last to act. This is the job.",
        ),
        bet("best", "$30. Worse kings, sevens, tens in the pocket.", 0.5),
        bet("wrong", "$110 doesn't leave much around that you beat.", 2, "huge"),
      ],
      "Second-best kicker into three opponents on a quiet board, with nobody left to act. Comfortable.",
    ),
    act(
      "raised",
      ["choose", ["check-raise", "read"]],
      "The small blind raises you to $95 and the station *calls* the $95. $65 more to you, $276 out there.",
      [
        fold(
          "best",
          "A rec raises into a crowd with two pair or a set. Somebody else came anyway.",
        ),
        call("wrong", "It's 19% and it looks cheap. Then there's the turn, and the river."),
        shove(
          "wrong",
          "You'd be turning top pair into a bluff at two people who've shown they like it.",
        ),
      ],
      "You lose $30. King-queen was a bet and it's still a fold, and both of those are fine.",
    ),
  ),
  drill(
    "queen-jack-missed",
    spot["queen-jack-missed"],
    tags(2, "river", "in", "single", "normal", ["rec", "station"]),
    act(
      "flop",
      ["choose", ["combo-draw", "semi-bluff"], flop(2)],
      "[Qh Jh] on [Th 8h 3c]: a flush draw, a gutshot and two overcards. Checked to you, $43.",
      [
        check("fine", "Free, and you'll be glad of the card. You're passing up a good bet."),
        bet("best", "$20. You're a favourite over most of what calls.", 0.47),
        bet("wrong", "$85 with queen-high into a station.", 2, "huge"),
      ],
      "Twelve cards make you a straight or a flush, and a queen or a jack might do as well. You don't mind being called, which is the test for betting a draw into a crowd.",
    ),
    act(
      "turn",
      ["choose", ["draw", "barrel"], turn(2)],
      "Both call. The turn's the [2s]. Two checks, $103.",
      [
        check("best", "Free. With a station in, nobody could argue."),
        bet(
          "best",
          "$50. The rec can go now. If they both stay you've put in a third of the money, and you win about a third of the time.",
          0.5,
        ),
        shove("wrong", "$166 with queen-high, at a woman who hasn't folded a pair since autumn."),
      ],
      "It's a wash. Twelve cards make the hand, and a queen or a jack is sometimes enough. The bet needs the rec to be able to fold. If both of them were stations I'd check.",
    ),
    act(
      "river",
      ["choose", ["bluff", "station"]],
      "Say you bet the $50 and both of them called *that*, too. The river's the [5d]. Queen-high, $253 in there, $116 behind. They check.",
      [
        check("best", "Two people who called twice, and one of them doesn't fold pairs."),
        shove(
          "wrong",
          "It needs both to fold a third of the time. Start with her: she's hardly ever going.",
        ),
        bet("wrong", "$65 is the price at which *everybody* looks.", 0.25),
      ],
      "The person least likely to fold sets the ceiling, and you know who that is. A missed draw is allowed to lose quietly.",
    ),
  ),
  drill(
    "ace-king-first-of-four",
    spot["ace-king-first-of-four"],
    tags(2, "flop", "out", "single", "deep", ["rec", "station"]),
    act(
      "bet",
      ["choose", ["value-bet", "out-of-position"], flop(0)],
      "You made it $20 from the small blind over three limps and they *all* called. [Kd Qd 6s], $82, and you're first.",
      [
        check("fine", "Not terrible with three behind. It gives diamonds and gutshots a free one."),
        bet("best", "$45. The station calls with any king, any queen, any diamonds.", 0.55),
        bet("wrong", "$165 with one pair into three people.", 2, "huge"),
      ],
      "Best top pair there is, a board with plenty to charge, and a table that calls. It's a bet even from the worst seat.",
    ),
    act(
      "raised",
      ["choose", ["station", "read"]],
      "Under the gun calls. The *station* makes it $150. $322 in the middle, $105 more to you, and under the gun still has to answer.",
      [
        fold(
          "best",
          "She's a caller by trade. When she raises two people, it's two pair at the very least.",
        ),
        call("wrong", "25% needed, somebody still to act, and two streets to pay off."),
        shove("wrong", "She isn't folding, and she isn't behind."),
      ],
      "The cheapest information in the building. King-queen, sixes, a set of queens she forgot to raise. Your $45 bought you that answer.",
    ),
  ),
  drill(
    "kings-and-a-short-stack",
    spot["kings-and-a-short-stack"],
    tags(2, "flop", "in", "4bet", "deep", ["whale", "rec"]),
    number(
      "side",
      ["read", ["side-pot"], pre(7)],
      "The whale opens to $10, you make it $35, the big blind calls and the whale shoves for $45. You and the big blind both put in the extra. How much is on the side?",
      [0, 0, "$"],
      "Nothing yet. All three of you have $45 in, plus the small blind's dollar: $136, and everyone can win it. The side pot starts with the next chip.",
    ),
    act(
      "move",
      ["choose", ["side-pot", "value-bet"]],
      "Your kings on [Ts 6h 3d]. The big blind checks. $136 in the middle, $255 behind both of you.",
      [
        check(
          "fine",
          "It isn't a disaster. You're letting tens and ace-high see two cards for nothing.",
        ),
        bet(
          "best",
          "$55. A ten or a middling pair calls, and ace-jack stops drawing at your $136.",
          0.4,
        ),
        shove("wrong", "$255 for a side pot of nothing. A set says thank you."),
      ],
      "Two ways to gain. If he calls with worse, you win a second pot. If he folds, there's one fewer person who can run you down for the first.",
    ),
  ),
  drill(
    "aces-first-in",
    spot["aces-first-in"],
    tags(1, "pre", "middle", "single", "deep", ["rec", "station", "whale"]),
    act(
      "open",
      ["choose", ["open-raise", "isolation"]],
      "Aces, second to act. Three times tonight somebody's opened to $10 and three times four people have called it. $300 each.",
      [
        call("wrong", "Five people see a flop for $2 and you've no idea what any of them have."),
        raise("fine", "$10 is a fine raise at some other table. Here it's an invitation.", {
          to: 10,
        }),
        raise(
          "best",
          "$20. They'll still come. Just not all of them, and for twice as much.",
          { to: 20 },
          "twenty",
        ),
        raise("wrong", "$60 and you've won $3 with the best hand in poker.", { to: 60 }, "sixty"),
      ],
      "Aces win about 85% of the time against one of them and nearer 55% against four. The size to pick is whatever this table calls once or twice, and they've shown you $10 isn't it.",
    ),
  ),
  run(
    "tens-low-flop",
    tags(2, "flop", "in", "single", "normal", ["rec"]),
    "Tens, and what they're worth tonight",
    [
      spot["tens-low-flop"],
      act(
        "start",
        ["choose", ["overpair", "value-bet"]],
        "[Tc Ts] on [8h 5d 3c]. You raised a limp, two callers, two checks. $43.",
        [
          check("wrong", "Every face card on the turn is bad news. Charge now."),
          bet("best", "$25. Eights, sevens, fives and people with overcards.", 0.6),
          bet("wrong", "$85 says you've got tens and would like everybody to leave.", 2, "huge"),
        ],
        "An overpair on a low board with two callers who hold plenty of worse.",
      ),
    ],
    [
      twist(
        "two-more",
        "players",
        "Two more people limped and called. Five of you, $70, and four checks to you.",
        [
          changed["tens-five-ways"],
          act(
            "five-ways",
            ["choose", ["multiway", "overpair"]],
            "Same tens, same flop, four opponents.",
            [
              check("wrong", "Four free cards at once is the expensive kind of polite."),
              bet("best", "$30. One or two of them call with worse and it still adds up.", 0.45),
              shove("wrong", "$186 into $70. A set of fives is delighted."),
            ],
            "You win less often, about two times in five, but that's twice your share of a much bigger pot.",
          ),
        ],
        "The number of people went up and the bet stayed. What moved is the size, a bit smaller for its pot, and how quickly you'd let go if somebody raised.",
      ),
      twist(
        "high-flop",
        "board",
        "Back to two callers. The flop's [Ah Qd 8c].",
        [
          changed["tens-ace-queen-flop"],
          act(
            "high",
            ["choose", ["overcard", "showdown-value"]],
            "Two checks to you with the tens. $43.",
            [
              check(
                "best",
                "Two people, two big cards out there. See if it can get to the end cheaply.",
              ),
              bet("wrong", "$25. What's calling that you're ahead of?", 0.6),
            ],
            "Nobody in this game throws away an ace or a queen for $25, and an eight isn't enough customers.",
          ),
        ],
        "Your cards and the people are the same. The hands that used to pay you now beat you.",
      ),
      twist(
        "led-into",
        "action",
        "The low flop again. This time the big blind bets $35 and the limper calls.",
        [
          changed["tens-bet-and-called"],
          act(
            "led",
            ["choose", ["overpair", "fast-play"]],
            "$35 to you, $113 in the middle, [8h 5d 3c].",
            [
              fold("wrong", "He's got an eight a lot of the time. So does the other one."),
              call("fine", "It's all right. Every overcard on the turn is a guess, though."),
              raise(
                "best",
                "To $125. An eight pays it, and six-seven stops getting a bargain.",
                0.6,
              ),
            ],
            "A bet and a call usually says slow down. On eight-five-three it mostly says two people have an eight, a six-seven or a pair in the pocket, and you beat all of those.",
          ),
        ],
        "Two people now have something. On this board the something is mostly worse than tens. With a king out there the same two bets would send you home.",
      ),
    ],
    "The name of your hand never changed. Ask each time what *calls*, and whether you beat it.",
  ),
  run(
    "little-clubs",
    tags(3, "flop", "out", "single", "deep", ["rec"]),
    "Little clubs, big clubs",
    [
      spot["little-clubs"],
      act(
        "start",
        ["choose", ["flush-draw", "pot-odds"]],
        "[6c 5c] on [Kc 9c 2d]. The raiser bets $35, the next one calls, and you close it. $111 in the middle.",
        [
          fold("fine", "You'll make some flushes you wish you hadn't."),
          call(
            "best",
            "24% needed and you've got around 30%. Go in knowing it isn't the big flush.",
          ),
          raise("wrong", "Two people who like it, and six-high.", 0.8),
        ],
        "The price is fine and nobody can raise behind you. Just don't plan on playing for $300 when a club comes and somebody else is excited too.",
      ),
    ],
    [
      twist(
        "ace-club",
        "cards",
        "You've got [Ac 5c].",
        [
          changed["ace-high-clubs"],
          act(
            "nut-draw",
            ["choose", ["nut-draw", "implied-odds"]],
            "Same bet, same call. $35 to you.",
            [
              fold("wrong", "The best draw on the board at a good price."),
              call("best", "Everybody stays, including the smaller clubs."),
              raise(
                "fine",
                "You've got the outs for it. It loses you the person with [Jc Tc].",
                0.8,
              ),
            ],
            "You're drawing to a hand that can't be second.",
          ),
        ],
        "It's the same call. The difference comes later: with six-high a club means a small pot, and with the ace it's the hand you were waiting for.",
      ),
      twist(
        "raised",
        "action",
        "Still [Ac 5c]. But instead of calling, the second one makes it $110.",
        [
          changed["ace-high-clubs-raised"],
          act(
            "big-draw-raised",
            ["choose", ["nut-draw", "pot-odds"]],
            "$110 to you cold, $186 in the middle, and the first bettor still to answer.",
            [
              fold("best", "37% needed, about 32% in hand, and it isn't over yet: he can shove."),
              call("fine", "The implied odds nearly rescue it. You'd better hit."),
              shove("wrong", "A rec who raised a bet and a table isn't folding two pair."),
            ],
            "Even the best draw has a price it doesn't like. Heads-up with $300 behind I'd find a call.",
          ),
        ],
        "Your outs didn't move. The price went from 24% to 37%, and the caller turned into someone with a real hand.",
        "last",
      ),
      twist(
        "small-raised",
        "cards",
        "Same bet and raise, and you're back to [6c 5c].",
        [
          changed["little-clubs-raised"],
          act(
            "small-draw-raised",
            ["choose", ["flush-draw", "reverse-implied-odds"]],
            "$110 to you.",
            [
              fold("best", "Wrong price, and the flush you're buying isn't even the good one."),
              call("wrong", "You'd be paying $110 to find out whose clubs are bigger."),
            ],
            "With the ace it was close. Without it you're paying more for less.",
          ),
        ],
        "The ace of clubs had a case. Take it away and there's nothing left to argue about.",
        "last",
      ),
    ],
    "A draw is a price and a prize. Check the price first, then ask whether the prize is the best one.",
  ),
  run(
    "king-queen-on-a-queen",
    tags(2, "flop", "in", "single", "deep", ["rec", "station"]),
    "Same queen, different bets",
    [
      spot["king-queen-on-a-queen"],
      act(
        "start",
        ["choose", ["bet-sizing-tell", "value-bet"]],
        "Top pair, king kicker, on [Qc 8h 4d]. The rec who raised bets $15 into $41 and the station calls.",
        [
          fold("wrong", "Top pair, and he's bet a third of the pot."),
          call("fine", "Comfortable. It lets her see a turn cheaply with whatever that is."),
          raise(
            "best",
            "To $65. She calls with any queen and any eight, and his small bet often can't stand it.",
            0.6,
          ),
        ],
        "Small from a rec leans towards a middling hand, and her call tells you next to nothing. You're ahead of the two of them often enough to want more in there. The big blind has only checked, so if he comes back to life, you can let it go.",
      ),
    ],
    [
      twist(
        "big",
        "size",
        "He makes it $45 instead, and she still calls.",
        [
          changed["king-queen-bet-big"],
          act(
            "big-bet",
            ["choose", ["bet-sizing-tell", "domination"]],
            "$45 to you, $131 in the middle.",
            [
              fold(
                "best",
                "More than the pot, into three people. That's ace-queen, a big pair, a set.",
              ),
              call("fine", "26% needed and you're a few points short of it."),
              raise(
                "wrong",
                "Better hands call. She calls too, but he's the one you have to beat.",
                0.8,
              ),
            ],
            "His cards could be the same as before. Recs just don't bet $45 with the hands you were beating.",
          ),
        ],
        "Your hand, the board and the callers stayed put. One number told you which part of his hands you're up against.",
      ),
      twist(
        "nit",
        "player",
        "Back to $15, but the man betting it is a nit.",
        [
          changed["king-queen-nit-bets"],
          act(
            "nit-bet",
            ["choose", ["nit", "pot-control"]],
            "$15 to you, $71 in there.",
            [
              fold("wrong", "It's 17%. You've got that."),
              call("best", "The station pays with worse, and his tens and jacks stay in as well."),
              raise(
                "fine",
                "To $65. She still pays with any queen or eight. He folds what you beat and keeps what beats you.",
                0.6,
              ),
            ],
            "A nit who bets into three people has you beaten more than a third of the time: ace-queen, kings, aces. The rest is tens, jacks and ace-king, and a raise sends those home. So call, let her put her money in, and see if he bets again. If he does, you're done.",
          ),
        ],
        "The size stayed the same and stopped meaning the same thing. A small bet from the rec was a middling hand. From the nit it's just how much he bets.",
      ),
    ],
    "The size of a bet tells you something once you know who's making it. His big one said fold, and his small one only said raise when he was a rec.",
  ),
  run(
    "one-bet-four-hands",
    tags(2, "flop", "out", "single", "deep", ["rec"]),
    "One bet, one call, four hands",
    [
      spot["one-bet-four-hands"],
      act(
        "start",
        ["choose", ["kicker", "multiway"]],
        "[Js 9s 5d]. You check from the big blind, the raiser bets $35, one call, one fold. $111. You've got [Jh Td].",
        [
          fold("best", "Top pair with a middling kicker, first to act, two people who like it."),
          call(
            "wrong",
            "24% needed and you've got well under 20. The next two streets cost extra.",
          ),
          raise(
            "wrong",
            "It only gets action from better jacks and draws that are happy to see you.",
            0.9,
          ),
        ],
        "He bet nearly the pot into three people and somebody called him. You'd be short on the price, and then guessing on every spade, queen, ten and eight, from the front.",
      ),
    ],
    [
      twist(
        "fives",
        "cards",
        "You've got [5h 5c].",
        [
          changed["one-bet-fives"],
          act(
            "set",
            ["choose", ["set", "check-raise"]],
            "$35 to you.",
            [
              fold("wrong", "You've got a set."),
              call(
                "wrong",
                "Two draws and a jack get a cheap look at a card that ruins your night.",
              ),
              raise("best", "To $165. Jacks pay, spades pay, and they pay *now*.", 0.9),
            ],
            "Two people have shown interest and the board's soaking. It doesn't get better than this.",
          ),
        ],
        "The bet and the call used to be bad news. With a set, they're customers.",
      ),
      twist(
        "ace-spades",
        "cards",
        "You've got [As 4s].",
        [
          changed["one-bet-ace-spades"],
          act(
            "draw",
            ["choose", ["nut-draw", "pot-odds"]],
            "$35 to you.",
            [
              fold("wrong", "Best draw, 24% needed, about 36% in hand."),
              call("best", "Cheap, and you want both of them there when it comes."),
              raise("fine", "It works when they fold and it isn't sunk when they don't.", 0.9),
            ],
            "You haven't got anything yet, so there's nothing to protect. Let them build it.",
          ),
        ],
        "With the set you wanted money in before the spade. Now you *are* the spade.",
      ),
      twist(
        "queens",
        "cards",
        "You've got [Qh Qc], and you only called before the flop for reasons of your own.",
        [
          changed["one-bet-queens"],
          act(
            "overpair",
            ["choose", ["overpair", "check-raise"]],
            "$35 to you.",
            [
              fold("wrong", "You beat every jack there is."),
              call(
                "best",
                "24% needed and you've got about 30, without deciding to play for all $300 yet.",
              ),
              raise(
                "fine",
                "To $165 and there's $125 behind, so you're calling a shove as well. That's all right when it's jacks and draws, and not when it isn't.",
                0.9,
              ),
            ],
            "You beat most of what bets and most of what calls. You beat a lot less of what goes all in. So put in the $35 and look at the turn: a quiet card and a smaller bet is good news, and a spade with a big one isn't.",
          ),
        ],
        "The flush draw's play, for a different reason. That one called because it wanted company. This one calls to find out who's serious before the money goes in.",
      ),
    ],
    "The bet and the call said the same thing all four times. What changed is whether you wanted to hear it.",
  ),
  run(
    "king-ten-quiet-river",
    tags(3, "river", "in", "single", "normal", ["rec"]),
    "One more bet, for how much?",
    [
      spot["king-ten-quiet-river"],
      act(
        "start",
        ["choose", ["thin-value"]],
        "[Kc Tc] on [Kd 7s 4h 9c 2d]. You bet the flop, two called, and the turn went check, check, check. Now they've checked the river. $118.",
        [
          check("fine", "You win, and you leave a bet behind."),
          bet(
            "best",
            "$35. Sevens, nines and curious pairs. A better king would have bet one of these streets.",
            0.3,
          ),
          bet("wrong", "$105 folds every one of the hands you're after.", 0.9, "big"),
        ],
        "They've each had two chances to say they've got a good king. What's left is small pairs, so charge a small-pair price.",
      ),
    ],
    [
      twist(
        "stations",
        "player",
        "Same line, but they're both stations.",
        [
          changed["king-ten-stations"],
          act(
            "station-river",
            ["choose", ["station", "inelastic"]],
            "Two checks to you. $118.",
            [
              check("wrong", "This is what stations are for."),
              bet("fine", "$35 gets called. So would twice that.", 0.3),
              bet("best", "$70. A seven sighs and puts it in.", 0.6, "bigger"),
            ],
            "They don't hear the size, so say a bigger one.",
          ),
        ],
        "The bet was always right. Who's calling it moved the number.",
      ),
      twist(
        "kicker",
        "cards",
        "The recs again. You've got [Kc 5c].",
        [
          changed["king-five-quiet-river"],
          act(
            "weak-king",
            ["choose", ["thin-value", "kicker"]],
            "Two checks. $118.",
            [
              check("fine", "Reasonable. There's hardly a king that's worse."),
              bet(
                "best",
                "$35. The hands calling are still sevens and nines, and a king that beats you has stayed quiet twice.",
                0.3,
              ),
              bet("wrong", "$105 is asking king-six to call.", 0.9, "big"),
            ],
            "A kicker matters when kings call. At $35 it's mostly smaller pairs.",
          ),
        ],
        "Hardly anything moved, though it feels as if something should have. You aren't betting to beat kings.",
      ),
      twist(
        "bet-into",
        "action",
        "[Kc Tc] again. This time the big blind bets $60 on the river and the other one calls.",
        [
          changed["king-ten-river-bet"],
          act(
            "facing",
            ["choose", ["bluff-catcher", "pot-odds"]],
            "$60 to you, $238 in the middle.",
            [
              fold(
                "best",
                "The bet could be light. The call is the trouble: he paid $60 behind it, and that's usually a king about as good as yours, or better.",
              ),
              call(
                "best",
                "20% needed. If the bettor leads weak kings and this caller pays with sevens, you've got that, just.",
              ),
              shove("wrong", "Worse folds and better doesn't."),
            ],
            "You checked the turn, so the bet may well be somebody helping himself. Nobody was bluffing the *second* man, though, and you have to beat him too. Heads-up this is an easy call. Three-way it's about level, and what decides it is how light the caller calls.",
          ),
        ],
        "You stopped being the one asking. Your check on the turn is part of why he's betting. It has nothing to do with why the other one called.",
      ),
    ],
    "On a quiet river, work out who pays before how much. And your check can invite a bet, but not the call behind it.",
  ),
  run(
    "seven-six-open-ender",
    tags(2, "flop", "in", "single", "deep", ["rec", "station"]),
    "Eight outs, then fifteen",
    [
      spot["seven-six-open-ender"],
      act(
        "start",
        ["choose", ["open-ender", "implied-odds"]],
        "[7h 6h] on [Ks 8s 5c]. The raiser bets $35, the station calls. $111, and everyone's got about $255 behind.",
        [
          fold("fine", "Two of your eight outs put a third spade out there."),
          call(
            "best",
            "24% needed, about 28% if you see both cards, and two people who'll pay a straight.",
          ),
          raise("wrong", "Seven-high, and she isn't folding a king.", 0.8),
        ],
        "A nine or a four gives you the best straight. It's hard to see coming, and there's money behind it.",
      ),
    ],
    [
      later(
        "turn",
        "You both call. The turn's the [2d], he bets $120 and she calls again.",
        [
          changed["seven-six-turn"],
          act(
            "turn-bet",
            ["choose", ["pot-odds", "open-ender"]],
            "$120 to you, $386 in the middle, $135 behind each of them.",
            [
              fold("best", "Eight outs with one card to come is 17%. He's charging 24%."),
              call(
                "wrong",
                "You'd need about $185 more on the river, every time you hit. They've only got $135 each.",
              ),
              shove("wrong", "They've both called or bet twice. No."),
            ],
            "On the flop you had two cards and deep stacks. Now it's one card, and most of the money's already in.",
          ),
        ],
        "The draw's the same and half its chances are gone. So is most of what you'd win afterwards.",
      ),
      twist(
        "spades",
        "cards",
        "Back to the flop, and you've got [7s 6s].",
        [
          changed["seven-six-of-spades"],
          act(
            "monster",
            ["choose", ["combo-draw", "semi-bluff"]],
            "$35 to you, $111 in there.",
            [
              fold("wrong", "You're the favourite."),
              call("fine", "Nothing wrong with it. You'll wish there was more in there on a nine."),
              raise(
                "best",
                "To $150. Fifteen outs, close to half the pot even against both of them, and sometimes they go.",
                0.8,
              ),
            ],
            "A flush draw on top of the straight draw. You can put money in with this and not mind who calls.",
          ),
        ],
        "The suits did that. Same two ranks, and it went from paying a price to setting one.",
      ),
    ],
    "Count outs, count cards to come, and count what's behind. All three have to be there for a call.",
  ),
  run(
    "kings-under-the-gun",
    tags(2, "flop", "out", "single", "deep", ["rec", "station"]),
    "Kings from the front and the back",
    [
      spot["kings-under-the-gun"],
      act(
        "start",
        ["choose", ["overpair", "out-of-position"]],
        "You raised [Kc Ks] first in and three people called $12. [Jd 7s 2h], $51, and you're first.",
        [
          check(
            "wrong",
            "Who bets this for you? Nobody here has shown you they would, and a dry board gives them no reason.",
          ),
          bet(
            "best",
            "$30. Jacks, sevens and pocket pairs, and the station with anything at all.",
            0.6,
          ),
          bet("wrong", "$100 and you'd like to be called by what?", 2, "huge"),
        ],
        "You'd check if there was a bettor behind you. There are two recs and a station, so you do the betting.",
      ),
    ],
    [
      twist(
        "button",
        "position",
        "Same people, same $12, but they'd limped and you've got the button. All three check.",
        [
          changed["kings-on-the-button"],
          act(
            "last",
            ["choose", ["in-position", "value-bet"]],
            "[Jd 7s 2h], $51, everyone's checked to you.",
            [
              check("wrong", "You're last. A check here just ends the street."),
              bet("best", "$30, for the same people.", 0.6),
              shove("wrong", "$288 into $51."),
            ],
            "Same bet. You're just happier making it.",
          ),
        ],
        "Nothing in the play moved. What you gained is hearing three checks first and having the last word on the turn.",
      ),
      twist(
        "raised",
        "action",
        "First again. You bet $30, the hijack makes it $100, and the station shoves over *that*.",
        [
          changed["kings-raised-and-called"],
          act(
            "raised-and-called",
            ["choose", ["overpair", "read"]],
            "$258 more to you, $469 in the middle.",
            [
              fold(
                "best",
                "The raise could still be ace-jack having a go. A station shoving over a raise has a set or two pair.",
              ),
              call("wrong", "35% needed. Kings beat both of them about one time in seven."),
            ],
            "Against the raise alone, kings are close enough to look at the price. The shove is what settles it: she doesn't bet, never mind raise a raiser.",
          ),
        ],
        "The cards and the board are what they were. A raise and a shove took away nearly everything you beat.",
      ),
    ],
    "Where you sit changes how comfortable it is. What they *do* changes what you should do.",
  ),
  run(
    "jack-nine-callers-behind",
    tags(2, "flop", "out", "single", "normal", ["rec"]),
    "The price gets worse and worse",
    [
      spot["jack-nine-callers-behind"],
      act(
        "start",
        ["choose", ["multiway", "kicker"]],
        "[Jd 9d] on [Jh 6s 3c] in the big blind. The raiser bets $30 and two people call. $131 in the middle.",
        [
          fold(
            "best",
            "19% needed. Three hands like this flop and you beat all of them about one time in nine.",
          ),
          call("wrong", "“I have to, look at the pot.” Look at who made it."),
          raise("wrong", "Three people have something. One of them has a better jack.", 0.8),
        ],
        "It's the best price you'll be offered all night and it still isn't enough. Then there are two more streets, from the front, with one pair and a nine.",
      ),
    ],
    [
      twist(
        "one-call",
        "action",
        "The button folds instead. One caller.",
        [
          changed["jack-nine-one-caller"],
          act(
            "two-in",
            ["choose", ["pot-odds", "kicker"]],
            "$30 to you, $101 in the middle. You need 23% now.",
            [
              fold("best", "Two people to beat, from the front, with that kicker."),
              call("wrong", "You're six points short, and there are two more streets to pay for."),
              raise("wrong", "Into two hands with something in them.", 0.8),
            ],
            "You win a bit more often and you pay a bit more for it. Still no.",
          ),
        ],
        "The price got worse by four points and your chances got better by about five. Hardly a different spot.",
      ),
      twist(
        "nobody",
        "action",
        "Now the hijack folds too. It's you and the raiser.",
        [
          changed["jack-nine-alone"],
          act(
            "alone",
            ["choose", ["heads-up", "pot-odds"]],
            "$30 to you, $71 in the middle, 30%.",
            [
              fold("fine", "He raised up front. Queen-jack and better isn't rare."),
              call(
                "best",
                "One man, one bet, and you've got about the 30% you need. He does this with ace-king and tens too.",
              ),
              raise("wrong", "It folds the hands you beat and keeps the ones you don't.", 0.8),
            ],
            "Top pair against one person's first bet. Call it, and see if he does it again.",
          ),
        ],
        "The worst price of the three is the only one you take. There's one hand to beat, and it can be ace-high.",
        "last",
      ),
    ],
    "Each caller gives you a discount and takes some of the hand off you. With one pair and a poor kicker, the discount doesn't catch up.",
  ),
  run(
    "ten-nine-flush-river",
    tags(3, "river", "in", "single", "deep", ["rec"]),
    "Three hearts on the river",
    [
      spot["ten-nine-flush-river"],
      act(
        "start",
        ["choose", ["value-bet", "nuts"]],
        "[Th 9h]. The flop was [Kh 7h 4c], the turn [2s] was checked, and the river's the [Qh]. The raiser bets $45 and the cutoff calls. $183.",
        [
          fold("wrong", "You got there."),
          call("fine", "Safe, and you'll win most of the time. You're leaving some behind."),
          raise(
            "best",
            "To $135. King-queen, sets and curious kings pay. Only the ace and the jack of hearts beat you.",
            0.4,
          ),
        ],
        "A ten-high flush sounds small. With the king and queen on the board there are just two hearts above it.",
      ),
    ],
    [
      twist(
        "sevens",
        "cards",
        "You've got [7c 7d]: a set, and no heart.",
        [
          changed["sevens-flush-river"],
          act(
            "set-no-heart",
            ["choose", ["set", "bluff-catcher"]],
            "Same bet, same call. $45 to you.",
            [
              fold("wrong", "It's a set, for a quarter of the pot."),
              call("best", "You beat two pair, kings and curiosity, and 20% is all it takes."),
              raise(
                "fine",
                "To $135. King-queen might pay you. Every flush will, and there are a lot of those.",
                0.4,
              ),
            ],
            "A bet and a call isn't a flush every time, so three sevens is plenty for $45. Then ask who calls a raise. It's king-queen and people with two hearts, in about equal numbers, and if one of them shoves you have to let it go.",
          ),
        ],
        "With the flush, the people who call a raise are mostly behind you. With the set it's about half of them. Same bet, same call, and the raise has stopped earning anything.",
      ),
      twist(
        "raised",
        "action",
        "Still the sevens. This time the cutoff doesn't call the $45. He makes it $150.",
        [
          changed["sevens-flush-raised"],
          act(
            "facing-raise",
            ["choose", ["set", "read"]],
            "$150 to you, $288 in the middle, and the first man's still to answer.",
            [
              fold(
                "best",
                "Raising a bet on the third heart is a flush nearly every time. Three sevens isn't one.",
              ),
              call(
                "wrong",
                "34% needed. You beat two pair and a smaller set, and they mostly just call here.",
              ),
              shove("wrong", "Flushes don't fold and the rest were behind."),
            ],
            "He called with hearts, checked when they missed, and raised when one came. Sets are allowed to be second best.",
          ),
        ],
        "The cards on the table are the same. A call left room for two pair and kings, and a raise doesn't leave much.",
        "last",
      ),
    ],
    "On the third heart, ask what a *call* can be and what a *raise* can be. They're different lists.",
  ),
  drill(
    "paint-the-nits-call",
    undefined,
    tags(2, "flop", "in", "single", "normal", ["nit"], true),
    paint(
      "range",
      ["read", ["nit", "range"]],
      "[Kd 8s 3h]. A loose player bets $25, and a nit who'd called a $10 raise calls it cold with someone still behind him. Before the flop he re-raises aces, kings and queens, and only calls with ace-king. Paint what he can have.",
      {
        must: "88, 33, AK, KQs",
        not: "22, 44-77, QJs, JTs, T9s, 98s, A5s, QJo",
        dead: "Kd 8s 3h",
      },
      "Sets, and kings with a good kicker. King-jack is left free, and so are nines to jacks: some nits call once and some don't. Everything smaller went in the muck, and he's the reason your king-ten should go with it.",
    ),
  ),
  drill(
    "which-hand-does-what",
    undefined,
    tags(2, "flop", "in", "single", "deep", ["rec"], true),
    sort(
      "hands",
      ["choose", ["multiway", "value-bet"]],
      "[Jh Tc 4h]. A rec bets $25 into $41, another rec calls, and you close the action with $290 behind. What does each of your hands do?",
      { raise: "Raise", call: "Call", fold: "Fold" },
      [
        item(
          "fours",
          "[4s 4d]",
          "raise",
          undefined,
          "Two people with something and a board that's about to change.",
        ),
        item(
          "king-queen-hearts",
          "[Kh Qh]",
          "raise",
          undefined,
          "Open-ended with a flush draw. Calling's fine too, but you can stand any answer.",
        ),
        item(
          "ace-five-hearts",
          "[Ah 5h]",
          "call",
          undefined,
          "Best draw, nothing made. Bring them along.",
        ),
        item("nine-eight", "[9s 8s]", "call", undefined, "Queens and sevens, and they're paying."),
        item(
          "ace-ten",
          "[As Td]",
          "fold",
          undefined,
          "Second pair against two hands that beat it or can.",
        ),
        item(
          "jack-seven",
          "[Jd 7d]",
          "fold",
          undefined,
          "Top pair, terrible kicker, two people in.",
        ),
        item(
          "ace-king",
          "[As Kd]",
          "fold",
          undefined,
          "A gutshot and two overcards that might not even be good when they come.",
        ),
      ],
      "Look at the shape of it: big hands and huge draws raise, good draws call, and one pair mostly goes. Heads-up, half of the last pile would be calling.",
    ),
  ),
  drill(
    "how-the-pot-grows",
    undefined,
    tags(1, "turn", "in", "single", "normal", [], true),
    number(
      "turn-pot",
      ["predict", ["geometric", "multiway"]],
      "$51 in the middle, four of you. You bet $25 on the flop and get two callers. On the turn you bet $60 and one of them calls. What's in the middle on the river?",
      [246, 6, "$"],
      "$51 and three lots of $25 is $126. Two lots of $60 on top makes $246. From $51, with two bets nobody blinked at.",
    ),
  ),
  drill(
    "one-of-the-three",
    undefined,
    tags(1, "flop", "in", "single", "normal", [], true),
    number(
      "at-least-one",
      ["read", ["multiway"]],
      "You've got kings and there's an ace on the flop. You reckon each of your three callers has an ace about one time in five. How often does *somebody* have one?",
      [49, 5, "%"],
      "Each one hasn't 80% of the time. 0.8 × 0.8 × 0.8 is 51%, so somebody has it the other 49%. Kings against one caller are fine there. Against three it's a coin flip before anyone's bet.",
    ),
  ),
  drill(
    "bad-turns-for-ace-king",
    undefined,
    tags(1, "turn", "in", "single", "normal", [], true),
    pick(
      "cards",
      ["predict", ["scare-card", "runout"]],
      "You've got [Ac Kd] on [Kh 9h 5s], you bet, and two people called. Which turn cards should make you slow down?",
      [
        yes("heart", "[4h]", "The flush draw was the most likely thing calling."),
        yes("ten", "[Th]", "Flush, and queen-jack's a straight."),
        yes("nine", "[9c]", "Nines were calling you. Now there are three of them."),
        no("deuce", "[2c]", "Changes nothing. Bet again."),
        no("king", "[Ks]", "That's yours, and it makes it less likely they had one."),
        no("ace", "[Ad]", "Top two. An ace-high that called you just fell in love, too."),
      ],
      "Go through what *called*: hearts, nines, worse kings, queen-jack. A card's bad when it finishes one of those. A big card that helps none of them is nothing to worry about.",
    ),
  ),
];

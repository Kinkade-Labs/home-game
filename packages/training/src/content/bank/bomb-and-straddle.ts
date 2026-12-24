/** Bomb pots on one board, straddled pots, and the end of the night when there are four of you. */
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
  "bomb-king-ten": {
    bombPot: 5,
    hero: "CO",
    cards: "Kd Tc",
    villains: {
      SB: { type: "rec" },
      BB: { type: "station" },
      UTG: { type: "rec" },
      HJ: { type: "whale" },
      BTN: { type: "rec" },
    },
    line: {
      pre: "",
      flop: {
        cards: "Ks 9d 4h",
        acts: "SB check, BB check, UTG check, HJ check, CO bet 25, BTN fold, SB call, BB call, UTG fold, HJ fold",
      },
      turn: { card: "6s", acts: "SB check, BB check, CO bet 65, SB fold, BB call" },
      river: { card: "4s", acts: "BB check, CO bet 35, BB allin" },
    },
  },
  "bomb-nine-four": {
    bombPot: 5,
    hero: "BB",
    cards: "9c 4s",
    villains: {
      SB: { type: "rec" },
      UTG: { type: "rec" },
      HJ: { type: "station" },
      CO: { type: "rec" },
      BTN: { type: "whale" },
    },
    line: {
      pre: "",
      flop: {
        cards: "9h 7h 4d",
        acts: "SB check, BB bet 25, UTG fold, HJ call, CO raise 90, BTN fold, SB fold",
      },
    },
  },
  "bomb-ace-of-clubs-draw": {
    bombPot: 5,
    hero: "UTG",
    cards: "Ac 6c",
    villains: {
      SB: { type: "rec" },
      BB: { type: "rec" },
      HJ: { type: "whale" },
      CO: { type: "rec" },
      BTN: { type: "station" },
    },
    line: {
      pre: "",
      flop: { cards: "Qc Tc 3d", acts: "SB bet 15, BB call, UTG call, HJ call, CO fold, BTN call" },
      turn: { card: "5s", acts: "SB bet 40, BB call" },
    },
  },
  "bomb-overpair-tens": {
    bombPot: 5,
    hero: "SB",
    cards: "Th Ts",
    villains: {
      BB: { type: "rec" },
      UTG: { type: "whale" },
      HJ: { type: "station" },
      CO: { type: "rec" },
      BTN: { type: "rec" },
    },
    line: {
      pre: "",
      flop: { cards: "8c 5d 2s", acts: "SB bet 25, BB fold, UTG call, HJ call, CO fold, BTN fold" },
      turn: { card: "7c", acts: "SB check, UTG check, HJ check" },
      river: { card: "6d", acts: "SB check, UTG bet 45, HJ call" },
    },
  },
  "bomb-four-handed-second-pair": {
    players: 4,
    bombPot: 5,
    hero: "BTN",
    cards: "Jc 8s",
    villains: { SB: { type: "rec" }, BB: { type: "rec" }, CO: { type: "station" } },
    line: {
      pre: "",
      flop: {
        cards: "Qd 8h 3c",
        acts: "SB check, BB check, CO check, BTN bet 10, SB fold, BB call, CO call",
      },
      turn: { card: "2h", acts: "BB check, CO check, BTN check" },
      river: { card: "Kh", acts: "BB check, CO bet 25" },
    },
  },
  "bomb-ten-dollar-set": {
    players: 5,
    stack: 300,
    bombPot: 10,
    hero: "BB",
    cards: "7c 7d",
    villains: {
      SB: { type: "rec" },
      HJ: { type: "rec" },
      CO: { type: "whale" },
      BTN: { type: "rec" },
    },
    line: {
      pre: "",
      flop: { cards: "Kd 7s 5d", acts: "SB check, BB bet 40, HJ fold, CO call, BTN call, SB fold" },
      turn: { card: "9d", acts: "BB bet 90, CO raise 250, BTN fold" },
    },
  },
  "bomb-jack-high-flush": {
    bombPot: 5,
    hero: "BTN",
    cards: "Jd 5d",
    villains: {
      SB: { type: "rec" },
      BB: { type: "station" },
      UTG: { type: "rec" },
      HJ: { type: "rec" },
      CO: { type: "whale" },
    },
    line: {
      pre: "",
      flop: {
        cards: "Ad 9d 6s",
        acts: "SB check, BB check, UTG bet 20, HJ call, CO call, BTN call, SB fold, BB fold",
      },
      turn: { card: "2d", acts: "UTG check, HJ bet 60, CO call" },
    },
  },
  "bomb-ace-three": {
    bombPot: 5,
    hero: "HJ",
    cards: "Ah 3s",
    villains: {
      SB: { type: "rec" },
      BB: { type: "rec" },
      UTG: { type: "station" },
      CO: { type: "rec" },
      BTN: { type: "maniac" },
    },
    line: {
      pre: "",
      flop: { cards: "As Jh 7c", acts: "SB check, BB check, UTG check" },
    },
  },
  "bomb-queen-deuce": {
    stack: 100,
    bombPot: 5,
    hero: "BB",
    cards: "Qs 2s",
    villains: {
      SB: { type: "rec" },
      UTG: { type: "rec" },
      HJ: { type: "rec" },
      CO: { type: "station" },
      BTN: { type: "whale" },
    },
    line: {
      pre: "",
      flop: { cards: "Qd Jh 8c", acts: "SB bet 20" },
    },
  },
  "bomb-kings-one-heart": {
    bombPot: 5,
    hero: "CO",
    cards: "Kc Kh",
    villains: {
      SB: { type: "rec" },
      BB: { type: "rec" },
      UTG: { type: "whale" },
      HJ: { type: "rec" },
      BTN: { type: "station" },
    },
    line: {
      pre: "",
      flop: { cards: "Jh 8h 4h", acts: "SB check, BB check, UTG bet 20, HJ call" },
    },
  },
  "bomb-five-four": {
    bombPot: 5,
    hero: "BTN",
    cards: "5h 4c",
    villains: {
      SB: { type: "rec" },
      BB: { type: "rec" },
      UTG: { type: "station" },
      HJ: { type: "rec" },
      CO: { type: "rec" },
    },
    line: {
      pre: "",
      flop: { cards: "Ks 7d 6c", acts: "SB check, BB check, UTG check, HJ bet 20, CO call" },
    },
  },
  "straddle-king-queen": {
    hero: "BTN",
    cards: "Ks Qc",
    villains: { UTG: { type: "rec" }, HJ: { type: "rec" }, BB: { type: "rec" } },
    line: {
      pre: "UTG straddle, HJ call, CO fold, BTN raise 22, SB fold, BB fold, UTG call, HJ call",
      flop: { cards: "Kh 9d 5c", acts: "UTG check, HJ check, BTN bet 40, UTG call, HJ call" },
      turn: { card: "Jd", acts: "UTG check, HJ check" },
    },
  },
  "straddle-eights": {
    hero: "CO",
    cards: "8h 8d",
    villains: { UTG: { type: "whale" }, HJ: { type: "rec" }, BTN: { type: "rec" } },
    line: {
      pre: "UTG straddle, HJ raise 16, CO call, BTN call, SB fold, BB fold, UTG call",
      flop: { cards: "Jc 7s 4d", acts: "UTG check, HJ bet 40" },
    },
  },
  "straddle-free-look": {
    hero: "UTG",
    cards: "Td 6d",
    villains: { HJ: { type: "rec" }, BTN: { type: "rec" }, BB: { type: "station" } },
    line: {
      pre: "UTG straddle, HJ call, CO fold, BTN call, SB fold, BB call, UTG check",
      flop: { cards: "Th 7d 6s", acts: "BB check, UTG bet 15, HJ call, BTN call, BB fold" },
      turn: { card: "Qd", acts: "UTG bet 50, HJ fold, BTN call" },
      river: { card: "8c", acts: "" },
    },
  },
  "straddle-ace-king": {
    hero: "SB",
    cards: "Ah Ks",
    villains: { UTG: { type: "rec" }, CO: { type: "rec" }, BTN: { type: "station" } },
    line: {
      pre: "UTG straddle, HJ fold, CO raise 16, BTN call",
    },
  },
  "queen-ten-cutoff": {
    hero: "CO",
    cards: "Qh Td",
    villains: { UTG: { type: "rec" }, BTN: { type: "rec" }, BB: { type: "rec" } },
    line: { pre: "UTG fold, HJ fold" },
  },
  "straddle-short-tens": {
    stack: 120,
    hero: "BTN",
    cards: "Tc Th",
    villains: { UTG: { type: "whale" }, HJ: { type: "rec" }, CO: { type: "station" } },
    line: { pre: "UTG straddle, HJ raise 16, CO call" },
  },
  "straddle-seven-five": {
    stack: 300,
    hero: "BTN",
    cards: "7s 5s",
    villains: { UTG: { type: "rec" }, HJ: { type: "rec" }, CO: { type: "rec" } },
    line: { pre: "UTG straddle, HJ call, CO call" },
  },
  "double-straddle-jacks": {
    hero: "BTN",
    cards: "Jh Jd",
    villains: { UTG: { type: "rec" }, HJ: { type: "whale" }, CO: { type: "rec" } },
    line: { pre: "UTG straddle, HJ straddle, CO call" },
  },
  "straddle-ace-ten-flop": {
    hero: "UTG",
    cards: "Ad Tc",
    villains: { CO: { type: "rec" }, BTN: { type: "rec" }, SB: { type: "rec" } },
    line: {
      pre: "UTG straddle, HJ fold, CO call, BTN call, SB call, BB fold, UTG raise 26, CO call, BTN call, SB fold",
      flop: { cards: "Ah 9s 8s", acts: "UTG bet 40, CO call, BTN fold" },
      turn: { card: "7s", acts: "UTG check, CO bet 60" },
    },
  },
  "four-handed-king-ten": {
    players: 4,
    hero: "BB",
    cards: "Kc Td",
    villains: { CO: { type: "rec" }, BTN: { type: "rec" }, SB: { type: "station" } },
    line: {
      pre: "CO raise 8, BTN call, SB fold, BB call",
      flop: { cards: "Ks 8h 5h", acts: "BB check, CO bet 12, BTN call, BB call" },
      turn: { card: "2c", acts: "BB check, CO bet 45, BTN fold" },
    },
  },
  "four-handed-ace-five": {
    players: 4,
    hero: "CO",
    cards: "As 5s",
    villains: { BTN: { type: "rec" }, SB: { type: "station" }, BB: { type: "rec" } },
    line: {
      pre: "CO raise 8, BTN call, SB fold, BB call",
      flop: { cards: "Ac Qd 6h", acts: "BB check, CO bet 12, BTN call, BB call" },
      turn: { card: "9c", acts: "BB check" },
    },
  },
  "three-handed-queen-ten": {
    players: 3,
    hero: "BTN",
    cards: "Qd Ts",
    villains: { SB: { type: "rec" }, BB: { type: "station" } },
    line: {
      pre: "BTN raise 8, SB call, BB call",
      flop: { cards: "Th 6c 3d", acts: "SB check, BB check, BTN bet 15, SB fold, BB call" },
      turn: { card: "Ac", acts: "BB check" },
    },
  },
  "four-handed-reraise": {
    players: 4,
    hero: "BB",
    cards: "9s 9d",
    villains: { CO: { type: "maniac" }, BTN: { type: "rec" }, SB: { type: "nit" } },
    line: { pre: "CO raise 10, BTN call, SB fold" },
  },
  "four-handed-jack-eight": {
    players: 4,
    hero: "SB",
    cards: "Jc 8c",
    villains: { CO: { type: "rec" }, BTN: { type: "station" }, BB: { type: "reg" } },
    line: { pre: "CO call, BTN call" },
  },
  "three-handed-bottom-pair": {
    players: 3,
    hero: "BB",
    cards: "Ad 4d",
    villains: { BTN: { type: "reg" }, SB: { type: "rec" } },
    line: {
      pre: "BTN raise 6, SB call, BB call",
      flop: { cards: "Kh 9c 4s", acts: "SB check, BB check, BTN bet 7, SB fold, BB call" },
      turn: { card: "9d", acts: "BB check, BTN bet 25" },
    },
  },
  "bomb-sixes": {
    stack: 300,
    bombPot: 5,
    hero: "CO",
    cards: "6c 6s",
    villains: {
      SB: { type: "rec" },
      BB: { type: "station" },
      UTG: { type: "rec" },
      HJ: { type: "rec" },
      BTN: { type: "whale" },
    },
    line: {
      pre: "",
      flop: { cards: "Jd 9h 4c", acts: "SB check, BB check, UTG bet 20, HJ fold" },
    },
  },
  "bomb-low-end": {
    bombPot: 5,
    hero: "BTN",
    cards: "5h 3h",
    villains: {
      SB: { type: "rec" },
      BB: { type: "rec" },
      UTG: { type: "station" },
      HJ: { type: "rec" },
      CO: { type: "rec" },
    },
    line: {
      pre: "",
      flop: {
        cards: "7d 6s 4c",
        acts: "SB check, BB check, UTG check, HJ bet 25, CO call, BTN raise 85, SB fold, BB fold, UTG fold, HJ call, CO call",
      },
      turn: { card: "8s", acts: "HJ allin, CO call" },
    },
  },
  "straddle-queens-button": {
    stack: 300,
    hero: "BTN",
    cards: "Qh Qc",
    villains: { UTG: { type: "rec" }, HJ: { type: "rec" }, CO: { type: "station" } },
    line: {
      pre: "UTG straddle, HJ raise 16, CO call, BTN raise 75, SB fold, BB fold, UTG fold, HJ call, CO call",
      flop: { cards: "Ac 8s 4d", acts: "HJ check, CO check" },
    },
  },
  "three-handed-ace-seven": {
    stack: 300,
    players: 3,
    hero: "BTN",
    cards: "Ah 7c",
    villains: { SB: { type: "rec" }, BB: { type: "rec" } },
    line: { pre: "" },
  },
  "straddler-shoves": {
    hero: "CO",
    cards: "Ad Jc",
    villains: { UTG: { type: "whale", stack: 75 }, HJ: { type: "rec" } },
    line: {
      pre: "UTG straddle, HJ call, CO raise 22, BTN fold, SB fold, BB fold, UTG allin, HJ fold",
    },
  },
  "bomb-gutshot": {
    bombPot: 5,
    hero: "BTN",
    cards: "Jh 9d",
    villains: {
      SB: { type: "rec" },
      BB: { type: "whale" },
      UTG: { type: "rec" },
      HJ: { type: "rec" },
      CO: { type: "station" },
    },
    line: {
      pre: "",
      flop: { cards: "Qc 8s 4h", acts: "SB check, BB check, UTG bet 30, HJ call, CO call" },
    },
  },
  "bomb-aces-raised": {
    bombPot: 5,
    hero: "BTN",
    cards: "Ad Ac",
    villains: {
      SB: { type: "rec" },
      BB: { type: "rec" },
      UTG: { type: "whale" },
      HJ: { type: "rec" },
      CO: { type: "station" },
    },
    line: {
      pre: "",
      flop: { cards: "9s 7h 5h", acts: "SB check, BB check, UTG bet 20, HJ raise 75, CO fold" },
    },
  },
  "bomb-ten-six-turn-shove": {
    bombPot: 5,
    hero: "BTN",
    cards: "Tc 6d",
    villains: {
      SB: { type: "rec" },
      BB: { type: "station" },
      UTG: { type: "rec" },
      HJ: { type: "rec" },
      CO: { type: "rec" },
    },
    line: {
      pre: "",
      flop: {
        cards: "Th 6s 2d",
        acts: "SB check, BB check, UTG check, HJ check, CO check, BTN bet 25, SB fold, BB call, UTG fold, HJ fold, CO call",
      },
      turn: { card: "Js", acts: "BB bet 90, CO fold" },
    },
  },
  "straddle-ace-nine-blind": {
    hero: "SB",
    cards: "Ad 9c",
    villains: { UTG: { type: "rec" }, BTN: { type: "rec" } },
    line: { pre: "UTG straddle, HJ fold, CO fold, BTN raise 16" },
  },
  "jack-nine-first-of-four": {
    stack: 300,
    players: 4,
    hero: "CO",
    cards: "Jd 9c",
    villains: { BTN: { type: "rec" }, SB: { type: "rec" }, BB: { type: "rec" } },
    line: { pre: "" },
  },
  "bomb-ace-king-missed": {
    bombPot: 5,
    hero: "CO",
    cards: "Ad Kh",
    villains: {
      SB: { type: "rec" },
      BB: { type: "rec" },
      UTG: { type: "station" },
      HJ: { type: "whale" },
      BTN: { type: "rec" },
    },
    line: {
      pre: "",
      flop: { cards: "Ts 8s 5c", acts: "SB check, BB check, UTG check, HJ check" },
    },
  },
  "straddle-jack-five-option": {
    hero: "UTG",
    cards: "Js 5d",
    villains: { HJ: { type: "rec" }, CO: { type: "station" }, BB: { type: "rec" } },
    line: {
      pre: "UTG straddle, HJ call, CO call, BTN fold, SB fold, BB call, UTG check",
      flop: { cards: "Jd 8c 7c", acts: "BB check, UTG check, HJ bet 15, CO call, BB fold" },
    },
  },
  "three-handed-nit-raises": {
    stack: 300,
    players: 3,
    hero: "BB",
    cards: "Qc 8c",
    villains: { BTN: { type: "nit" }, SB: { type: "rec" } },
    line: { pre: "BTN raise 14, SB call" },
  },
  "bomb-set-four-hearts": {
    bombPot: 5,
    hero: "BB",
    cards: "4c 4s",
    villains: {
      SB: { type: "rec" },
      UTG: { type: "rec" },
      HJ: { type: "rec" },
      CO: { type: "whale" },
      BTN: { type: "station" },
    },
    line: {
      pre: "",
      flop: {
        cards: "Jh 9h 4d",
        acts: "SB check, BB bet 25, UTG fold, HJ call, CO call, BTN fold, SB fold",
      },
      turn: { card: "2h", acts: "BB bet 60, HJ call, CO call" },
      river: { card: "7h", acts: "BB check, HJ bet 50, CO allin" },
    },
  },
  "bomb-ace-king-raised": {
    bombPot: 5,
    hero: "BTN",
    cards: "Ad Kc",
    villains: {
      SB: { type: "rec" },
      BB: { type: "station" },
      UTG: { type: "rec" },
      HJ: { type: "rec" },
      CO: { type: "whale" },
    },
    line: {
      pre: "",
      flop: { cards: "Kh 8s 3d", acts: "SB check, BB check, UTG bet 20, HJ raise 75, CO fold" },
    },
  },
  "straddle-jacks-two-overcards": {
    hero: "BTN",
    cards: "Jh Jc",
    villains: { UTG: { type: "whale" }, HJ: { type: "rec" }, CO: { type: "rec" } },
    line: {
      pre: "UTG straddle, HJ call, CO call, BTN raise 28, SB fold, BB fold, UTG call, HJ call, CO call",
      flop: { cards: "Ad Qs 6c", acts: "UTG check, HJ check, CO check, BTN check" },
      turn: { card: "9d", acts: "UTG check, HJ bet 70, CO call" },
    },
  },
  "four-handed-ace-queen-raised": {
    players: 4,
    hero: "BTN",
    cards: "As Qd",
    villains: { CO: { type: "rec" }, SB: { type: "station" }, BB: { type: "rec" } },
    line: {
      pre: "CO call, BTN raise 12, SB call, BB fold, CO call",
      flop: { cards: "Qh 8s 3d", acts: "SB check, CO check, BTN bet 25, SB call, CO call" },
      turn: { card: "5h", acts: "SB check, CO check, BTN bet 60, SB raise 150, CO fold" },
    },
  },
  "straddle-aces-station-shoves": {
    stack: 300,
    hero: "CO",
    cards: "As Ac",
    villains: { UTG: { type: "rec" }, HJ: { type: "station" }, BTN: { type: "rec" } },
    line: {
      pre: "UTG straddle, HJ call, CO raise 20, BTN call, SB fold, BB fold, UTG call, HJ call",
      flop: {
        cards: "Jd 8s 4c",
        acts: "UTG check, HJ check, CO bet 50, BTN fold, UTG call, HJ allin",
      },
    },
  },
});

const changed = {
  "straddle-aces-no-caller": change(
    spot["straddle-aces-station-shoves"],
    "straddle-aces-no-caller",
    {
      line: {
        flop: {
          cards: "Jd 8s 4c",
          acts: "UTG check, HJ check, CO bet 50, BTN fold, UTG fold, HJ allin",
        },
      },
    },
  ),
  "straddle-aces-maniac-shoves": change(
    spot["straddle-aces-station-shoves"],
    "straddle-aces-maniac-shoves",
    {
      villains: { HJ: { type: "maniac" } },
    },
  ),
  "three-handed-ace-seven-nit": change(
    spot["three-handed-ace-seven"],
    "three-handed-ace-seven-nit",
    { villains: { SB: { type: "nit" } } },
  ),
  "six-handed-ace-seven": change(spot["three-handed-ace-seven"], "six-handed-ace-seven", {
    players: 6,
  }),
  "queen-ten-straddled": change(spot["queen-ten-cutoff"], "queen-ten-straddled", {
    line: { pre: "UTG straddle, HJ fold" },
  }),
  "ace-jack-straddled": change(spot["queen-ten-cutoff"], "ace-jack-straddled", {
    cards: "As Js",
    line: { pre: "UTG straddle, HJ fold" },
  }),
  "bomb-ace-three-last": change(spot["bomb-ace-three"], "bomb-ace-three-last", {
    line: { flop: { cards: "As Jh 7c", acts: "SB check, BB check, UTG bet 20" } },
  }),
  "bomb-ace-king": change(spot["bomb-ace-three"], "bomb-ace-king", { cards: "Ah Ks" }),
  "bomb-queen-deuce-three-left": change(spot["bomb-queen-deuce"], "bomb-queen-deuce-three-left", {
    players: 3,
    villains: { UTG: undefined, HJ: undefined, CO: undefined },
  }),
  "bomb-queen-jack-flopped": change(spot["bomb-queen-deuce"], "bomb-queen-jack-flopped", {
    cards: "Qs Jc",
  }),
  "bomb-kings-dry": change(spot["bomb-kings-one-heart"], "bomb-kings-dry", {
    line: { flop: { cards: "Jc 8d 4s", acts: "SB check, BB check, UTG bet 20, HJ call" } },
  }),
  "bomb-kings-raised": change(spot["bomb-kings-one-heart"], "bomb-kings-raised", {
    line: { flop: { cards: "Jh 8h 4h", acts: "SB check, BB check, UTG bet 20, HJ allin" } },
  }),
  "bomb-nine-eight": change(spot["bomb-five-four"], "bomb-nine-eight", { cards: "9d 8c" }),
  "bomb-five-four-pot-bet": change(spot["bomb-five-four"], "bomb-five-four-pot-bet", {
    line: {
      flop: { cards: "Ks 7d 6c", acts: "SB check, BB check, UTG check, HJ bet 50, CO call" },
    },
  }),
  "straddle-seven-five-raised": change(spot["straddle-seven-five"], "straddle-seven-five-raised", {
    line: { pre: "UTG straddle, HJ call, CO raise 25" },
  }),
  "straddle-ace-queen-late": change(spot["straddle-seven-five"], "straddle-ace-queen-late", {
    cards: "As Qs",
  }),
  "jacks-four-hundred": change(spot["double-straddle-jacks"], "jacks-four-hundred", { stack: 400 }),
  "five-four-double-straddle": change(spot["double-straddle-jacks"], "five-four-double-straddle", {
    cards: "5s 4s",
  }),
  "bomb-aces-just-called": change(spot["bomb-aces-raised"], "bomb-aces-just-called", {
    line: { flop: { cards: "9s 7h 5h", acts: "SB check, BB check, UTG bet 20, HJ call, CO fold" } },
  }),
  "bomb-aces-king-high": change(spot["bomb-aces-raised"], "bomb-aces-king-high", {
    line: {
      flop: { cards: "Ks 7h 2c", acts: "SB check, BB check, UTG bet 20, HJ raise 75, CO fold" },
    },
  }),
  "bomb-ace-ten-maniac": change(spot["bomb-ten-six-turn-shove"], "bomb-ace-ten-maniac", {
    cards: "Ac Td",
    villains: { BB: { type: "maniac" } },
  }),
  "bomb-ace-ten-turn-shove": change(spot["bomb-ten-six-turn-shove"], "bomb-ace-ten-turn-shove", {
    cards: "Ac Td",
  }),
  "straddle-ace-nine-folded": change(spot["straddle-ace-nine-blind"], "straddle-ace-nine-folded", {
    line: { pre: "UTG straddle, HJ fold, CO fold, BTN fold" },
  }),
  "straddle-ace-queen-blind": change(spot["straddle-ace-nine-blind"], "straddle-ace-queen-blind", {
    cards: "Ad Qc",
  }),
  "jack-nine-on-the-button": change(spot["jack-nine-first-of-four"], "jack-nine-on-the-button", {
    hero: "BTN",
    villains: { CO: { type: "rec" } },
    line: { pre: "CO fold" },
  }),
  "jack-nine-straddled-button": change(
    spot["jack-nine-first-of-four"],
    "jack-nine-straddled-button",
    { hero: "BTN", villains: { CO: { type: "rec" } }, line: { pre: "CO straddle" } },
  ),
};
export const BOMB_AND_STRADDLE: DrillItem[] = [
  drill(
    "bomb-king-ten",
    spot["bomb-king-ten"],
    tags(2, "river", "in", "bomb", "normal", ["station", "rec"], false),
    act(
      "flop",
      ["choose", ["bomb-pot", "value-bet"], flop(4)],
      "Five dollars each, six of you, [Ks 9d 4h]. You've got [Kd Tc] and it's checked to you with the button behind. $30.",
      [
        check("wrong", "Five people with any two cards get a free look at beating you."),
        bet("best", "$25. Nines, fours, any king with any old kicker.", 0.8),
        shove("wrong", "$195 to win $30."),
      ],
      "In a bomb pot king-six is in somebody's hand, and king-deuce. Your ten's a good kicker tonight.",
    ),
    act(
      "river",
      ["choose", ["station", "paired-board"]],
      "A rec and the station called, and then just her for $65 on the [6s] turn. The river's the [4s]. She checks, you bet $35, and *she* shoves. $70 more to you, $375 in the middle.",
      [
        fold(
          "best",
          "She calls. She doesn't shove. Spades got there, and fours just became three of a kind.",
        ),
        call(
          "wrong",
          "It's only 16%, and you haven't got 16%. She has never raised a river with a worse king.",
        ),
      ],
      "In an ordinary pot you'd say she can't have a four. In here nobody folded one. A station's raise is the easiest fold there is, whatever the price says.",
    ),
  ),
  drill(
    "bomb-nine-four",
    spot["bomb-nine-four"],
    tags(2, "flop", "out", "bomb", "normal", ["rec", "station"]),
    act(
      "bet",
      ["choose", ["bomb-pot", "fast-play"], flop(1)],
      "Nine-four offsuit, a hand you'd fold in your sleep, and it's [9h 7h 4d]. $30, one check, four people behind you.",
      [
        check(
          "wrong",
          "Hearts, tens, eights, sixes and fives are all bad news. There are a lot of them.",
        ),
        bet(
          "best",
          "$25. Nines, sevens, hearts and straight draws. That's most of the table.",
          0.8,
        ),
        bet("wrong", "$8 gives everyone the right price to beat you.", 0.27, "small"),
      ],
      "Two pair's real money in a bomb pot, for about one card.",
    ),
    act(
      "raised",
      ["choose", ["fast-play", "commitment"]],
      "The station calls and the cutoff, a rec, makes it $90. $170 in the middle and you've got $170.",
      [
        fold("wrong", "He does it with big draws, a good nine, and seven-four."),
        call("fine", "Then a heart comes and you've got $105 and a headache."),
        shove(
          "best",
          "You're ahead of most of what he's got and there's hardly any stack left to protect.",
        ),
      ],
      "Nine-seven and the sets beat you, and there aren't many of those. Hearts, nines and eight-six pay. One pair you'd fold here. Two pair you get in.",
    ),
  ),
  drill(
    "bomb-nut-club-draw",
    spot["bomb-ace-of-clubs-draw"],
    tags(2, "turn", "middle", "bomb", "normal", ["rec", "whale", "station"]),
    act(
      "flop",
      ["choose", ["nut-draw", "bomb-pot"], flop(2)],
      "[Ac 6c] on [Qc Tc 3d]. A bet of $15, one call, and you, with three people behind. $60.",
      [
        fold("wrong", "It's the best draw on the table."),
        call("best", "Everyone's welcome."),
        raise(
          "best",
          "To $85. It can win it there and then, and nobody who calls has a better draw.",
          0.9,
        ),
      ],
      "In a bomb pot somebody else is on clubs more often than usual, and they'll be thrilled when one comes. Leave them in.",
    ),
    number(
      "price",
      ["read", ["pot-odds"], turn(2)],
      "Both of the others called too. The turn's the [5s]. The small blind bets $40, the big blind calls, and there's $185 in the middle. What share of the time do you need?",
      [18, 2, "%"],
      "$40 to play for $225. 18%.",
    ),
    act(
      "turn",
      ["choose", ["implied-odds", "out"]],
      "Nine clubs, one card to come, two people behind you.",
      [
        fold("wrong", "Nine in 46 is about 20%, before anybody pays you on the river."),
        call(
          "best",
          "The price is right by itself, and there's a fair chance one of these four has a smaller flush draw.",
        ),
        shove("wrong", "$180 with ace-high, into two people who like it and a station."),
      ],
      "Some of your clubs pair the board, and that's fine at this price. With [8c 6c] it'd be a much sadder call.",
    ),
  ),
  drill(
    "bomb-tens-four-to-a-straight",
    spot["bomb-overpair-tens"],
    tags(2, "river", "out", "bomb", "normal", ["whale", "station"]),
    act(
      "flop",
      ["choose", ["overpair", "bomb-pot"], flop(0)],
      "Tens in the small blind, [8c 5d 2s], five people behind you with any two cards. $30.",
      [
        check(
          "wrong",
          "Every nine or better on the turn helps one of five hands. You want them paying.",
        ),
        bet("best", "$25. Eights and fives and backdoor everything.", 0.8),
        shove("wrong", "$195 into $30."),
      ],
      "You're winning this flop most of the time and you'll win it by the river less than a third of the time if they all stay. Charge while it's true.",
    ),
    act(
      "river",
      ["choose", ["scare-card", "multiway"]],
      "The whale and the station call. The [7c] is checked round. The river's the [6d]: [8c 5d 2s 7c 6d]. You check, the whale bets $45, the station calls. $195.",
      [
        fold(
          "best",
          "Any nine or any four is a straight, and nobody folded those before the flop.",
        ),
        call(
          "wrong",
          "18% needed and it feels cheap. You've got to beat *both* of them with one pair.",
        ),
      ],
      "Four cards to a straight in a bomb pot means somebody has it until proven otherwise.",
    ),
  ),
  run(
    "bomb-aces",
    tags(2, "flop", "in", "bomb", "normal", ["whale", "rec", "station"]),
    "Aces, dealt to you for $5",
    [
      spot["bomb-aces-raised"],
      act(
        "start",
        ["choose", ["overpair", "bomb-pot"]],
        "Of course you've got aces: [Ad Ac], in a bomb pot, on [9s 7h 5h]. The whale bets $20 and a rec makes it $75. $125.",
        [
          fold("best", "Nine-seven, eight-six, seven-five, sets. Nobody folded any of them."),
          call("wrong", "38% needed. You're nowhere near it with the whale still in."),
          shove("wrong", "One pair, for $195, against a raise into six people."),
        ],
        "In a raised pot you'd at least think about it. Here every silly two pair got a ticket.",
      ),
    ],
    [
      twist(
        "called",
        "action",
        "The rec only *calls* the $20.",
        [
          changed["bomb-aces-just-called"],
          act(
            "bet-and-call",
            ["choose", ["overpair", "fast-play"]],
            "$20 to you, $70 in the middle.",
            [
              fold("wrong", "A bet and a call with random cards is a pair and a draw."),
              call("wrong", "Half the deck hurts on the turn, and you've let them see it cheaply."),
              raise(
                "best",
                "To $100. Nines, sevens and hearts pay, and they've got to do it now.",
                0.9,
              ),
            ],
            "You're the best hand most of the time, and you won't be for long.",
          ),
        ],
        "One word, “raises” to “calls”, and you go from folding aces to putting $100 in with them.",
      ),
      twist(
        "king-high",
        "board",
        "He raises to $75 again, but on [Ks 7h 2c].",
        [
          changed["bomb-aces-king-high"],
          act(
            "dry-raise",
            ["choose", ["read", "bomb-pot"]],
            "$75 to you, $125 in there.",
            [
              fold("best", "There's no draw to raise with. It's king-seven, king-deuce, a set."),
              call(
                "wrong",
                "He'd have to be doing this with one king, and recs just call with one king.",
              ),
              shove("wrong", "The dry board makes it *more* two pair, not less."),
            ],
            "It looks safer, and it's as bad. When there's nothing to draw to, a raise into a crowd is a made hand.",
          ),
        ],
        "The straights and flushes went away and the fold didn't. The draws had been the only good news in his raise.",
      ),
    ],
    "Aces in a bomb pot beat bets. They don't beat raises, on any board.",
  ),
  drill(
    "bomb-four-handed-second-pair",
    spot["bomb-four-handed-second-pair"],
    tags(2, "river", "in", "bomb", "normal", ["rec", "station"]),
    act(
      "flop",
      ["choose", ["thin-value", "bomb-pot"], flop(3)],
      "Four of you this time, $20. [Jc 8s] on [Qd 8h 3c], and three people check to you.",
      [
        check("fine", "Fine. Three free cards isn't as bad as five."),
        bet("best", "$10. With only three against you, an eight is often the best hand.", 0.5),
        bet("wrong", "$40 gets you a queen for company.", 2, "huge"),
      ],
      "Six-handed you'd check this. Every person who's gone home makes second pair a bit better.",
    ),
    act(
      "turn",
      ["choose", ["showdown-value"], turn(2)],
      "The rec and the station call. The [2h]. Checked to you, $50.",
      [
        check("best", "You've had the bet it was worth. See the river for nothing."),
        bet("fine", "$25 is all right against her and a bit much against him.", 0.5),
        bet("wrong", "$100, with an eight.", 2, "huge"),
      ],
      "Two people called. One of them can easily have a queen that didn't know what to do.",
    ),
    act(
      "river",
      ["choose", ["station", "scare-card"]],
      "The [Kh]: three hearts and a king. The rec checks and the station bets $25. $75.",
      [
        fold("best", "She's bet. You've got third pair now."),
        call("wrong", "25% needed. She doesn't put money in first with an ace-high."),
        raise("wrong", "She's never folding, and she's got it.", 0.8),
      ],
      "A small bet from a rec would be worth a look. From a station the size doesn't matter, only that she did it.",
    ),
  ),
  drill(
    "bomb-ten-dollar-set",
    spot["bomb-ten-dollar-set"],
    tags(2, "turn", "out", "bomb", "deep", ["whale", "rec"], false),
    act(
      "flop",
      ["choose", ["set", "bomb-pot"], flop(1)],
      "Ten each, five of you, $300 stacks. A set of sevens on [Kd 7s 5d]. $50, one check to you.",
      [
        check("wrong", "Diamonds, sixes, eights. All of them would like a free one."),
        bet(
          "best",
          "$40. Kings, fives and draws, from people who've already put ten in and feel involved.",
          0.8,
        ),
        bet("wrong", "$10 is what the ante was.", 0.2, "small"),
      ],
      "A real hand in a pot full of random ones. Bet it like you mean it, because they'll call as if you don't.",
    ),
    act(
      "raised",
      ["choose", ["pot-odds", "set"]],
      "The whale and a rec call. The [9d] brings a third diamond, you bet $90, and the whale shoves $250. The rec folds. $160 more to you, $510 in the middle. Your [7d] is a diamond, for what it's worth.",
      [
        fold("wrong", "You need 24%. Against a flush, with ten outs, you're nearly there."),
        call(
          "best",
          "He does this with two pair, a straight, or one big diamond. And when it is a flush you've still got outs.",
        ),
      ],
      "Sets don't fold to whales. If it were the nit from Thursday you'd at least think about it, and then you'd call.",
    ),
  ),
  drill(
    "bomb-jack-high-flush",
    spot["bomb-jack-high-flush"],
    tags(3, "turn", "in", "bomb", "normal", ["rec", "whale"]),
    act(
      "flop",
      ["choose", ["flush-draw", "reverse-implied-odds"], flop(5)],
      "[Jd 5d] on [Ad 9d 6s]. $20, two callers, $90. You're next, and only the blinds are behind.",
      [
        fold(
          "fine",
          "Somebody could have the [Kd] or the [Qd], and that's a poor way to lose $195.",
        ),
        call(
          "best",
          "18% needed, around 30% in hand. Only two diamonds in the deck beat your jack.",
        ),
        raise("wrong", "Three people like it. Get there first.", 0.9),
      ],
      "The ace is on the board, so yours is the third-best flush there can be. That's very different from drawing with a six.",
    ),
    act(
      "turn",
      ["choose", ["monotone", "commitment"]],
      "The [2d]. A check, a bet of $60, a call. $230, and you've got $175.",
      [
        fold("wrong", "You've made it, and it's a big one."),
        call(
          "fine",
          "It keeps the worse ones in. A fourth diamond on the river would freeze everything, though.",
        ),
        shove(
          "best",
          "Aces up, sets and smaller flushes call $175 in these. The king or queen of diamonds needs a friend to beat you.",
        ),
      ],
      "Someone has a bigger flush now and then, and you pay them. Much more often it's an ace with a diamond that isn't folding.",
    ),
  ),
  run(
    "bomb-turn-bet",
    tags(2, "turn", "in", "bomb", "normal", ["station"], false),
    "She's betting. He's betting",
    [
      changed["bomb-ace-ten-turn-shove"],
      act(
        "start",
        ["choose", ["station", "read"]],
        "Bomb pot. You bet [Ac Td] on [Th 6s 2d], and a station and a rec called. The turn's the [Js] and the *station* bets $90 into $105. The rec folds.",
        [
          fold("best", "She called a bet and then found one of her own. She's got you beaten."),
          call("wrong", "32% needed. You're under that before you've thought about the river."),
          shove("wrong", "She's got $80 left and no intention of folding it."),
        ],
        "She's got jack-ten, another two pair, or a set. A pair of tens is a call to her, not a bet.",
      ),
    ],
    [
      twist(
        "maniac",
        "player",
        "Same $90, but it's a maniac in that seat.",
        [
          changed["bomb-ace-ten-maniac"],
          act(
            "maniac-bet",
            ["choose", ["maniac", "bluff-catcher"]],
            "$90 to you, $195 in the middle.",
            [
              fold("wrong", "He's been doing this since the antes went in."),
              call("best", "Second pair with an ace beats most of the noise he makes."),
              shove("fine", "He's only got $80 more. He'll sometimes fold what he should."),
            ],
            "He bets sixes, spades, king-queen and the mood he's in.",
          ),
        ],
        "The money and the board are identical. All that changed is how often that person has nothing.",
      ),
      twist(
        "ten-six",
        "cards",
        "The station again, and you've got [Tc 6d].",
        [
          spot["bomb-ten-six-turn-shove"],
          act(
            "two-pair",
            ["choose", ["pot-odds", "station"]],
            "$90 to you, $195 in the middle.",
            [
              fold("fine", "Jack-ten, jack-six and the sets are real. You're not miles ahead."),
              call(
                "best",
                "Now you beat her jacks and her worse two pairs, and you've got four outs against the rest.",
              ),
              shove("wrong", "Let her worry about the last $80."),
            ],
            "Tens and sixes beats a good part of what she's proud of. One pair beat none of it.",
          ),
        ],
        "She's still got a hand. You've gone from beating nothing she bets to beating nearly half of it.",
      ),
    ],
    "When a caller bets, compare your hand with her *good* ones.",
  ),
  drill(
    "bomb-ace-king-missed",
    spot["bomb-ace-king-missed"],
    tags(1, "flop", "middle", "bomb", "normal", ["rec", "whale", "station"]),
    act(
      "move",
      ["choose", ["bomb-pot", "multiway"]],
      "The best hand you've been dealt all night, in a bomb pot: [Ad Kh]. It's [Ts 8s 5c] and four people check to you.",
      [
        check(
          "best",
          "Five opponents, any two cards each. Several of them have a pair and didn't mention it.",
        ),
        bet("wrong", "$15 needs five folds.", 0.5),
        bet("wrong", "$30 needs the same five folds.", 1, "pot"),
      ],
      "Ace-king's worth something because worse aces and kings pay to play against it. Everyone paid five dollars here, whatever they had.",
    ),
  ),
  drill(
    "bomb-set-four-hearts",
    spot["bomb-set-four-hearts"],
    tags(2, "river", "out", "bomb", "normal", ["rec", "whale"]),
    act(
      "turn",
      ["choose", ["set", "monotone"], turn(0)],
      "A set of fours on [Jh 9h 4d]. You bet $25 and two people called. The turn's the [2h]. $105.",
      [
        check("fine", "Three hearts, two callers. You could take a breath."),
        bet(
          "best",
          "$60. Jacks, nines and one big heart pay, and ten cards rescue you if you're wrong.",
          0.57,
        ),
        shove("wrong", "$170 into $105 gets called by the hearts."),
      ],
      "Sets are allowed to keep betting on bad turns. They've got a way back.",
    ),
    act(
      "river",
      ["choose", ["scare-card", "bluff-catcher"]],
      "Both call. The river's the [7h]: *four* hearts out there. You check, the hijack bets $50 and the whale raises all in. $445 in the middle, $110 to you.",
      [
        fold("best", "Any heart beats you. One of them bet and the other one raised him."),
        call(
          "wrong",
          "20% needed. A whale bets with anything, and raises a bet with a good deal less than anything.",
        ),
      ],
      "The way back was the board pairing. It didn't. Three of a kind is now a hand with no heart in it.",
    ),
  ),
  drill(
    "bomb-sixes",
    spot["bomb-sixes"],
    tags(1, "flop", "middle", "bomb", "deep", ["rec", "station", "whale"]),
    act(
      "move",
      ["choose", ["bomb-pot", "multiway"]],
      "Pocket sixes in a bomb pot. [Jd 9h 4c], and under the gun bets $20 into $30. The hijack folds. Three people are still to act.",
      [
        fold("best", "Four hands to beat and any jack or nine does it."),
        call("wrong", "29% needed. You've got about one in ten, and two outs."),
        raise("wrong", "You can't bluff four people who didn't choose their cards.", 0.8),
      ],
      "It cost five dollars. A pair in the pocket is only a head start.",
    ),
  ),
  drill(
    "bomb-low-end",
    spot["bomb-low-end"],
    tags(3, "turn", "in", "bomb", "normal", ["rec"]),
    act(
      "flop",
      ["choose", ["fast-play", "wet"], flop(5)],
      "[5h 3h] and it's [7d 6s 4c]: a straight. A bet of $25 and a call. $80.",
      [
        fold("wrong", "You've flopped a straight."),
        call("wrong", "Any five, eight, three or ten changes the picture. Don't wait for one."),
        raise(
          "best",
          "To $85. Two pair, a pair with a draw, nine-eight. They'll all pay today.",
          0.57,
        ),
      ],
      "Eight-five has a bigger one. That's one hand, and the raise is for the thirty others.",
    ),
    act(
      "turn",
      ["choose", ["nuts", "pot-odds"]],
      "Both call. The turn's the [8s]. The hijack shoves $110 and the cutoff calls all in. $505 in the middle, $110 to you.",
      [
        fold("wrong", "18% needed, and you've got a straight."),
        call(
          "best",
          "Everyone with a five now has the *same* straight. Only a nine-five or a ten-nine beats it.",
        ),
      ],
      "The eight looks awful and mostly ties. Two pair and sets are shoving here too, because they've waited long enough. If the price were half your stack in a $100 pot you'd think much harder.",
    ),
  ),
  drill(
    "bomb-ace-king-raised",
    spot["bomb-ace-king-raised"],
    tags(1, "flop", "in", "bomb", "normal", ["rec", "station"]),
    act(
      "move",
      ["choose", ["bomb-pot", "read"]],
      "You've been dealt [Ad Kc] in a bomb pot, and it's [Kh 8s 3d]. Under the gun bets $20 and the hijack, a rec, makes it $75. $125.",
      [
        fold(
          "best",
          "King-eight, king-three, eight-three, sets. Nobody folded any of them, and there's no draw to raise with.",
        ),
        call("wrong", "38% needed. You've got something like 15 against the two of them."),
        shove("wrong", "$195 with one pair, into a man who raised a bet and five other people."),
      ],
      "In a raised pot top pair, top kicker on king-eight-three is a hand you go to war with. Those people chose their cards. Here a rec's raise is two pair, and king-eight's as likely as anything.",
    ),
  ),
  drill(
    "bomb-gutshot",
    spot["bomb-gutshot"],
    tags(2, "flop", "in", "bomb", "normal", ["rec", "station", "whale"]),
    number(
      "chance",
      ["read", ["gutshot", "out"]],
      "[Jh 9d] on [Qc 8s 4h] in a bomb pot. You need a ten. Roughly how often does one come on the very next card?",
      [9, 2, "%"],
      "Four tens among 47 cards you can't see: 8.5%. About one time in twelve.",
    ),
    act(
      "move",
      ["choose", ["gutshot", "implied-odds"]],
      "Under the gun bets $30 and two people call. $120 in the middle, $165 behind each of them.",
      [
        fold(
          "best",
          "One in twelve, for $30. You'd have to win about $350, every single time it came.",
        ),
        call(
          "fine",
          "With three of them in and the nuts when it comes, it's a bad call and not a silly one.",
        ),
        raise("wrong", "Three people like this flop and you've got jack-high.", 0.8),
      ],
      "At $10 you'd take a card. A gutshot is a hand for small bets, and $30 into $30 isn't one, however many people have thrown chips in after it.",
    ),
  ),
  run(
    "bomb-ace-three",
    tags(2, "flop", "middle", "bomb", "normal", ["rec", "station", "maniac"]),
    "Any ace, six ways",
    [
      spot["bomb-ace-three"],
      act(
        "start",
        ["choose", ["bomb-pot", "kicker"]],
        "Bomb pot, [Ah 3s] on [As Jh 7c]. Three checks to you, two people behind. $30.",
        [
          check("fine", "It keeps it small. It's also a free card for five people."),
          bet(
            "best",
            "$15. Jacks, sevens and gutshots call. You'll know a lot if somebody raises.",
            0.5,
          ),
          bet("wrong", "$60 only gets better aces.", 2, "huge"),
        ],
        "Three people have passed on an ace-high flop. You've got the best hand about half the time, against five others.",
      ),
    ],
    [
      twist(
        "station-bets",
        "action",
        "Under the gun, the station, doesn't check. She bets $20.",
        [
          changed["bomb-ace-three-last"],
          act(
            "station-leads",
            ["choose", ["station", "kicker"]],
            "$20 to you, $50 in the middle, four people still to speak.",
            [
              fold("best", "She doesn't bet for fun. Any ace she likes has a better kicker."),
              call("wrong", "29% needed, with an ace and a three, and a maniac still behind you."),
              raise(
                "wrong",
                "She's never folding, and it isn't a bluff-catcher you're holding.",
                0.8,
              ),
            ],
            "An ace with a three was good for one small bet *you* made. It isn't good for one she made.",
          ),
        ],
        "The cards and the board are the same. A check from her says nothing. A bet from her says two pair or a proper ace.",
      ),
      twist(
        "ace-king",
        "cards",
        "Back to three checks, and you've got [Ah Ks].",
        [
          changed["bomb-ace-king"],
          act(
            "big-kicker",
            ["choose", ["value-bet", "domination"]],
            "$30 in there.",
            [
              check("wrong", "Every ace in the room has a worse kicker than you."),
              bet("best", "$25. Ace-four, ace-nine, ace-deuce. Nobody folded them.", 0.8),
              shove("wrong", "$195 to win $30."),
            ],
            "In a raised pot they'd have ace-queen or ace-jack. Here it's ace-*anything*.",
          ),
        ],
        "A bet both times. With the three you were hoping for jacks, and with the king you're hoping for aces.",
      ),
    ],
    "In a bomb pot nobody chose their kicker. If yours is good it's worth more than usual, and if it's bad it isn't worth anything.",
  ),
  run(
    "bomb-queen-deuce",
    tags(2, "flop", "middle", "bomb", "short", ["rec", "whale"]),
    "Top pair, terrible friend",
    [
      spot["bomb-queen-deuce"],
      act(
        "start",
        ["choose", ["kicker", "multiway"]],
        "[Qs 2s] in a six-way bomb pot, [Qd Jh 8c]. The small blind bets $20 into $30, and it's you with four people behind.",
        [
          fold(
            "best",
            "29% needed, about 21 in hand. A better queen, a jack-ten, or somebody behind you.",
          ),
          call(
            "wrong",
            "Tens and nines make straights, kings and aces make better pairs. Which turn do you want?",
          ),
          raise("wrong", "Better queens love it.", 0.8),
        ],
        "Top pair, and the deuce is the whole problem.",
      ),
    ],
    [
      twist(
        "three-of-you",
        "players",
        "It's late. There are only three of you, and the same $20 goes in.",
        [
          changed["bomb-queen-deuce-three-left"],
          act(
            "three-handed",
            ["choose", ["pot-odds", "bet-sizing-tell"]],
            "$20 into a $15 pot, and just the whale behind you. $35 in the middle.",
            [
              fold("best", "36% needed now. He's bet more than the pot to say he's got one."),
              call("fine", "He'll have a jack often enough for it to be close."),
              raise("wrong", "Only better hands and good draws keep going.", 0.8),
            ],
            "Fewer people makes a queen better. The smaller pot makes his $20 bigger. They about cancel out.",
          ),
        ],
        "You'd expect this one to flip, and it doesn't. $20 was two thirds of the pot, and now it's more than all of it.",
      ),
      twist(
        "queen-jack",
        "cards",
        "Six of you again, and you've got [Qs Jc].",
        [
          changed["bomb-queen-jack-flopped"],
          act(
            "top-two",
            ["choose", ["fast-play", "bomb-pot"]],
            "$20 to you, $50 in the middle.",
            [
              fold("wrong", "Top two."),
              call("wrong", "Ten-nine is already there, and half the deck makes another straight."),
              raise("best", "To $75. Every queen in the room pays, whatever's next to it.", 0.8),
            ],
            "Queen-deuce is exactly who you want to hear from.",
          ),
        ],
        "The bettor's hands stayed the same. You moved from the hand that pays to the hand that gets paid.",
      ),
    ],
    "Ask whether your hand would like to meet the others. A queen with a deuce wouldn't. A queen with a jack can't wait.",
  ),
  run(
    "bomb-kings-one-heart",
    tags(3, "flop", "middle", "bomb", "normal", ["whale", "rec", "station"]),
    "Kings, three hearts, six people",
    [
      spot["bomb-kings-one-heart"],
      act(
        "start",
        ["choose", ["monotone", "overpair"]],
        "You were dealt [Kc Kh] in a bomb pot and it's [Jh 8h 4h]. The whale bets $20 and a rec calls. $70, three people behind.",
        [
          fold("wrong", "You've got the biggest pair and the second-best heart."),
          call(
            "fine",
            "Cautious. Everybody gets a cheap look at another heart, and one of them may have the ace.",
          ),
          raise(
            "best",
            "To $100. Jacks and small hearts pay, and if a fourth heart comes only the ace beats you.",
            0.9,
          ),
        ],
        "They bet and call with a pair or one heart much more than with a made flush. You beat all of that, and you've got seven hearts to come when you don't.",
      ),
    ],
    [
      twist(
        "dry",
        "board",
        "No hearts: it's [Jc 8d 4s].",
        [
          changed["bomb-kings-dry"],
          act(
            "dry-board",
            ["choose", ["overpair", "value-bet"]],
            "$20 and a call. $70.",
            [
              fold("wrong", "Kings, against any two cards twice."),
              call("wrong", "It lets three more people in to look for two pair."),
              raise("best", "To $100. Any jack and any eight.", 0.9),
            ],
            "Nobody chose their cards, so nobody's got much. Kings against two bits of a random flop is a big favourite.",
          ),
        ],
        "Same raise. On hearts it was backed up by a draw, and here it's just the best hand.",
      ),
      twist(
        "raised",
        "action",
        "The hearts again. The whale bets $20 and the rec *shoves* for $195.",
        [
          changed["bomb-kings-raised"],
          act(
            "facing-raise",
            ["choose", ["monotone", "read"]],
            "$195 to you, $245 in the middle, the whale still to answer.",
            [
              fold(
                "best",
                "A rec who shoves into five people on three hearts has two of them, or a set.",
              ),
              call(
                "wrong",
                "44% needed. Against flushes, sets and two pair you've got about a third.",
              ),
            ],
            "You put in five dollars. The flop was generous and somebody got more of it.",
          ),
        ],
        "Your outs are the same. What you're drawing *against* went from a pair to a flush.",
      ),
    ],
    "In a bomb pot, bets are light and raises aren't. Kings beat the first kind.",
  ),
  run(
    "bomb-five-four",
    tags(2, "flop", "in", "bomb", "normal", ["rec"]),
    "Which end of the straight",
    [
      spot["bomb-five-four"],
      act(
        "start",
        ["choose", ["open-ender", "reverse-implied-odds"]],
        "[5h 4c] on [Ks 7d 6c] in a bomb pot. A bet of $20 and a call. $70, you're last bar the three who checked.",
        [
          fold("fine", "Half your outs make the small end of a straight."),
          call("best", "Eight outs, 22% needed, and it's right on the line. A three is a beauty."),
          raise("wrong", "Two people like it, and you've got five-high.", 0.8),
        ],
        "A three gives you the best hand. An eight gives you a straight too, and anyone with ten-nine a bigger one.",
      ),
    ],
    [
      twist(
        "nine-eight",
        "cards",
        "You've got [9d 8c].",
        [
          changed["bomb-nine-eight"],
          act(
            "top-end",
            ["choose", ["open-ender", "nut-draw"]],
            "$20 to you, $70 in the middle.",
            [
              fold("wrong", "Now both ends are the best straight."),
              call("best", "Tens and fives, and either one is the nuts."),
              raise(
                "fine",
                "Better with this than with the five-four. You don't mind being called.",
                0.8,
              ),
            ],
            "Same number of outs. All eight of them count.",
          ),
        ],
        "Eight outs before and eight outs now. The difference is what they win when they come.",
      ),
      twist(
        "bigger-bet",
        "size",
        "[5h 4c] again, and the bet's $50.",
        [
          changed["bomb-five-four-pot-bet"],
          act(
            "fifty",
            ["choose", ["pot-odds", "open-ender"]],
            "$50 to you, $130 in there.",
            [
              fold("best", "28% needed and you've got about 24, with some of those the wrong end."),
              call("wrong", "It was a close call at $20."),
              shove("wrong", "Five-high into a pot-sized bet and a call."),
            ],
            "A draw that was only just worth it stops being worth it the moment the price goes up.",
          ),
        ],
        "The cards and the outs didn't move. There wasn't any room in the price to begin with.",
      ),
    ],
    "Count the outs, then take off the ones that make somebody else's hand bigger.",
  ),
  drill(
    "bomb-what-is-in-there",
    undefined,
    tags(1, "flop", "out", "bomb", "normal", []),
    number(
      "antes",
      ["read", ["bomb-pot", "spr"]],
      "Six of you ante $10 in a bomb pot, with $200 each to start. How many pots are behind on the flop? Your stack, over the pot.",
      [3.2, 0.3, ":1"],
      "$60 in the middle and $190 left is just over three. Two pot-sized bets with a caller each time and you're all in. Decide on the flop whether that's what you've got.",
    ),
  ),
  drill(
    "bomb-who-raises-with-what",
    undefined,
    tags(2, "flop", "middle", "bomb", "normal", ["rec"]),
    sort(
      "hands",
      ["choose", ["bomb-pot", "multiway"]],
      "Six-way bomb pot, [Td 8d 3c]. Someone bets $20 into $30 and someone calls. What do you do with each of these?",
      { raise: "Raise", call: "Call", fold: "Fold" },
      [
        item("ten-three", "[Th 3h]", "raise", undefined, "Two pair, and it won't get better."),
        item("ace-ten", "[As Tc]", "raise", undefined, "Best kicker, in a pot full of bad ones."),
        item("nut-diamonds", "[Ad 5d]", "call", undefined, "The more the merrier."),
        item(
          "jack-nine",
          "[Jc 9s]",
          "call",
          undefined,
          "Queens and sevens, and both make the best straight.",
        ),
        item(
          "ten-deuce",
          "[Ts 2h]",
          "fold",
          undefined,
          "Two people already like it, and your kicker's a deuce.",
        ),
        item("eight-six", "[8s 6h]", "fold"),
        item(
          "king-queen",
          "[Kh Qc]",
          "fold",
          undefined,
          "Two overcards, two diamonds on the board, two people in.",
        ),
      ],
      "Good two pairs and top pair with a real kicker raise. Draws to the best hand come along. Everything second-best goes, and there's a lot of second-best about.",
    ),
  ),
  drill(
    "bomb-tempting-turns",
    undefined,
    tags(2, "turn", "in", "bomb", "normal", []),
    choice(
      "worst-win",
      ["predict", ["reverse-implied-odds", "nut-draw"]],
      "Five people are still in a bomb pot after the flop. Which of these *hitting* on the turn ought to worry you most?",
      [
        best(
          "low-flush",
          "Seven-high clubs, when a third club comes",
          "Any bigger club with a friend beats you, and five people were dealt any two.",
        ),
        wrong(
          "nut-flush",
          "Ace-high clubs, when a third club comes",
          "Nobody has a better flush. Bet.",
        ),
        wrong(
          "set",
          "Pocket fives, when a five comes",
          "Hidden and huge. Worry when the board pairs somebody else's boat.",
        ),
        wrong(
          "top-straight",
          "The top end of a straight",
          "Only the board pairing or a flush gets in the way.",
        ),
      ],
      "The hand that costs a stack is the one that's too good to fold and beaten by the people who are happy to call.",
    ),
  ),
  drill(
    "bomb-say-the-plan",
    spot["bomb-king-ten"],
    tags(3, "flop", "middle", "bomb", "normal", ["station", "rec", "whale"]),
    say(
      "plan",
      ["goal", ["bomb-pot", "line"], flop(4)],
      "King-ten on [Ks 9d 4h], six people, checked to you. Say how many bets you're planning, what a raise means, and what you'd fold to on the river.",
      [
        "Bet now, most of the pot, while it's the best hand",
        "Bet again on a quiet turn if one or two call",
        "A raise is two pair or better: any two cards could have made it",
        "On the river, a big bet from a quiet player beats one pair",
      ],
      "I bet $25 because a king's the best hand most of the time now and a lot less of the time in two cards. If the turn's small I bet again, $60 or so. If anybody raises, that's king-four or nine-four, and I let it go. It's a five-dollar hand that got lucky, and I'm not turning it into a two-hundred-dollar one.",
      "Bomb pots are about speed. Your good hand is best on the flop, so that's when the money goes in.",
    ),
  ),
  drill(
    "straddle-king-queen",
    spot["straddle-king-queen"],
    tags(1, "turn", "in", "single", "normal", ["rec"]),
    act(
      "turn",
      ["choose", ["commitment"]],
      "A $4 straddle and one limp, and you made it $22 with [Ks Qc]. Both of them call, and both call $40 again on [Kh 9d 5c]. The turn's the [Jd], two checks. $189 in the middle, $138 behind.",
      [
        check("wrong", "Ten-eight and king-jack would like to thank you for the card."),
        bet("fine", "$75 gets called too. Then there's $63 and you can't fold it.", 0.4),
        shove("best", "Less than the pot, and nines and worse kings still can't believe you."),
      ],
      "At fifty straddles deep, top pair with a good kicker plays for the lot. It'd be a different conversation with $600 in front of you.",
    ),
  ),
  drill(
    "straddle-free-look",
    spot["straddle-free-look"],
    tags(2, "river", "out", "limped", "normal", ["rec"], false),
    act(
      "flop",
      ["choose", ["straddle", "fast-play"], flop(1)],
      "You straddled, three people called, and you knocked the table with [Td 6d]. [Th 7d 6s]. $17, one check to you.",
      [
        check("wrong", "Eights, nines, fives. The deck's full of them."),
        bet("best", "$15. Tens, sevens and every straight draw.", 0.88),
        bet("wrong", "$60 into $17.", 3.5, "huge"),
      ],
      "This is the bit of a straddle you paid for: a flop for nothing with cards you'd never have called with.",
    ),
    act(
      "turn",
      ["choose", ["value-bet", "wet"], turn(0)],
      "Two calls. The [Qd] gives you a flush draw as well. $62.",
      [
        check("wrong", "Two pair, a flush draw, and people who are paying."),
        bet("best", "$50. Tens and draws stay, and you've got outs against the rest.", 0.8),
        shove("wrong", "$181 into $62."),
      ],
      "There are more bad rivers than good ones. Charge for them in advance.",
    ),
    act(
      "river",
      ["choose", ["scare-card", "showdown-value"]],
      "The button calls. The river's the [8c]: [Th 7d 6s Qd 8c]. $162, and you're first.",
      [
        check("best", "Any nine is a straight, and nines are what draws are made of."),
        bet("wrong", "$80. A ten might pay. Every nine does.", 0.5),
        shove("wrong", "$131 for a nine to call."),
      ],
      "You were charging him for this card. If he bets small you can look, and if he bets big you know what he had.",
    ),
  ),
  drill(
    "straddle-jack-five-option",
    spot["straddle-jack-five-option"],
    tags(2, "flop", "out", "limped", "normal", ["rec", "station"]),
    act(
      "option",
      ["choose", ["straddle", "out-of-position"], pre(6)],
      "You straddled, three people called, and you've got [Js 5d]. $17 in there and it's on you.",
      [
        check("best", "Knock the table. This is what the $4 bought."),
        raise("wrong", "$26 with jack-five, at three people who've said they're coming.", {
          to: 26,
        }),
      ],
      "The option's worth using with ace-queen. With this it's a free flop and nothing more.",
    ),
    act(
      "flop",
      ["choose", ["kicker", "multiway"]],
      "[Jd 8c 7c]. Top pair, somehow. You check, the hijack bets $15, the station calls. $47, $15 to you.",
      [
        fold(
          "best",
          "A five for a kicker, two people in, clubs and straights everywhere, and you're first from here on.",
        ),
        call(
          "fine",
          "24% needed and it's close to that. The turn's the trouble: half the deck's bad.",
        ),
        raise("wrong", "Better jacks call and the rest leave.", 0.9),
      ],
      "It was free, so there's nothing to defend. People lose more with free top pairs than with the hands they paid for.",
    ),
  ),
  drill(
    "straddle-ace-ten",
    spot["straddle-ace-ten-flop"],
    tags(3, "turn", "out", "single", "normal", ["rec"], false),
    act(
      "before",
      ["choose", ["straddle", "isolation"], pre(6)],
      "You put out the $4, three people called it, and you look down at [Ad Tc]. $18 in there and it's your option.",
      [
        check(
          "fine",
          "It's free. You'd be passing up money, with a hand that's ahead of what limps.",
        ),
        raise("wrong", "$10 is a tip jar.", { to: 10 }, "small"),
        raise("best", "$26. They've all said they've got a $4 hand.", { to: 26 }),
      ],
      "You've got the last word before the flop. With ace-ten against three limpers it's worth using. With ten-six you'd knock the table.",
    ),
    act(
      "flop",
      ["choose", ["value-bet", "wet"], flop(0)],
      "Two of them call. [Ah 9s 8s]. $84, $174 behind, and now you're first.",
      [
        check("wrong", "Spades, jacks, tens, sevens. They'd all like a free one."),
        bet("best", "$40. Worse aces, nines, and every draw.", 0.48),
        shove("wrong", "$174 into $84 leaves you with the aces that beat you."),
      ],
      "Two pots behind. Top pair's a big hand at this depth, and this is a board to charge on.",
    ),
    act(
      "turn",
      ["choose", ["pot-odds", "scare-card"]],
      "One caller. The [7s]: three spades, and any jack-ten or six-five is there. You check, he bets $60 into $164.",
      [
        fold("wrong", "You've got an ace, and any jack or six gives you a straight."),
        call(
          "best",
          "21% needed. He bets worse aces and pairs with a spade too, and you've got outs.",
        ),
        shove("wrong", "The flushes call and the bluffs don't."),
      ],
      "It's an ugly card with a pretty price. Your ten picked up a straight draw, and that's what makes it easy.",
    ),
  ),
  drill(
    "straddle-eights",
    spot["straddle-eights"],
    tags(1, "flop", "middle", "single", "normal", ["rec", "whale"]),
    act(
      "move",
      ["choose", ["straddle", "multiway"]],
      "Straddled pot, four of you. Eights on [Jc 7s 4d]. The man who raised bets $40 into $67, with one person behind you and the whale after that.",
      [
        fold("best", "He bet into three people. Eights beat hardly any of what does that."),
        call("wrong", "27% needed. You've got about one in ten against all of them."),
        raise("wrong", "$160 of your $184, with eights.", 0.8),
      ],
      "In an ordinary pot this would be a $15 bet and you'd be curious. The straddle made curiosity cost forty.",
    ),
  ),
  drill(
    "straddle-ace-king",
    spot["straddle-ace-king"],
    tags(2, "pre", "out", "single", "normal", ["rec", "station"]),
    act(
      "move",
      ["choose", ["squeeze", "straddle"]],
      "The straddle's on. The cutoff raises to $16, the button calls, and you've got [Ah Ks] in the small blind. $39 in the middle, $199 behind.",
      [
        fold("wrong", "You've got ace-king."),
        call("wrong", "First to act, four-way, with a hand that misses two flops in three."),
        raise("best", "$80. Four times his raise, plus a bit for the caller and the seat.", {
          to: 80,
        }),
        shove("fine", "$199 is a lot to win $39. At fifty straddles it isn't mad."),
      ],
      "If somebody shoves over your $80 you're calling, so be ready for that before you put it in. The straddle's made this a short-stack hand.",
    ),
  ),
  run(
    "straddle-in-the-small-blind",
    tags(2, "pre", "out", "single", "normal", ["rec"], false),
    "Two people behind and four dollars out",
    [
      spot["straddle-ace-nine-blind"],
      act(
        "start",
        ["choose", ["blinds", "straddle"]],
        "$4 straddle under the gun, two folds, and the button makes it $16. You're in the small blind with [Ad 9c]. $23 in the middle.",
        [
          fold(
            "best",
            "First to act on every street, with the big blind and the straddler still to come.",
          ),
          call("wrong", "$15 to play ace-nine from the worst chair, with two people behind you."),
          raise("wrong", "$55 is over a quarter of your stack, with an ace and a nine.", {
            to: 55,
          }),
        ],
        "A button raise is wide, and there are two more people between you and a flop. Your dollar's gone.",
      ),
    ],
    [
      twist(
        "folded",
        "action",
        "The button folds too. It's you, the big blind and the straddler.",
        [
          changed["straddle-ace-nine-folded"],
          act(
            "first-in",
            ["choose", ["open-raise", "straddle"]],
            "Folded round to you.",
            [
              fold("fine", "You'll be out of position to both. It's a bit timid."),
              call("wrong", "$3 to invite two people with position on you."),
              raise("best", "$14. Two random hands behind you, and an ace is ahead of both.", {
                to: 14,
              }),
            ],
            "Nobody's shown any strength, and the straddler looked at his cards after he paid.",
          ),
        ],
        "The seat's as bad as before. The raise is what made ace-nine small.",
      ),
      twist(
        "ace-queen",
        "cards",
        "The button makes it $16 again, and you've got [Ad Qc].",
        [
          changed["straddle-ace-queen-blind"],
          act(
            "ace-queen",
            ["choose", ["3-bet", "straddle-depth"]],
            "$15 to you.",
            [
              fold("wrong", "It's a good deal better than what he raises buttons with."),
              call("wrong", "And let two more in behind you?"),
              raise(
                "best",
                "$65. It's four times his raise, and you're ready to play for the rest.",
                { to: 65 },
              ),
              shove("fine", "Fifty straddles in with ace-queen. Loud, and not wrong."),
            ],
            "In the small blind it's this or a fold. Calling is how you end up four-way in the worst seat.",
          ),
        ],
        "Three pips on the kicker took it from the muck to the middle of the table.",
      ),
    ],
    "In the small blind, over a straddle, raise it or drop it.",
  ),
  drill(
    "straddle-jacks-two-overcards",
    spot["straddle-jacks-two-overcards"],
    tags(1, "turn", "in", "single", "normal", ["whale", "rec"]),
    act(
      "flop",
      ["choose", ["overcard", "multiway"], flop(3)],
      "A straddle and two limps, you made it $28 with jacks, and all three called. [Ad Qs 6c]. Three checks, $115.",
      [
        check(
          "best",
          "Three people, two overcards. Between them they've got an ace or a queen most of the time.",
        ),
        bet("wrong", "$40. The ace calls, the queen calls, and the sixes were yours.", 0.35),
        shove("wrong", "$172 into $115, to hear from an ace."),
      ],
      "You win about a quarter of these if it's checked down, and that's your share of a pot this size for nothing.",
    ),
    act(
      "turn",
      ["choose", ["pot-odds", "multiway"]],
      "You check. The turn's the [9d], the hijack bets $70 and the cutoff calls. $255.",
      [
        fold(
          "best",
          "Two people have found something on ace-queen-six-nine, and it isn't a pair of tens.",
        ),
        call("wrong", "22% needed and you've got about 7."),
      ],
      "Jacks were a good raise before the flop. The straddle just makes it cost $28 instead of $14 when an ace comes.",
    ),
  ),
  run(
    "straddle-aces-shoved-on",
    tags(2, "flop", "in", "single", "deep", ["station", "rec"]),
    "Aces, and she's all in",
    [
      spot["straddle-aces-station-shoves"],
      act(
        "start",
        ["choose", ["station", "overpair"]],
        "Straddled pot, $300 each. You raised aces, three called, and it's [Jd 8s 4c]. You bet $50, the straddler calls, and the station, who'd checked, shoves for $280. $230 more to you, $463 in the middle.",
        [
          fold(
            "best",
            "She doesn't raise. She's raised a bettor *and* a caller, on a board with nothing to draw to.",
          ),
          call("wrong", "33% needed. Sets, two pair and a caller behind you leave aces about 20."),
        ],
        "It costs you $70 altogether. A station's shove is jack-eight, eight-four or a set, and one pair doesn't beat any of those, even the best one.",
      ),
    ],
    [
      twist(
        "nobody-between",
        "action",
        "The straddler folds to your $50 this time. It's just you and her.",
        [
          changed["straddle-aces-no-caller"],
          act(
            "just-her",
            ["choose", ["station", "pot-odds"]],
            "Still $230 to you. $413 in the middle.",
            [
              fold("best", "36% needed. Against what she shoves you've got 25 or 30."),
              call("wrong", "One fewer person to beat. She was always the one with the hand."),
            ],
            "The straddler never mattered. Take him away and it's closer, and still short.",
          ),
        ],
        "The price got a bit worse and your chances got a bit better. Her range is what it was.",
      ),
      twist(
        "maniac",
        "player",
        "The straddler's called again, and it's a *maniac* shoving the $280.",
        [
          changed["straddle-aces-maniac-shoves"],
          act(
            "maniac-shoves",
            ["choose", ["maniac", "overpair"]],
            "$230 to you, $463 in the middle.",
            [
              fold("wrong", "He does this with ace-jack, ten-nine and whatever's annoying him."),
              call("best", "33% needed, about 60 in hand. This is what the aces were for."),
            ],
            "He raises jacks, eights, straight draws and air. Aces beat every one of those.",
          ),
        ],
        "The cards, the board and the money are identical. The same $280 went from two pair to anything at all.",
      ),
    ],
    "One pair calls a shove when the person shoving can have one pair, or less.",
  ),
  drill(
    "straddle-short-tens",
    spot["straddle-short-tens"],
    tags(2, "pre", "in", "single", "short", ["rec", "station", "whale"]),
    number(
      "depth",
      ["read", ["straddle-depth", "effective-stack"]],
      "You've got $120 and there's a $4 straddle out. How many big blinds deep are you really playing?",
      [30, 0, "bb"],
      "$120 over $4 is 30. The blinds still say $1/$2. The hand doesn't.",
    ),
    act(
      "move",
      ["choose", ["straddle-depth", "commitment"]],
      "The hijack makes it $16, the station calls, and you've got tens on the button. $39 in there.",
      [
        fold("wrong", "Tens, thirty deep, on the button."),
        call(
          "fine",
          "You'll flop an overcard more than half the time and have $104 left to be unsure with.",
        ),
        shove(
          "best",
          "$120. He folds a fair bit, she calls with worse, and there's $39 lying there.",
        ),
      ],
      "At $300 you'd make it $60 and think again. At thirty deep a re-raise to $60 is half your stack already, so skip the middle step.",
    ),
  ),
  drill(
    "straddler-shoves",
    spot["straddler-shoves"],
    tags(1, "pre", "in", "single", "short", ["whale", "rec"], false),
    act(
      "move",
      ["choose", ["straddle", "pot-odds"]],
      "A whale with $75 straddles, someone calls, and you make it $22 with [Ad Jc]. The whale looks at one card and shoves his $75. It's $53 more, with $104 in the middle.",
      [
        fold("wrong", "You need about one in three and you're ahead of what he does that with."),
        call("best", "He's defending a straddle with $75. Pairs, aces, king-anything."),
      ],
      "He's got random cards and a sense of ownership. Ace-jack does well against that. If a nit had straddled because everyone was chanting and then shoved, you'd let it go.",
    ),
  ),
  drill(
    "straddle-queens-ace-flop",
    spot["straddle-queens-button"],
    tags(2, "flop", "in", "3bet", "deep", ["rec", "station"]),
    act(
      "before",
      ["choose", ["squeeze", "straddle"], pre(3)],
      "$4 straddle, a raise to $16, a call. Queens on the button, $300 each.",
      [
        call("wrong", "Five people to a flop with the third-best hand there is."),
        raise("wrong", "$35 is a discount.", { to: 35 }, "small"),
        raise("best", "$75. Four times his raise and one more for the caller, near enough.", {
          to: 75,
        }),
        shove("wrong", "$300 folds everybody you'd like to hear from."),
      ],
      "The same sum as always, with bigger numbers in it.",
    ),
    act(
      "flop",
      ["choose", ["overcard", "showdown-value"]],
      "They both call $75. [Ac 8s 4d], two checks. $232, $225 behind.",
      [
        check("best", "Two people called $75, and aces are a good part of that."),
        bet("fine", "$75 can fold out small pairs. An ace isn't going anywhere.", 0.32),
        shove("wrong", "$225 so an ace can call you."),
      ],
      "You win this about four times in ten if nothing else goes in. Take the free card, and call one small bet if it looks like a small bet.",
    ),
  ),
  run(
    "queen-ten-cutoff",
    tags(2, "pre", "in", "single", "normal", ["rec"]),
    "One more person behind you",
    [
      spot["queen-ten-cutoff"],
      act(
        "start",
        ["choose", ["open-raise", "position"]],
        "Two folds to you in the cutoff with [Qh Td]. No straddle. Three people left.",
        [
          fold("fine", "It's near the bottom of what you'd raise."),
          call("wrong", "If it's good enough to play it's good enough to raise."),
          raise("best", "$8. You'll pick up the blinds or play in position a lot of the time.", {
            to: 8,
          }),
        ],
        "With three behind you, queen-ten makes the list. Only just.",
      ),
    ],
    [
      twist(
        "straddled",
        "action",
        "Same cards, same seat, but under the gun has straddled $4.",
        [
          changed["queen-ten-straddled"],
          act(
            "with-straddle",
            ["choose", ["straddle", "blinds"]],
            "One fold to you.",
            [
              fold(
                "best",
                "There are *four* people left, and one of them has $4 in and the last word.",
              ),
              call("wrong", "$4 to see a flop from the middle with queen-ten."),
              raise("fine", "$14, if the straddler's one of the few who lets it go.", { to: 14 }),
            ],
            "Count who's still to act. A straddle adds one, and most straddlers don't like folding.",
          ),
        ],
        "Your chair has the same name and it's one seat earlier. The bottom of the list is the first thing to go.",
      ),
      twist(
        "ace-jack",
        "cards",
        "The straddle's still out, and you've got [As Js].",
        [
          changed["ace-jack-straddled"],
          act(
            "good-hand",
            ["choose", ["straddle", "open-raise"]],
            "One fold to you.",
            [
              fold("wrong", "It's one of the best hands you'll get tonight."),
              call("wrong", "Three more people for a flop, please."),
              raise(
                "wrong",
                "$8 is twice the straddle. They'll all call that.",
                { to: 8 },
                "small",
              ),
              raise("best", "$14. Three and a half straddles.", { to: 14 }),
            ],
            "The straddler has random cards and calls. That's what you want with this one.",
          ),
        ],
        "The person who ruined queen-ten pays for ace-jack.",
        "last",
      ),
    ],
    "With a straddle out: fewer hands, bigger raises, better cards.",
  ),
  run(
    "straddle-seven-five",
    tags(2, "pre", "in", "limped", "deep", ["rec"]),
    "Seven-five and the $4",
    [
      spot["straddle-seven-five"],
      act(
        "start",
        ["choose", ["overlimp", "straddle-depth"]],
        "A straddle and two callers. [7s 5s] on the button, $300 each. $4 to see it.",
        [
          fold("fine", "You won't miss it. It's a decent spot, though."),
          call("best", "Last to act, a crowd, and $296 behind for when it comes in."),
          raise("wrong", "$30 with seven-high, and a straddler who doesn't fold.", { to: 30 }),
        ],
        "75 straddles deep is enough for a hand that wants to flop something odd. At $120 you'd throw it away.",
      ),
    ],
    [
      twist(
        "raised",
        "action",
        "The second one doesn't call. He makes it $25.",
        [
          changed["straddle-seven-five-raised"],
          act(
            "twenty-five",
            ["choose", ["implied-odds", "straddle-depth"]],
            "$25 to you.",
            [
              fold("best", "Six times the price, and eleven times that is all that's behind."),
              call(
                "wrong",
                "That's six straddles to see a flop with about seventy behind. It wants a lot more than that.",
              ),
              raise("wrong", "No.", { to: 80 }),
            ],
            "$25 sounds like an ordinary raise. In an ordinary game it's $12.",
          ),
        ],
        "The hand, seat and stacks are the same. You were buying a ticket, and the ticket went up.",
      ),
      twist(
        "ace-queen",
        "cards",
        "Two callers again. You've got [As Qs].",
        [
          changed["straddle-ace-queen-late"],
          act(
            "ace-queen",
            ["choose", ["isolation", "straddle"]],
            "$15 in the middle.",
            [
              call("wrong", "Five people, ace-queen, no idea."),
              raise("wrong", "$12 gets three calls.", { to: 12 }, "small"),
              raise("best", "$32. Six straddles and a couple more for the callers.", { to: 32 }),
            ],
            "The old rule in new money: six big blinds plus one for each limper, and tonight a big blind is $4.",
          ),
        ],
        "Seven-five wanted all of them in cheaply. Ace-queen wants one of them in for a lot.",
      ),
    ],
    "Turn every number into straddles before you decide. $25 and $4 stop looking like the same kind of small.",
  ),
  run(
    "double-straddle-jacks",
    tags(2, "pre", "in", "limped", "normal", ["whale", "rec"]),
    "Four, then eight",
    [
      spot["double-straddle-jacks"],
      act(
        "start",
        ["choose", ["straddle-depth", "isolation"]],
        "$4, then $8 on top, and the cutoff calls the $8. Jacks on the button with $200.",
        [
          call("wrong", "A pair of jacks and five opponents, for the price of a coffee."),
          raise("best", "$45. It's the $12 raise, in a game that's four times the size.", {
            to: 45,
          }),
          shove("fine", "25 big blinds with jacks. It wins $23 a lot and it's never awful."),
        ],
        "$200 is only 25 of the $8. If someone moves in over your $45 you're not going anywhere, and jacks are happy with that.",
      ),
    ],
    [
      twist(
        "four-hundred",
        "depth",
        "You've both got $400.",
        [
          changed["jacks-four-hundred"],
          act(
            "deeper",
            ["choose", ["straddle-depth", "3-bet"]],
            "Same two straddles, same call.",
            [
              call("wrong", "Still jacks. Still five people."),
              raise("best", "$45. Now there's room to call a re-raise or fold to one.", { to: 45 }),
              shove("wrong", "$400 to win $23. Now it *is* awful."),
            ],
            "The raise is the same because the straddle is. It's what comes after that's different.",
          ),
        ],
        "The size didn't move. The shove went from fine to silly, and jacks went from a hand you play for everything to one you can put down.",
      ),
      twist(
        "five-four",
        "cards",
        "$200 again. You've got [5s 4s].",
        [
          changed["five-four-double-straddle"],
          act(
            "little-cards",
            ["choose", ["straddle-depth", "implied-odds"]],
            "$8 to call.",
            [
              fold(
                "best",
                "24 bets behind and four people who can still raise. It hasn't got room to be brilliant.",
              ),
              call("fine", "If nobody ever raises after you, $8 on the button isn't a crime."),
              raise("wrong", "$45 with five-high into a whale.", { to: 45 }),
            ],
            "In a $1/$2 pot you'd limp this for $2 with a hundred of them behind. Here it's $8 with twenty-four.",
          ),
        ],
        "Jacks don't need depth and five-four needs nothing else.",
      ),
    ],
    "Every straddle halves the game's depth. Big pairs go up in value and pretty little cards go down.",
  ),
  drill(
    "straddle-up-or-down",
    undefined,
    tags(1, "pre", "in", "single", "normal", []),
    pick(
      "changes",
      ["goal", ["straddle", "straddle-depth"]],
      "The straddle's on and everyone sat down with $200. Which of these are worth *more* than they were in the last hand?",
      [
        yes("ace-queen", "Ace-queen offsuit", "At fifty deep, one good pair is often enough."),
        yes("tens", "Pocket tens", "Same reason, and people call raises lighter with $4 out."),
        no("threes", "Pocket threes", "Half the money to win when the three comes."),
        no(
          "nine-eight",
          "Nine-eight suited",
          "It wants deep stacks and it's just lost half of them.",
        ),
        no(
          "steal",
          "King-six on the button as a steal",
          "There's a third person to get through and they've got $4 in.",
        ),
      ],
      "Shallower and looser. Hands that make a good pair gain, and hands that need a big payday lose.",
    ),
  ),
  drill(
    "four-handed-king-ten",
    spot["four-handed-king-ten"],
    tags(2, "turn", "out", "single", "normal", ["rec"], false),
    act(
      "flop",
      ["choose", ["showdown-value", "closing-the-action"], flop(3)],
      "Four of you left. The first player, a rec, raised, the button called, and you came along with [Kc Td]. [Ks 8h 5h]. He bets $12, the button calls. $49.",
      [
        fold("wrong", "Top pair, and raises come wide with four players."),
        call("best", "20% needed, nobody left to act, and you're ahead of plenty."),
        raise("fine", "It charges hearts. It also puts you in a big pot with king-ten.", 0.8),
      ],
      "Short-handed everybody raises more hands, so there are more eights in his bet, and more nothing.",
    ),
    act(
      "turn",
      ["choose", ["barrel", "kicker"]],
      "The [2c]. You check, he bets $45 into $61, and the button folds.",
      [
        fold(
          "best",
          "He's bet twice into two people. The second one is ace-king, king-queen, or better.",
        ),
        call("wrong", "He does it with hearts now and then. You need 30% and you've got about 20."),
        shove("wrong", "Ace-king isn't folding."),
      ],
      "The hands he plays got wider with four of you. What he bets a second time into two callers didn't.",
    ),
  ),
  run(
    "jack-nine-four-handed",
    tags(1, "pre", "out", "single", "deep", ["rec"], false),
    "Jack-nine, one chair at a time",
    [
      spot["jack-nine-first-of-four"],
      act(
        "start",
        ["choose", ["open-raise", "position"]],
        "Four-handed. You're first to act with [Jd 9c].",
        [
          fold("best", "Three people behind you. The bottom of that list is jack-ten."),
          call("wrong", "If you're in, raise."),
          raise("fine", "$8 isn't a crime at a quiet table.", { to: 8 }),
        ],
        "The first of four is a cutoff. Jack-nine offsuit just misses.",
      ),
    ],
    [
      twist(
        "button",
        "position",
        "Next hand, same cards. The first player folds and you've got the button.",
        [
          changed["jack-nine-on-the-button"],
          act(
            "on-the-button",
            ["choose", ["position", "open-raise"]],
            "Just the blinds behind you.",
            [
              fold("wrong", "You've got position on both of them for the rest of the hand."),
              call("wrong", "Give them a chance to fold."),
              raise("best", "$8.", { to: 8 }),
            ],
            "Two people instead of three, and you're last after the flop. That's enough.",
          ),
        ],
        "One seat along. Same cards.",
      ),
      twist(
        "straddled",
        "action",
        "The button again, but the first player's put out a $4 straddle.",
        [
          changed["jack-nine-straddled-button"],
          act(
            "straddled-button",
            ["choose", ["straddle", "position"]],
            "You're on the button and there are three people to get past.",
            [
              fold(
                "best",
                "Three behind is the cutoff list again, and you've already seen that it isn't on it.",
              ),
              call("wrong", "$4 for jack-nine, with a man behind you who can raise."),
              raise("fine", "$14, if the straddler folds more than most.", { to: 14 }),
            ],
            "With a straddle out the button isn't the button. The last person to act before the flop is the one with $4 in.",
          ),
        ],
        "You didn't move this time. He put four dollars down and stood behind you.",
        "last",
      ),
    ],
    "Forget the seat's name. How many people haven't acted?",
  ),
  drill(
    "four-handed-ace-five",
    spot["four-handed-ace-five"],
    tags(2, "turn", "middle", "single", "normal", ["rec"]),
    act(
      "flop",
      ["choose", ["kicker", "value-bet"], flop(1)],
      "Four-handed. You raised [As 5s] from the first seat and got two callers. [Ac Qd 6h], the big blind checks, the button's behind you. $25.",
      [
        check("fine", "A quiet life with a bad kicker. Queens would've paid you, though."),
        bet("best", "$12. Queens, sixes, gutshots, and aces that are nervous too.", 0.48),
        bet("wrong", "$50 makes sure you're up against a better ace.", 2, "huge"),
      ],
      "With four players a pair of aces is a good hand. With *this* kicker it's a good hand for one bet.",
    ),
    act(
      "turn",
      ["choose", ["pot-control"]],
      "Both of them call. The [9c], and the big blind checks. $61.",
      [
        check("best", "Two people called. Your ace beats queens and loses to most aces."),
        bet("fine", "$30 again isn't a disaster. You won't enjoy the river.", 0.5),
        shove("wrong", "$180 with ace-five."),
      ],
      "One street of value and then a cheap showdown. Short-handed doesn't turn a five into a king.",
    ),
  ),
  drill(
    "four-handed-ace-queen-raised",
    spot["four-handed-ace-queen-raised"],
    tags(1, "turn", "in", "single", "normal", ["station", "rec"], false),
    act(
      "bet",
      ["choose", ["value-bet", "station"], turn(2)],
      "Four-handed. You raised a limper with [As Qd], two called, and both called $25 on [Qh 8s 3d]. The [5h], two checks, $113.",
      [
        check("wrong", "Best queen there is, and two people who keep paying."),
        bet("best", "$60. Eights, worse queens, hearts that just turned up.", 0.52),
        shove("wrong", "$163 and the eights finally let go."),
      ],
      "Four-handed, top pair with the best kicker is good for three bets if they let you. Carry on until somebody objects.",
    ),
    act(
      "raised",
      ["choose", ["station", "check-raise"]],
      "The station objects. She makes it $150, and the rec folds. $90 more to you, $323 in the middle.",
      [
        fold("best", "She's called every bet tonight. This is the first one she's raised."),
        call("wrong", "22% needed and you've got about 15. Then she bets the river as well."),
        shove("wrong", "She's got $13 left. You can't frighten anybody with that."),
      ],
      "Four-handed makes people *play* more hands. It doesn't change what a station raises with: two pair, a set, a straight. Your bet was right and so is this.",
    ),
  ),
  drill(
    "three-handed-queen-ten",
    spot["three-handed-queen-ten"],
    tags(2, "turn", "in", "single", "normal", ["station"], false),
    act(
      "flop",
      ["choose", ["value-bet"], flop(2)],
      "Three of you. You raised the button with [Qd Ts] and both blinds called. [Th 6c 3d], two checks, $24.",
      [
        check("wrong", "Top pair three-handed is a big hand."),
        bet("best", "$15. Sixes, threes, ace-high with a dream.", 0.62),
        bet("wrong", "$50 into $24.", 2, "huge"),
      ],
      "The blinds are defending with nearly anything. Get your bets in while a ten's on top.",
    ),
    act(
      "turn",
      ["choose", ["station", "overcard"]],
      "The rec goes, the station stays. The turn's the [Ac] and she checks. $54.",
      [
        check("fine", "The ace could be hers. It costs you a bet from every six and three."),
        bet(
          "best",
          "$25. She calls with any pair, and she's got a lot more of those than aces.",
          0.46,
        ),
        shove("wrong", "$177. Even she'd want an ace."),
      ],
      "Scary cards are only scary if they hit what *called*. She calls flops with any pair and any hope. Against a rec, check this one back.",
    ),
  ),
  drill(
    "three-handed-ace-four",
    spot["three-handed-bottom-pair"],
    tags(1, "turn", "out", "single", "normal", ["reg", "rec"], false),
    act(
      "flop",
      ["choose", ["pot-odds", "c-bet"], flop(4)],
      "Three-handed, in the big blind with [Ad 4d]. The reg on the button raised and bets $7 into $18 on [Kh 9c 4s]. The small blind folds.",
      [
        fold("fine", "Bottom pair, out of position. It's allowed."),
        call(
          "best",
          "22% needed. He raises half his buttons and bets this flop with a lot of them.",
        ),
        raise(
          "fine",
          "He bets this flop with so much that he folds a lot of it. You'll need a plan for when he doesn't.",
          1,
        ),
      ],
      "One small bet, from someone who had to raise and then had to bet. A pair and an ace is enough to see another card.",
    ),
    act(
      "turn",
      ["choose", ["barrel", "read"]],
      "The [9d]. You check and he bets $25 into $32.",
      [
        fold("best", "The first bet was cheap. This one isn't, and you've got bottom pair."),
        call("wrong", "30% needed and he's got a king or a nine far too often."),
        raise("wrong", "Check-raising to $90 with a pair of fours, at a man who's bet twice.", 0.8),
      ],
      "You called a small bet to see if there'd be a second one. There was.",
    ),
  ),
  drill(
    "three-handed-nit-raises",
    spot["three-handed-nit-raises"],
    tags(1, "pre", "out", "single", "deep", ["nit", "rec"]),
    act(
      "move",
      ["choose", ["nit", "blinds"]],
      "Three of you left. The nit has the button and makes it $14. The small blind calls. You've got [Qc 8c] in the big blind, $12 to call.",
      [
        fold("best", "Three-handed or nine-handed, it's still his raise, and he's got a hand."),
        call(
          "fine",
          "Suited, nobody behind you, and only a point or two short. You'll fold most flops to him, though.",
        ),
        raise("wrong", "$55, at the one person who won't fold.", { to: 55 }),
      ],
      "Short-handed, most people raise more. Watch for the ones who don't.",
    ),
  ),
  drill(
    "four-handed-nines",
    spot["four-handed-reraise"],
    tags(2, "pre", "out", "single", "normal", ["maniac", "rec"]),
    act(
      "move",
      ["choose", ["squeeze", "maniac"]],
      "Four-handed. The maniac makes it $10 first in, the rec on the button calls, and you've got nines in the big blind. $23 in the middle, $198 behind.",
      [
        fold("wrong", "Nines are ahead of nearly everything he opens."),
        call("fine", "It's cheap, and then three overcards come and you're first."),
        raise("best", "$50. He calls or raises with much worse and the rec gets out of the way.", {
          to: 50,
        }),
      ],
      "Against a nit's raise this is a call. Against somebody who raises half his hands, nines are a big pair.",
    ),
  ),
  drill(
    "four-handed-jack-eight",
    spot["four-handed-jack-eight"],
    tags(1, "pre", "out", "limped", "normal", ["rec", "station", "reg"]),
    act(
      "move",
      ["choose", ["blinds", "limp"]],
      "Four-handed. Two limps, and you've got [Jc 8c] in the small blind. $1 more, $7 in the middle, the reg still to act.",
      [
        fold("wrong", "One in eight is all it needs."),
        call("best", "A dollar for a suited hand that connects."),
        raise("wrong", "$16 from the first seat, with jack-high, into a station.", { to: 16 }),
      ],
      "Short-handed isn't a reason to raise everything. It's a dollar, you're out of position, and two people have already said they're staying.",
    ),
  ),
  run(
    "three-handed-ace-seven",
    tags(1, "pre", "in", "single", "deep", ["rec"]),
    "Ace-seven as people go home",
    [
      spot["three-handed-ace-seven"],
      act(
        "start",
        ["choose", ["open-raise", "blinds"]],
        "Three of you. You're on the button, first to act, with [Ah 7c].",
        [
          fold("wrong", "Three-handed that's a very good hand."),
          call("wrong", "Then you're in a three-way pot with no idea what anyone has."),
          raise(
            "best",
            "$7, or whatever's usual. Two people behind, and an ace beats most of what they've got.",
            {
              to: 7,
            },
          ),
        ],
        "Two people still to act is a button, whether it's three-handed or nine.",
      ),
    ],
    [
      twist(
        "nit",
        "player",
        "The small blind's a nit.",
        [
          changed["three-handed-ace-seven-nit"],
          act(
            "nit-small-blind",
            ["choose", ["nit", "open-raise"]],
            "[Ah 7c], you first.",
            [
              fold("wrong", "Now you've only really got one person to get past."),
              call("wrong", "Don't let the nit in cheaply. He's hardly ever coming."),
              raise("best", "$7. If the nit re-raises, throw it away and wish him well.", {
                to: 7,
              }),
            ],
            "Same raise, and it works more often.",
          ),
        ],
        "The play didn't move. Your answer to a re-raise did: from the rec you might look twice, and from the nit you won't.",
      ),
      twist(
        "six-handed",
        "players",
        "It's nine o'clock again and there are six of you. Everybody folds to your button.",
        [
          changed["six-handed-ace-seven"],
          act(
            "folded-round",
            ["choose", ["position", "open-raise"]],
            "[Ah 7c], two people behind.",
            [
              fold("wrong", "It's the same two blinds."),
              call("wrong", "Same trouble as before."),
              raise("best", "$7.", { to: 7 }),
            ],
            "The people who folded have nothing to do with it.",
          ),
        ],
        "It looks like a different table and it's the same decision. Count who's left, not who's sitting down.",
      ),
    ],
    "How many are still to act, and who are they? That's most of short-handed poker before the flop.",
  ),
];

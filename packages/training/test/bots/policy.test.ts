import { describe, expect, test } from "bun:test";
import {
  type Action,
  act,
  type Card,
  type HandEvent,
  type HandState,
  handView,
  NLHE,
  randomBelow,
  seededRandom,
  startHand,
} from "@home-game/dealer";
import {
  decide,
  decisionsOf,
  makeProfile,
  type Profile,
  policy,
  rangeAfter,
  rangesByStreet,
  type Situation,
  situationOf,
  thinkTime,
  whyLine,
} from "../../src/bots";
import { runLab } from "../../src/bots/lab";
import { PREFLOP } from "../../src/bots/preflop-ranges";
import { PLAYER_TYPES, TENDENCIES } from "../../src/players";
import { parseRange, rangeCells, rangePercent } from "../../src/poker";
import type { PlayerType, Tendency } from "../../src/spot/types";

const BB = 200;

interface Options {
  stacks: number[];
  big?: number;
  ante?: number;
  straddles?: number;
}

function start({ stacks, big = BB, ante = 0, straddles = 0 }: Options, seed: number) {
  const players = stacks.map((stack, i) => ({ id: `p${i}`, stack }));
  const plan = {
    gameTypeId: "nlhe",
    steps: NLHE.steps,
    boards: 1,
    blinds: { small: big / 2, big },
    ante,
    minBet: big,
    modifiers: [],
  };
  const deck = seededRandom(seed);
  const { state, events } = startHand(
    { number: 1, plan, players, button: "p0", straddles },
    NLHE,
    deck,
  );
  return { state, log: events, deck };
}

/** Plays a hand out, calling `each` before every move with the state and what it chose. */
function playOut(
  options: Options,
  seed: number,
  profiles: Profile[],
  each: (state: HandState, log: HandEvent[], action: Action) => void = () => {},
) {
  let { state, log, deck } = start(options, seed);
  const dice = seededRandom(seed + 1);
  for (let guard = 0; state.phase !== "done"; guard++) {
    if (guard > 400 || !state.toAct) throw new Error("stuck");
    const id = state.toAct;
    const profile = profiles[Number(id.slice(1))] as Profile;
    const action = decide({ view: handView(state, id, NLHE), log, profile, random: dice });
    if (!action) throw new Error("no decision");
    each(state, log, action);
    // Throws if the dealer doesn't allow it.
    const next = act(state, id, action, NLHE, deck);
    state = next.state;
    log = [...log, ...next.events];
  }
  return { state, log };
}

const TYPES = PLAYER_TYPES;

describe("decide", () => {
  test("only ever does what the dealer allows, at any size of table and stack", () => {
    const random = seededRandom(11);
    let hands = 0;
    let shoves = 0;
    for (let seed = 1; seed <= 3_000; seed++) {
      const n = 2 + randomBelow(random, 8);
      const deep = [3, 12, 30, 100, 250][randomBelow(random, 5)] as number;
      const stacks = Array.from(
        { length: n },
        () =>
          Math.max(1, Math.round(deep * BB * (0.3 + randomBelow(random, 140) / 100))) +
          randomBelow(random, 3),
      );
      const profiles = stacks.map((_, i) =>
        makeProfile({
          type: TYPES[randomBelow(random, TYPES.length)] as PlayerType,
          seed: seed * 10 + i,
        }),
      );
      playOut(
        { stacks, straddles: seed % 3 === 0 ? 1 : 0, ante: seed % 7 === 0 ? 50 : 0 },
        seed,
        profiles,
        (state, _log, action) => {
          if (action.type !== "raise" || state.boards[0]?.length !== 0) return;
          const p = state.players[state.toAct as string];
          if (state.bets === 1 && p && action.to > 60 * BB) shoves++;
        },
      );
      hands++;
    }
    expect(hands).toBe(3_000);
    // Nobody opens for sixty big blinds or more.
    expect(shoves).toBe(0);
  });

  test("the same seed plays the same hand", () => {
    const profiles = TYPES.map((type, i) => makeProfile({ type, seed: i + 1 }));
    const options = { stacks: TYPES.map(() => 100 * BB) };
    for (let seed = 1; seed < 40; seed++) {
      expect(playOut(options, seed, profiles).log).toEqual(playOut(options, seed, profiles).log);
    }
  });

  test("changing everyone else's cards, the deck and the discards changes nothing", () => {
    const profiles = TYPES.map((type, i) => makeProfile({ type, seed: i + 1 }));
    let checked = 0;
    for (let seed = 1; seed < 250; seed++) {
      playOut({ stacks: TYPES.map(() => 120 * BB) }, seed, profiles, (state, log) => {
        const id = state.toAct as string;
        const swapped = structuredClone(state);
        // Every card this player can't see goes back in one pile and out again in another order.
        const hidden = [
          ...swapped.deck,
          ...swapped.order.filter((o) => o !== id).flatMap((o) => swapped.players[o]?.hole ?? []),
        ];
        const shuffle = seededRandom(seed * 31 + checked);
        for (let i = hidden.length - 1; i > 0; i--) {
          const j = randomBelow(shuffle, i + 1);
          [hidden[i], hidden[j]] = [hidden[j] as Card, hidden[i] as Card];
        }
        for (const o of swapped.order) {
          const p = swapped.players[o];
          if (o !== id && p) p.hole = p.hole.map(() => hidden.pop() as Card);
        }
        swapped.deck = hidden;
        const profile = profiles[Number(id.slice(1))] as Profile;
        const ask = (s: HandState) => {
          const view = handView(s, id, NLHE);
          return [
            decide({ view, log, profile, random: seededRandom(checked) }),
            thinkTime(view, seededRandom(checked)),
          ];
        };
        expect(ask(swapped)).toEqual(ask(state));
        checked++;
      });
    }
    expect(checked).toBeGreaterThan(2_000);
  });

  test("leaves other games to somebody else", () => {
    const { state, log } = start({ stacks: [20_000, 20_000, 20_000] }, 1);
    const view = handView(state, state.toAct as string, NLHE);
    const input = { log, profile: makeProfile({ type: "reg" }), random: seededRandom(1) };
    expect(decide({ ...input, view: { ...view, game: "plo" } })).toBeNull();
    expect(decide({ ...input, view: { ...view, boards: [[], []] } })).toBeNull();
    expect(decide({ ...input, view })).not.toBeNull();
  });

  test("the story worked out from the log agrees with the dealer", () => {
    const profiles = TYPES.map((type, i) => makeProfile({ type, seed: i + 5 }));
    for (let seed = 1; seed < 400; seed++) {
      const stacks = TYPES.map((_, i) => (20 + ((seed * (i + 3)) % 180)) * BB);
      playOut({ stacks, straddles: seed % 2 }, seed, profiles, (state, log) => {
        const id = state.toAct as string;
        const view = handView(state, id, NLHE);
        if (view.options?.kind !== "bet") return;
        const told = situationOf(view, log);
        const p = state.players[id];
        expect(told.stack).toBe(p?.stack as number);
        expect(told.committed).toBe(p?.committed as number);
        expect(told.board).toEqual(state.boards[0] as Card[]);
        expect(told.opponents).toBe(
          state.order.filter((o) => o !== id && !state.players[o]?.folded).length,
        );
        expect(told.currentBet).toBe(state.currentBet);
        // The dealer doesn't count an all-in for less than a full raise; the story does.
        expect(told.raises).toBeGreaterThanOrEqual(state.bets - (told.street === 0 ? 1 : 0));
      });
    }
  });
});

describe("policy", () => {
  test("chances add up, and the nuts never fold", () => {
    for (let seed = 1; seed < 250; seed++) {
      const profiles = TYPES.map((type, i) => makeProfile({ type, seed: seed + i }));
      const { state, log } = playOut({ stacks: TYPES.map(() => 100 * BB) }, seed, profiles);
      for (const id of state.order) {
        for (const { situation } of decisionsOf(log, id)) {
          for (const type of TYPES) {
            const choices = policy(
              situation,
              state.players[id]?.hole as Card[],
              makeProfile({ type }),
            );
            const total = choices.reduce((sum, c) => sum + c.p, 0);
            expect(total).toBeCloseTo(1, 5);
            for (const c of choices) expect(c.p).toBeGreaterThanOrEqual(0);
          }
          if (situation.street === 0) {
            const aces = policy(situation, "AhAs", makeProfile({ type: "nit" }));
            expect(aces.filter((c) => c.act === "fold")).toEqual([]);
          }
        }
      }
    }
  });

  /** A hand of six at $1/$2, up to the last action given. */
  function spot(
    acts: [string, HandEvent["type"], number?][],
    board: Card[],
    who: string,
  ): Situation {
    const ids = ["btn", "sb", "bb", "utg", "hj", "co"];
    const log: HandEvent[] = [
      {
        type: "hand-start",
        hand: 1,
        game: "nlhe",
        button: "btn",
        players: ids.map((player) => ({ player, stack: 40_000 })),
        boards: 1,
        modifiers: [],
      },
      { type: "post", player: "sb", blind: "small", amount: 100, allIn: false },
      { type: "post", player: "bb", blind: "big", amount: 200, allIn: false },
    ];
    let cards = 0;
    for (const [player, type, n] of acts) {
      if (type === "board") {
        const next = cards === 0 ? 3 : cards + 1;
        log.push({ type: "board", board: 0, street: "", cards: board.slice(cards, next) });
        cards = next;
      } else if (type === "call") log.push({ type, player, amount: n as number, allIn: false });
      else if (type === "bet" || type === "raise")
        log.push({ type, player, to: n as number, allIn: false });
      else log.push({ type, player } as HandEvent);
    }
    log.push({ type: "fold", player: who });
    return (decisionsOf(log, who).at(-1) as { situation: Situation }).situation;
  }
  const chance = (
    s: Situation,
    hand: string,
    type: PlayerType,
    did: string,
    tendencies: Tendency[] = [],
  ) =>
    policy(s, hand, makeProfile({ type, tendencies }))
      .filter((c) => c.act === did)
      .reduce((sum, c) => sum + c.p, 0);

  const BOARD = ["Kh", "7d", "2s", "9c", "4h"];
  const HEADS_UP: [string, HandEvent["type"], number?][] = [
    ["utg", "fold"],
    ["hj", "fold"],
    ["co", "fold"],
    ["btn", "raise", 1_000],
    ["sb", "fold"],
    ["bb", "call", 800],
    ["", "board"],
    ["bb", "check"],
  ];
  const river = (bet: number): Situation =>
    spot(
      [
        ...HEADS_UP,
        ["btn", "bet", 1_500],
        ["bb", "call", 1_500],
        ["", "board"],
        ["bb", "check"],
        ["btn", "bet", 3_500],
        ["bb", "call", 3_500],
        ["", "board"],
        ["bb", "check"],
        ["btn", "bet", bet],
      ],
      BOARD,
      "bb",
    );

  test("sticky people call more, and care less about the size", () => {
    const small = river(4_000);
    const big = river(14_000);
    const call = (s: Situation, type: PlayerType, tendencies?: Tendency[]) =>
      chance(s, "9d8d", type, "call", tendencies);
    expect(call(small, "station")).toBeGreaterThan(call(small, "reg"));
    expect(call(small, "reg")).toBeGreaterThan(call(small, "nit"));
    expect(call(big, "station")).toBeGreaterThan(0.8 * call(small, "station"));
    expect(call(big, "reg")).toBeLessThan(0.6 * call(small, "reg"));
    expect(call(big, "rec", ["overfolds-to-big-bets"])).toBeLessThan(call(big, "rec"));
    expect(call(big, "rec", ["calls-any-size"])).toBeGreaterThan(call(big, "rec"));
  });

  test("nobody calls a big river bet with nothing, and everybody calls with the nuts", () => {
    const s = river(8_000);
    for (const type of TYPES) {
      expect(chance(s, "6c5c", type, "call")).toBeLessThan(0.02);
      expect(chance(s, "KsKd", type, "fold")).toBe(0);
      expect(chance(s, "KsKd", type, "raise")).toBeGreaterThan(0.8);
    }
  });

  test("a maniac keeps firing with nothing; a nit and a station have stopped", () => {
    const s = spot(
      [
        ...HEADS_UP,
        ["btn", "bet", 1_500],
        ["bb", "call", 1_500],
        ["", "board"],
        ["bb", "check"],
        ["btn", "bet", 3_500],
        ["bb", "call", 3_500],
        ["", "board"],
        ["bb", "check"],
      ],
      BOARD,
      "btn",
    );
    const bluff = (type: PlayerType, t?: Tendency[]) => chance(s, "JcTc", type, "bet", t);
    expect(bluff("maniac")).toBeGreaterThan(0.45);
    expect(bluff("reg")).toBeGreaterThan(bluff("rec"));
    expect(bluff("nit")).toBeLessThan(0.06);
    expect(bluff("station")).toBeLessThan(0.03);
    expect(bluff("reg", ["underbluffs-rivers"])).toBeLessThan(0.12);
    expect(bluff("rec", ["barrels-too-much"])).toBeGreaterThan(0.5);
  });

  test("someone who slowplays checks a set that others bet", () => {
    const s = spot([...HEADS_UP], BOARD, "btn");
    expect(chance(s, "7s7h", "rec", "check", ["slowplays"])).toBeGreaterThan(
      1.5 * chance(s, "7s7h", "rec", "check"),
    );
  });

  test("a rec's size gives the hand away; a reg's doesn't", () => {
    const s = spot([...HEADS_UP], BOARD, "btn");
    const size = (hand: string, type: PlayerType) => {
      const bets = policy(s, hand, makeProfile({ type })).filter((c) => c.act === "bet");
      const p = bets.reduce((sum, c) => sum + c.p, 0);
      return bets.reduce((sum, c) => sum + (c.p * (c.to as number)) / s.pot, 0) / p;
    };
    expect(size("7s7h", "rec")).toBeGreaterThan(1.4 * size("QcJc", "rec"));
    expect(size("7s7h", "reg")).toBeLessThan(1.25 * size("QcJc", "reg"));
  });

  test("two of the same type aren't the same person, and the bucket itself has no quirks", () => {
    const s = river(6_000);
    const calls = new Set(
      Array.from({ length: 12 }, (_, i) =>
        policy(s, "Ks8s", makeProfile({ type: "nit", seed: i + 1 }))
          .find((c) => c.act === "call")
          ?.p.toFixed(3),
      ),
    );
    expect(calls.size).toBeGreaterThan(6);
    expect(makeProfile({ type: "nit" })).toEqual(makeProfile({ type: "nit", seed: 0 }));
  });

  test("every reason reads as a sentence, and says what they held", () => {
    const seen = new Set<string>();
    for (let seed = 1; seed < 120; seed++) {
      const profiles = TYPES.map((type, i) => makeProfile({ type, seed: seed + i }));
      const { state, log } = playOut({ stacks: TYPES.map(() => 100 * BB) }, seed, profiles);
      for (const [i, id] of state.order.entries()) {
        const profile = profiles[Number(id.slice(1))] ?? (profiles[i] as Profile);
        for (const d of decisionsOf(log, id)) {
          const line = whyLine(profile, d.situation, state.players[id]?.hole as Card[], d.did);
          expect(line).toMatch(/^[A-Z0-9].*: .*\.$/);
          expect(line).not.toContain("undefined");
          seen.add(line.slice(line.indexOf(":")));
        }
      }
    }
    expect(seen.size).toBeGreaterThan(20);
  });
});

describe("rangeAfter", () => {
  const profiles = TYPES.map((type, i) => makeProfile({ type, seed: i + 1 }));

  test("has the hand they really had, nearly always, without being told", () => {
    let inside = 0;
    let total = 0;
    for (let seed = 1; seed < 200; seed++) {
      const { state, log } = playOut({ stacks: TYPES.map(() => 100 * BB) }, seed, profiles);
      for (const [i, id] of [...profiles.entries()].map(([i]) => [i, `p${i}`] as const)) {
        const hole = state.players[id]?.hole as Card[];
        if (!log.some((e) => e.type === "call" && e.player === id)) continue;
        const range = rangeAfter({ profile: profiles[i] as Profile, player: id, log });
        total++;
        if (range.combos.some((c) => hole.includes(c.cards[0]) && hole.includes(c.cards[1])))
          inside++;
      }
    }
    expect(total).toBeGreaterThan(200);
    expect(inside / total).toBeGreaterThan(0.97);
  });

  test("doesn't use shown cards, and leaves out the ones you hold and the board", () => {
    for (let seed = 1; seed < 60; seed++) {
      const { state, log } = playOut({ stacks: TYPES.map(() => 60 * BB) }, seed, profiles);
      const quiet = log.filter((e) => e.type !== "show" && e.type !== "muck" && e.type !== "award");
      const dead = state.players.p0?.hole as Card[];
      const input = { profile: profiles[1] as Profile, player: "p1", dead };
      const range = rangeAfter({ ...input, log });
      expect(rangeAfter({ ...input, log: quiet })).toEqual(range);
      const gone = new Set([...dead, ...(state.boards[0] as Card[])]);
      for (const { cards, weight } of range.combos) {
        expect(gone.has(cards[0]) || gone.has(cards[1])).toBe(false);
        expect(weight).toBeGreaterThan(0);
        expect(weight).toBeLessThanOrEqual(1);
      }
    }
  });

  test("narrows street by street, and stops at a fold", () => {
    let folded = 0;
    for (let seed = 1; seed < 80; seed++) {
      const { log } = playOut({ stacks: TYPES.map(() => 100 * BB) }, seed, profiles);
      const streets = rangesByStreet({ profile: profiles[2] as Profile, player: "p2", log });
      const sizes = streets.map((s) => s.range.combos.reduce((sum, c) => sum + c.weight, 0));
      expect(streets[0]?.street).toBe("pre");
      expect(sizes.every((n) => n > 0)).toBe(true);
      const last = streets.at(-1)?.did.at(-1)?.did;
      if (log.some((e) => e.type === "fold" && e.player === "p2")) {
        expect(last).toBe("fold");
        folded++;
      }
    }
    expect(folded).toBeGreaterThan(10);
  });

  test("is quick enough for a click", () => {
    const { log } = playOut({ stacks: [40_000, 40_000, 40_000] }, 4, [
      makeProfile({ type: "station" }),
      makeProfile({ type: "whale" }),
      makeProfile({ type: "maniac" }),
    ]);
    const input = { profile: makeProfile({ type: "whale" }), player: "p1", log };
    rangeAfter(input);
    const from = performance.now();
    for (let i = 0; i < 20; i++) rangeAfter(input);
    expect((performance.now() - from) / 20).toBeLessThan(150);
  });
});

describe("the written ranges", () => {
  const each = (visit: (range: string, where: string) => void) => {
    for (const [type, nodes] of Object.entries(PREFLOP)) {
      for (const [node, value] of Object.entries(nodes)) {
        if (typeof value === "string") visit(value, `${type} ${node}`);
        else if (typeof value === "object") {
          for (const [seat, range] of Object.entries(value))
            visit(range as string, `${type} ${node} ${seat}`);
        }
      }
    }
  };
  test("all read, and the best hands are always in the raising ones", () => {
    each((range, where) => {
      expect(() => parseRange(range)).not.toThrow();
      if (/open|iso|threeBet|fourBet/.test(where)) expect(rangeCells(range).AA).toBe(1);
    });
  });
  test("people open wider as fewer players are left to act", () => {
    for (const { open } of Object.values(PREFLOP)) {
      const sizes = [open.early, open.middle, open.late, open.button].map(rangePercent);
      for (let i = 1; i < sizes.length; i++) {
        expect(sizes[i] as number).toBeGreaterThanOrEqual((sizes[i - 1] as number) - 1e-9);
      }
    }
  });
});

test("every tendency changes what it's about", () => {
  const plain = makeProfile({ type: "rec" });
  for (const id of Object.keys(TENDENCIES) as Tendency[]) {
    expect(makeProfile({ type: "rec", tendencies: [id] }).dials).not.toEqual(plain.dials);
  }
  const counts = runLab({
    hands: 300,
    seed: 3,
    table: [{ type: "rec", tendencies: ["slowplays"] }, { type: "rec" }],
  });
  expect(Object.keys(counts).sort()).toEqual(["rec", "rec+slowplays"]);
});

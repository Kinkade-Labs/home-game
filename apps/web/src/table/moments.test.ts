import type { HandView, LogEvent, SeatInHand, TableView } from "@home-game/dealer";
import { runoutMs } from "@home-game/dealer";
import { describe, expect, it, vi } from "vitest";
import { CountPlans } from "./count";
import { Director } from "./director";
import { fitShowdown, type Moment, momentsFor, timeline, winIntensity } from "./moments";
import { TUNE } from "./tune";

const seat = (id: string, o: Partial<SeatInHand> = {}): SeatInHand => ({
  id,
  stack: 20_000,
  committed: 0,
  folded: false,
  allIn: false,
  cardCount: 2,
  shown: null,
  faceUp: [],
  drew: null,
  ...o,
});

const hand = (o: Partial<HandView> = {}): HandView => ({
  number: 84,
  game: "nlhe",
  modifiers: [],
  street: "Flop",
  phase: "bet",
  button: "marcus",
  boards: [["Ks", "9h", "4s"]],
  toAct: null,
  currentBet: 0,
  pot: 4200,
  potTotal: 4200,
  seats: [seat("marcus"), seat("dev"), seat("hunter")],
  you: { id: "hunter", cards: ["Ah", "Kh"] },
  options: null,
  pendingFaceUp: null,
  won: {},
  runTwice: null,
  runs: 1,
  straddle: null,
  straddles: [],
  limit: null,
  opener: null,
  flip: null,
  ...o,
});

const view = (h: HandView | null, o: Partial<TableView> = {}): TableView =>
  ({ hand: h, deadline: 1000, ...o }) as TableView;

const kinds = (ms: Moment[]) => ms.map((m) => m.k);

describe("the moments of an update", () => {
  it("plays nothing on connecting: there's no before", () => {
    expect(momentsFor(null, view(hand({ toAct: "dev" })), [])).toEqual([]);
  });

  it("a call, then the turn moves on", () => {
    const prev = view(
      hand({
        toAct: "dev",
        currentBet: 4500,
        seats: [seat("marcus", { committed: 4500 }), seat("dev"), seat("hunter")],
      }),
    );
    const next = view(
      hand({
        toAct: "hunter",
        currentBet: 4500,
        seats: [
          seat("marcus", { committed: 4500 }),
          seat("dev", { committed: 4500 }),
          seat("hunter"),
        ],
      }),
      { deadline: 2000 },
    );
    const events: LogEvent[] = [{ type: "call", player: "dev", amount: 4500, allIn: false }];
    expect(momentsFor(prev, next, events)).toEqual([
      { k: "act", player: "dev", kind: "call", figure: 4500, to: 4500 },
      { k: "turn", player: "hunter" },
    ]);
  });

  it("names a bet, a raise (to its total), a check and a fold", () => {
    const prev = view(hand({ toAct: "dev" }));
    const next = view(hand({ toAct: "hunter" }), { deadline: 2000 });
    const out = momentsFor(prev, next, [
      { type: "check", player: "marcus" },
      { type: "bet", player: "dev", to: 4500, allIn: false },
      { type: "raise", player: "marcus", to: 12_000, allIn: false },
      { type: "fold", player: "dev" },
    ]);
    expect(out.filter((m) => m.k === "act")).toEqual([
      { k: "act", player: "marcus", kind: "check", figure: 0, to: 0 },
      { k: "act", player: "dev", kind: "bet", figure: 4500, to: 4500 },
      { k: "act", player: "marcus", kind: "raise", figure: 12_000, to: 12_000 },
      { k: "act", player: "dev", kind: "fold", figure: 0, to: 4500 },
    ]);
  });

  it("an all in shows what went in this time", () => {
    const prev = view(
      hand({
        toAct: "hunter",
        seats: [seat("marcus", { committed: 24_500 }), seat("hunter", { committed: 10_000 })],
      }),
    );
    const next = view(hand({ toAct: null }));
    const out = momentsFor(prev, next, [
      { type: "raise", player: "hunter", to: 14_200, allIn: true },
    ]);
    expect(out[0]).toEqual({ k: "act", player: "hunter", kind: "allin", figure: 4200, to: 14_200 });
  });

  it("the call that closes a round: the bets go to the pot, the cards come, then the turn", () => {
    const prev = view(
      hand({
        street: "Preflop",
        boards: [[]],
        toAct: "hunter",
        currentBet: 700,
        seats: [
          seat("marcus", { committed: 700 }),
          seat("dev", { committed: 700 }),
          seat("hunter", { committed: 200 }),
        ],
      }),
    );
    const next = view(hand({ toAct: "marcus" }), { deadline: 2000 });
    const out = momentsFor(prev, next, [
      { type: "call", player: "hunter", amount: 500, allIn: false },
      { type: "board", board: 0, street: "Flop", cards: ["Ks", "9h", "4s"] },
      { type: "street", street: "Flop" },
    ]);
    expect(out).toEqual([
      { k: "act", player: "hunter", kind: "call", figure: 700, to: 700 },
      { k: "gather", bets: { marcus: 700, dev: 700, hunter: 700 } },
      { k: "board", board: 0, cards: ["Ks", "9h", "4s"], second: false },
      { k: "turn", player: "marcus" },
    ]);
  });

  it("a new hand: the deal first, then the blinds, then the first to act", () => {
    const prev = view(hand({ phase: "done", button: "alex" }), { betweenHands: true });
    const next = view(hand({ number: 85, street: "Preflop", boards: [[]], toAct: "dev" }), {
      deadline: 9,
    });
    const out = momentsFor(prev, next, [
      {
        type: "hand-start",
        hand: 85,
        game: "nlhe",
        button: "marcus",
        players: [],
        boards: 1,
        modifiers: [],
      },
      { type: "post", player: "dev", blind: "small", amount: 100, allIn: false },
      { type: "post", player: "hunter", blind: "big", amount: 200, allIn: false },
      { type: "deal", player: "dev", count: 2 },
      { type: "deal", player: "hunter", count: 2 },
      { type: "deal", player: "marcus", count: 2 },
    ]);
    expect(out).toEqual([
      { k: "deal", button: "marcus", from: "alex", to: ["dev", "hunter", "marcus"] },
      { k: "post", player: "dev", amount: 100, ante: false },
      { k: "post", player: "hunter", amount: 200, ante: false },
      { k: "turn", player: "dev" },
    ]);
  });

  it("a showdown: the cards turn over, the hands are named, then the pot goes", () => {
    const prev = view(
      hand({
        street: "River",
        toAct: "dev",
        seats: [seat("marcus", { committed: 3000 }), seat("dev")],
      }),
    );
    const next = view(hand({ street: "Showdown", phase: "done" }), { betweenHands: true });
    const out = momentsFor(prev, next, [
      { type: "call", player: "dev", amount: 3000, allIn: false },
      {
        type: "show",
        player: "marcus",
        cards: ["Kc", "Qc"],
        hands: [{ board: 0, way: "hi", name: "Pair of kings" }],
      },
      { type: "muck", player: "dev" },
      {
        type: "award",
        player: "marcus",
        amount: 10_000,
        pot: 0,
        board: 0,
        way: "hi",
        hand: "Pair of kings",
      },
      { type: "hand-end", hand: 84, stacks: {} },
    ]);
    expect(kinds(out)).toEqual(["act", "gather", "show", "names", "win"]);
    expect(out[3]).toEqual({ k: "names", board: 0, names: { marcus: "Pair of kings" } });
    expect(out[4]).toEqual({
      k: "win",
      step: "0:0:hi",
      player: "marcus",
      amount: 10_000,
      board: 0,
    });
    // The hand is over: nobody's turn.
    expect(out.some((m) => m.k === "turn")).toBe(false);
  });

  it("cards already face up (an all-in runout) don't turn over again", () => {
    const prev = view(
      hand({
        phase: "bet",
        toAct: null,
        seats: [
          seat("marcus", { shown: ["Kc", "Qc"], allIn: true }),
          seat("hunter", { shown: ["Ah", "Kh"], allIn: true }),
        ],
      }),
    );
    const next = view(hand({ phase: "done" }));
    const out = momentsFor(prev, next, [
      { type: "board", board: 0, street: "River", cards: ["7c"] },
      {
        type: "show",
        player: "hunter",
        cards: ["Ah", "Kh"],
        hands: [{ board: 0, way: "hi", name: "Pair of kings" }],
      },
      { type: "award", player: "hunter", amount: 61_100, pot: 0, board: 0, way: "hi", hand: "x" },
    ]);
    expect(kinds(out)).toEqual(["board", "names", "win"]);
  });

  it("an all in: the bet handed back, the pot gathered, the cards shown, and run it twice asked", () => {
    const prev = view(
      hand({
        toAct: "hunter",
        seats: [seat("marcus", { committed: 24_500 }), seat("hunter", { committed: 10_000 })],
      }),
    );
    const next = view(
      hand({
        phase: "run-twice" as HandView["phase"],
        runTwice: { asked: ["marcus", "hunter"], answers: {}, deadline: 5 },
      }),
    );
    const out = momentsFor(prev, next, [
      { type: "call", player: "hunter", amount: 4200, allIn: true },
      { type: "return", player: "marcus", amount: 10_300 },
      { type: "show", player: "marcus", cards: ["Kc", "Qc"], hands: [] },
      { type: "show", player: "hunter", cards: ["Ah", "Kh"], hands: [] },
      { type: "run-twice-ask", players: ["marcus", "hunter"] },
    ]);
    expect(out).toEqual([
      { k: "act", player: "hunter", kind: "allin", figure: 4200, to: 14_200 },
      { k: "return", player: "marcus", amount: 10_300 },
      { k: "gather", bets: { marcus: 14_200, hunter: 14_200 } },
      { k: "show", player: "marcus", cards: ["Kc", "Qc"], flip: true },
      { k: "show", player: "hunter", cards: ["Ah", "Kh"], flip: true },
      { k: "ask", players: ["marcus", "hunter"] },
    ]);
  });

  it("run twice: the first run and its half, then the second run and its half", () => {
    const shown = [
      seat("marcus", { shown: ["Kc", "Qc"] }),
      seat("hunter", { shown: ["Ah", "Kh"] }),
    ];
    const prev = view(
      hand({
        boards: [["Ks", "9h", "4s", "2d"]],
        seats: [seat("marcus"), seat("hunter")],
        runTwice: { asked: ["marcus", "hunter"], answers: { marcus: true }, deadline: 5 },
      }),
    );
    const next = view(
      hand({
        phase: "done",
        runs: 2,
        boards: [
          ["Ks", "9h", "4s", "2d", "7c"],
          ["Ks", "9h", "4s", "2d", "Qd"],
        ],
        seats: shown,
      }),
    );
    const out = momentsFor(prev, next, [
      { type: "run-twice-answer", player: "hunter", yes: true },
      { type: "runs", runs: 2, reason: "agreed" },
      { type: "show", player: "hunter", cards: ["Ah", "Kh"], hands: [] },
      { type: "show", player: "marcus", cards: ["Kc", "Qc"], hands: [] },
      { type: "board", board: 1, street: "Turn", cards: ["Ks", "9h", "4s", "2d"] },
      { type: "board", board: 0, street: "River", cards: ["7c"] },
      { type: "board", board: 1, street: "River", cards: ["Qd"] },
      { type: "street", street: "River" },
      {
        type: "show",
        player: "hunter",
        cards: ["Ah", "Kh"],
        hands: [
          { board: 0, way: "hi", name: "Pair of kings" },
          { board: 1, way: "hi", name: "Pair of kings" },
        ],
      },
      {
        type: "show",
        player: "marcus",
        cards: ["Kc", "Qc"],
        hands: [{ board: 1, way: "hi", name: "Two pair, kings and queens" }],
      },
      { type: "award", player: "hunter", amount: 30_600, pot: 0, board: 0, way: "hi", hand: "x" },
      { type: "award", player: "marcus", amount: 30_500, pot: 0, board: 1, way: "hi", hand: "x" },
    ]);
    expect(out).toEqual([
      { k: "answer", player: "hunter", yes: true },
      { k: "runs", runs: 2 },
      { k: "show", player: "hunter", cards: ["Ah", "Kh"], flip: true },
      { k: "show", player: "marcus", cards: ["Kc", "Qc"], flip: true },
      { k: "board", board: 0, cards: ["7c"], second: false },
      { k: "names", board: 0, names: { hunter: "Run 1 · pair of kings" } },
      { k: "win", step: "0:0:hi", player: "hunter", amount: 30_600, board: 0 },
      { k: "board", board: 1, cards: ["Qd"], second: true },
      {
        k: "names",
        board: 1,
        names: { hunter: "Run 2 · pair of kings", marcus: "Run 2 · two pair, kings and queens" },
      },
      { k: "win", step: "1:0:hi", player: "marcus", amount: 30_500, board: 1 },
    ]);
  });

  it("everyone folds: the bets go in and the last player takes the pot", () => {
    const prev = view(
      hand({ toAct: "dev", seats: [seat("marcus", { committed: 4500 }), seat("dev")] }),
    );
    const next = view(hand({ phase: "done" }));
    const out = momentsFor(prev, next, [
      { type: "fold", player: "dev" },
      { type: "return", player: "marcus", amount: 4500 },
      {
        type: "award",
        player: "marcus",
        amount: 4200,
        pot: 0,
        board: 0,
        way: "uncontested",
        hand: null,
      },
      { type: "hand-end", hand: 84, stacks: {} },
    ]);
    expect(kinds(out)).toEqual(["act", "return", "win"]);
  });

  it("the same player's turn again after a new card is still a new turn", () => {
    const prev = view(hand({ toAct: "dev" }));
    const next = view(hand({ toAct: "dev", boards: [["Ks", "9h", "4s", "2d"]] }));
    const out = momentsFor(prev, next, [
      { type: "check", player: "dev" },
      { type: "board", board: 0, street: "Turn", cards: ["2d"] },
      { type: "street", street: "Turn" },
    ]);
    expect(out.at(-1)).toEqual({ k: "turn", player: "dev" });
  });

  it("nothing at the table changed (someone sat down, a chat): no moments", () => {
    const v = hand({ toAct: "dev" });
    expect(momentsFor(view(v), view(v), [])).toEqual([]);
  });
});

describe("straddles", () => {
  const start: LogEvent = {
    type: "hand-start",
    hand: 85,
    game: "nlhe",
    button: "marcus",
    players: [],
    boards: 1,
    modifiers: [],
  };
  const seats4 = () => [seat("marcus"), seat("dev"), seat("hunter"), seat("tyler")];

  it("a hand that offers a straddle: the button and the blinds, then the offer (no cards yet)", () => {
    const prev = view(hand({ phase: "done", button: "alex" }), { betweenHands: true });
    const next = view(
      hand({
        number: 85,
        phase: "straddle",
        street: "Preflop",
        boards: [[]],
        toAct: "tyler",
        seats: seats4(),
        straddle: { player: "tyler", amount: 400, deadline: 9 },
      }),
    );
    const out = momentsFor(prev, next, [
      start,
      { type: "post", player: "dev", blind: "small", amount: 100, allIn: false },
      { type: "post", player: "hunter", blind: "big", amount: 200, allIn: false },
    ]);
    expect(out).toEqual([
      { k: "deal", button: "marcus", from: "alex", to: [] },
      { k: "post", player: "dev", amount: 100, ante: false },
      { k: "post", player: "hunter", amount: 200, ante: false },
      { k: "offer", player: "tyler", amount: 400 },
    ]);
  });

  it("a straddle, a pass, then the cards and the first to act after the straddler", () => {
    const before = hand({
      number: 85,
      phase: "straddle",
      street: "Preflop",
      boards: [[]],
      toAct: "tyler",
      seats: [
        seat("marcus"),
        seat("dev", { committed: 100 }),
        seat("hunter", { committed: 200 }),
        seat("tyler"),
      ],
      straddle: { player: "tyler", amount: 400, deadline: 9 },
    });
    const after = hand({
      number: 85,
      street: "Preflop",
      boards: [[]],
      toAct: "marcus",
      seats: [
        seat("marcus"),
        seat("dev", { committed: 100 }),
        seat("hunter", { committed: 200 }),
        seat("tyler", { committed: 400 }),
      ],
      straddles: [{ player: "tyler", amount: 400 }],
    });
    const out = momentsFor(view(before), view(after, { deadline: 2000 }), [
      { type: "post", player: "tyler", blind: "straddle", amount: 400, allIn: false },
      { type: "no-straddle", player: "marcus" },
      { type: "deal", player: "dev", count: 2 },
      { type: "deal", player: "hunter", count: 2 },
      { type: "deal", player: "tyler", count: 2 },
      { type: "deal", player: "marcus", count: 2 },
      { type: "street", street: "Preflop" },
    ]);
    expect(out).toEqual([
      { k: "straddle", player: "tyler", amount: 400 },
      { k: "no-straddle", player: "marcus" },
      // The cards, without moving the button or clearing the labels again.
      {
        k: "deal",
        button: "marcus",
        from: "marcus",
        to: ["dev", "hunter", "tyler", "marcus"],
        more: true,
      },
      // The blinds and the straddle stay in front: nothing's gathered before the flop.
      { k: "turn", player: "marcus" },
    ]);
  });

  it("a re-straddle offer moves the offer on", () => {
    const offer = (player: string, amount: number) =>
      hand({ phase: "straddle", toAct: player, straddle: { player, amount, deadline: 9 } });
    const out = momentsFor(view(offer("tyler", 400)), view(offer("marcus", 800)), [
      { type: "post", player: "tyler", blind: "straddle", amount: 400, allIn: false },
    ]);
    expect(out).toEqual([
      { k: "straddle", player: "tyler", amount: 400 },
      { k: "offer", player: "marcus", amount: 800 },
    ]);
  });
});

describe("the lineup's moments", () => {
  const between = view(hand({ phase: "done", button: "alex" }), { betweenHands: true });
  const start = (game: string, modifiers: string[] = []): LogEvent => ({
    type: "hand-start",
    hand: 85,
    game,
    button: "marcus",
    players: [],
    boards: modifiers.length ? 2 : 1,
    modifiers,
  });

  it("a hand of another game: the game changing, then the deal", () => {
    const next = view(hand({ number: 85, game: "plo", phase: "bet", toAct: "dev" }));
    const out = momentsFor(between, next, [start("plo")]);
    expect(out.slice(0, 2)).toEqual([
      { k: "game", game: "plo", bomb: false },
      { k: "deal", button: "marcus", from: "alex", to: [] },
    ]);
  });

  it("a bomb pot of the same game is a change too; the same game again isn't", () => {
    const next = view(hand({ number: 85, phase: "bet", toAct: "dev" }));
    expect(momentsFor(between, next, [start("nlhe", ["bomb-pot"])])[0]).toEqual({
      k: "game",
      game: "nlhe",
      bomb: true,
    });
    expect(momentsFor(between, next, [start("nlhe")]).some((m) => m.k === "game")).toBe(false);
  });

  it("sit this one out: asked, then each answer", () => {
    const out = momentsFor(between, between, [
      {
        type: "sit-out-ask",
        hand: 85,
        players: ["marcus", "dev", "hunter"],
        next: { gameType: "plo", bomb: { boards: 2, ante: 500 }, main: false, entryId: "e1" },
        text: "PLO bomb pot · two boards",
      },
      { type: "sit-this-out", player: "dev", hand: 85, out: true },
      { type: "sit-this-out", player: "dev", hand: 85, out: false },
    ]);
    expect(out).toEqual([
      { k: "sit-ask", players: ["marcus", "dev", "hunter"] },
      { k: "sit-out", player: "dev", out: true },
      { k: "sit-out", player: "dev", out: false },
    ]);
  });

  it("the host's changes to the lineup: one quiet moment", () => {
    const entry = {
      id: "e1",
      play: { kind: "bomb-pot", bomb: { gameType: "plo", boards: 2, ante: 500 } },
      wait: 0,
      source: { kind: "host" },
      handsLeft: null,
    } as const;
    const out = momentsFor(between, between, [
      { type: "lineup-add", by: "hunter", entry, text: "PLO bomb pot · two boards" },
      { type: "lineup-move", by: "hunter", id: "e1", to: 0 },
      { type: "main-game", by: "hunter", game: { mode: "fixed", gameType: "plo" } },
    ]);
    expect(out).toEqual([{ k: "lineup" }]);
  });

  it("every new event of the log is handled without a moment going wrong", () => {
    const events: LogEvent[] = [
      { type: "lineup-remove", by: "hunter", id: "e1" },
      { type: "lineup-skip", id: "e2", hand: 86 },
      { type: "main-game", by: null, game: { mode: "dealers-choice", gameTypes: ["nlhe", "plo"] } },
      { type: "timeout", player: "dev", action: "no straddle" },
      { type: "no-straddle", player: "dev" },
    ];
    expect(() => timeline(momentsFor(between, between, events))).not.toThrow();
  });
});

describe("the timeline", () => {
  it("plays each moment after the one before has landed", () => {
    const t = timeline([
      { k: "act", player: "hunter", kind: "call", figure: 700, to: 700 },
      { k: "gather", bets: { hunter: 700 } },
      { k: "board", board: 0, cards: ["Ks", "9h", "4s"], second: false },
      { k: "turn", player: "marcus" },
    ]);
    expect(t.map((x) => x.at)).toEqual([0, 300, 1000, 1000 + 3 * 90 + 160 + 250]);
  });

  const street = (board: number, cards: ("2d" | "7c" | "As")[], second = false) =>
    ({ k: "board", board, cards, second }) as const;
  const pot = (step: string, board: number) =>
    ({ k: "win", step, player: "hunter", amount: 100, board }) as const;
  const ALL_IN: Moment = { k: "show", player: "dev", cards: ["Ah", "Ad"], flip: true };
  const run = (board: number) => [
    street(board, ["2d", "7c", "As"], board === 1),
    street(board, ["2d"], board === 1),
    street(board, ["7c"], board === 1),
    pot(`${board}:0:hi`, board),
  ];
  /** How long after one starts the next does. */
  const gaps = (t: { at: number }[]) => t.slice(1).map((x, i) => x.at - (t[i]?.at ?? 0));

  it("an all-in runout: a look at the hands, then each street waits longer than the last", () => {
    const [look, flop, turn, river] = gaps(timeline([ALL_IN, ...run(0)])) as number[];
    expect(look).toBeGreaterThan(1_200);
    expect(flop).toBeGreaterThan(1_500);
    expect(turn).toBeGreaterThan(1_700);
    // Then a moment before the pot goes anywhere.
    expect(river).toBeGreaterThan(1_000);
    expect(river).toBeLessThan(turn as number);
  });

  it("a big pot waits longer for every card", () => {
    const small = gaps(timeline([ALL_IN, ...run(0)], 20));
    const big = gaps(timeline([ALL_IN, ...run(0)], 200));
    for (const i of [0, 1, 2, 3]) expect(big[i]).toBeGreaterThan(small[i] as number);
    expect(big[2]).toBeGreaterThan((small[2] as number) + 800);
    // Suspense, not a delay.
    expect(Math.max(...gaps(timeline([ALL_IN, ...run(0)], 5_000)).slice(0, 4))).toBeLessThan(3_100);
  });

  it("one card to come still gets its wait, and an ordinary street gets none", () => {
    expect(timeline([ALL_IN, street(0, ["2d"])])[1]?.at).toBeGreaterThan(1_200);
    expect(timeline([street(0, ["2d"]), { k: "turn", player: "dev" }])[1]?.at).toBe(500);
  });

  it("two boards side by side turn each street over together", () => {
    const t = timeline([
      ALL_IN,
      street(0, ["2d"]),
      street(1, ["7c"]),
      street(0, ["As"]),
      street(1, ["2d"]),
    ]);
    const [, together, wait] = gaps(t);
    expect(together).toBeLessThan(500);
    expect(wait).toBeGreaterThan(1_600);
  });

  it.each([
    [1, 20],
    [1, 400],
    [2, 20],
    [2, 400],
  ] as const)("the table waits for all of it: %d run(s), %d big blinds", (runs, blinds) => {
    const t = timeline(
      [
        { k: "act", player: "dev", kind: "allin", figure: 100, to: 100 },
        { k: "gather", bets: { dev: 100 } },
        { k: "runs", runs },
        ALL_IN,
        ...run(0),
        ...(runs === 2 ? run(1) : []),
      ],
      blinds,
    );
    const before = t.map((x) => x.at);
    const wait = runoutMs({ streets: 3, potInBlinds: blinds, boards: runs, runs, awards: runs });
    // Nothing has to hurry, even arriving a little late, and there's time to read the result.
    fitShowdown(t, wait - 1_000);
    expect(t.map((x) => x.at)).toEqual(before);
    expect(wait).toBeLessThan(45_000);
  });
});

describe("the nit game's moments", () => {
  it("a button taken pops at its taker, and the settle-up moves chips between stacks", () => {
    const prev = view(hand({ phase: "done" }));
    const next = view(hand({ phase: "done" }));
    const events: LogEvent[] = [
      {
        type: "side-game",
        game: "nit",
        player: "dev",
        text: "took the last nit button",
        transfers: [],
        kind: "button",
      },
      {
        type: "side-game",
        game: "nit",
        player: null,
        text: "Nit game over",
        transfers: [
          { from: "hunter", to: "dev", amount: 400 },
          { from: "marcus", to: "dev", amount: 400 },
        ],
        kind: "settle",
      },
      // Bounties announce the actual amount received.
      {
        type: "side-game",
        game: "bounty",
        player: "dev",
        text: "3 in a row: the bounty",
        transfers: [{ from: "hunter", to: "dev", amount: 500 }],
      },
    ];
    const ms = momentsFor(prev, next, events);
    expect(ms).toEqual([
      { k: "nit-button", player: "dev" },
      {
        k: "transfers",
        game: "nit",
        transfers: [
          { from: "hunter", to: "dev", amount: 400 },
          { from: "marcus", to: "dev", amount: 400 },
        ],
      },
      { k: "transfers", game: "bounty", transfers: [{ from: "hunter", to: "dev", amount: 500 }] },
    ]);
    // Each has its own time on the table before what comes next.
    const tl = timeline([...ms, { k: "turn", player: "dev" }]);
    expect(tl.map((t) => t.at)).toEqual([0, 520, 1820, 3050]);
  });

  it("celebrates only paid prizes, once per recipient", () => {
    const v = view(hand({ phase: "done" }));
    const event = { type: "side-game", game: "sb-bounty", player: "dev", text: "" } as const;
    expect(
      momentsFor(v, v, [
        { ...event, transfers: [{ from: "dev", to: null, amount: 50 }] },
        { ...event, player: null, transfers: [{ from: null, to: "dev", amount: 50 }] },
        { ...event, transfers: [{ from: null, to: "dev", amount: 150 }] },
        {
          ...event,
          game: "seven-deuce",
          transfers: [
            { from: "a", to: "dev", amount: 200 },
            { from: "b", to: "dev", amount: 75 },
          ],
        },
      ]),
    ).toEqual([
      { k: "side-win", game: "sb-bounty", player: "dev", amount: 150 },
      {
        k: "transfers",
        game: "seven-deuce",
        transfers: [
          { from: "a", to: "dev", amount: 200 },
          { from: "b", to: "dev", amount: 75 },
        ],
      },
    ]);
  });

  it("a settle-up where nobody pays is no moment", () => {
    const ms = momentsFor(view(hand({ phase: "done" })), view(hand({ phase: "done" })), [
      {
        type: "side-game",
        game: "nit",
        player: null,
        text: "Nit game over: everyone has the same, so nobody pays",
        transfers: [],
        kind: "settle",
      },
    ]);
    expect(ms).toEqual([]);
  });
});

describe("stud's moments (3A)", () => {
  const stud = (o: Partial<HandView> = {}) =>
    hand({ game: "stud", boards: [[]], street: "3rd street", ...o });

  it("a new hand: the antes, then 3rd street's burst (two down, one up), then the bring-in's turn", () => {
    const prev = view(stud({ number: 1, phase: "done" }));
    const next = view(stud({ number: 2, toAct: "dev" }), { deadline: 2000 });
    const out = momentsFor(prev, next, [
      {
        type: "hand-start",
        hand: 2,
        game: "stud",
        button: "marcus",
        players: [
          { player: "marcus", stack: 20_000 },
          { player: "dev", stack: 20_000 },
        ],
        boards: 1,
        modifiers: [],
      },
      { type: "post", player: "marcus", blind: "ante", amount: 50, allIn: false },
      { type: "post", player: "dev", blind: "ante", amount: 50, allIn: false },
      { type: "deal", player: "dev", count: 2 },
      { type: "deal", player: "marcus", count: 2 },
      { type: "up", player: "dev", cards: ["2c"] },
      { type: "up", player: "marcus", cards: ["Ks"] },
      { type: "street", street: "3rd street" },
    ]);
    expect(kinds(out)).toEqual(["deal", "post", "post", "gather", "street", "turn"]);
    expect(out.find((m) => m.k === "street")).toEqual({
      k: "street",
      to: ["dev", "marcus"],
      down: 2,
      up: { dev: ["2c"], marcus: ["Ks"] },
    });
  });

  it("the bring-in and its completion are named as stud says them", () => {
    const prev = view(stud({ toAct: "dev" }));
    const next = view(stud({ toAct: "hunter" }), { deadline: 2000 });
    const out = momentsFor(prev, next, [
      { type: "post", player: "dev", blind: "bring-in", amount: 100, allIn: false },
      { type: "bet", player: "marcus", to: 200, allIn: false },
      { type: "raise", player: "hunter", to: 400, allIn: false },
    ]);
    expect(out.filter((m) => m.k === "act")).toEqual([
      { k: "act", player: "dev", kind: "bring", figure: 100, to: 100 },
      { k: "act", player: "marcus", kind: "complete", figure: 200, to: 200 },
      { k: "act", player: "hunter", kind: "raise", figure: 400, to: 400 },
    ]);
  });

  it("a later street: the round's bets go in, one card each flies out, then whoever shows best acts", () => {
    const prev = view(
      stud({
        toAct: "dev",
        currentBet: 200,
        seats: [seat("marcus", { committed: 200 }), seat("dev"), seat("hunter")],
      }),
    );
    const next = view(stud({ street: "4th street", toAct: "marcus" }), { deadline: 2000 });
    const out = momentsFor(prev, next, [
      { type: "call", player: "dev", amount: 200, allIn: false },
      { type: "up", player: "dev", cards: ["9h"] },
      { type: "up", player: "marcus", cards: ["Kd"] },
      { type: "street", street: "4th street" },
    ]);
    expect(kinds(out)).toEqual(["act", "gather", "street", "turn"]);
    expect(out[2]).toEqual({
      k: "street",
      to: ["dev", "marcus"],
      down: 0,
      up: { dev: ["9h"], marcus: ["Kd"] },
    });
  });
});

describe("the draw's moments (4A)", () => {
  const td = (o: Partial<HandView> = {}) =>
    hand({ game: "27td", boards: [[]], street: "Before the first draw", ...o });

  it("a draw round starting, others' counts, and your own new cards", () => {
    const prev = view(
      td({
        toAct: "dev",
        you: { id: "hunter", cards: ["2s", "4d", "7c", "9h", "Ks"] },
      }),
    );
    const next = view(
      td({
        street: "Draw 1",
        phase: "draw",
        toAct: "marcus",
        you: { id: "hunter", cards: ["2s", "4d", "7c", "5c", "3h"] },
      }),
      { deadline: 2000 },
    );
    const out = momentsFor(prev, next, [
      { type: "street", street: "Draw 1" },
      { type: "draw", player: "dev", count: 3 },
      { type: "draw", player: "hunter", count: 2 },
    ]);
    expect(out.filter((m) => m.k === "round" || m.k === "draw")).toEqual([
      { k: "round", draw: 1 },
      { k: "draw", player: "dev", count: 3, received: [] },
      { k: "draw", player: "hunter", count: 2, received: ["5c", "3h"] },
    ]);
    expect(out.at(-1)).toEqual({ k: "turn", player: "marcus" });
  });
});

describe("¡Destino!'s moments (5A)", () => {
  const dest = (o: Partial<HandView> = {}) =>
    hand({ game: "destino", boards: [[]], street: "¡Destino!", phase: "flip", ...o });

  it("the offer bursts in; answers are opting in or passing", () => {
    const prev = view(hand({ phase: "done" }));
    const next = view(hand({ phase: "done" }), {
      sitOut: {
        hand: 9,
        next: { gameType: "destino", bomb: null, main: false, entryId: "e1", stake: 2000 },
        asked: ["dev", "hunter"],
        answers: {},
        deadline: 5000,
        optIn: true,
      },
    });
    const ask = momentsFor(prev, next, [
      {
        type: "sit-out-ask",
        hand: 9,
        players: ["dev", "hunter"],
        next: { gameType: "destino", bomb: null, main: false, entryId: "e1", stake: 2000 },
        text: "¡Destino! for $20",
      },
    ]);
    expect(ask).toEqual([{ k: "fiesta", win: false, player: null }]);
    const answers = momentsFor(next, next, [
      { type: "sit-this-out", player: "dev", hand: 9, out: false },
      { type: "sit-this-out", player: "hunter", hand: 9, out: true },
    ]);
    expect(answers).toEqual([
      { k: "opt", player: "dev", inn: true },
      { k: "opt", player: "hunter", inn: false },
    ]);
  });

  it("the deal into lanes, the opening flip, the first leader; then a flip, a lead change, an out", () => {
    const prev = view(hand({ phase: "done" }));
    const next = view(dest({ number: 85, toAct: "dev" }), { deadline: 2000 });
    const out = momentsFor(prev, next, [
      {
        type: "hand-start",
        hand: 85,
        game: "destino",
        button: "marcus",
        players: [
          { player: "marcus", stack: 20_000 },
          { player: "dev", stack: 20_000 },
        ],
        boards: 1,
        modifiers: [],
      },
      { type: "deal", player: "dev", count: 10 },
      { type: "deal", player: "marcus", count: 10 },
      { type: "street", street: "¡Destino!" },
      { type: "up", player: "dev", cards: ["Ac", "Jd", "8h", "6s", "2d"] },
      { type: "up", player: "marcus", cards: ["Qs", "Qh", "7c", "5d", "3c"] },
      { type: "lead", player: "marcus", hand: "Pair of queens" },
    ]);
    expect(out.find((m) => m.k === "lanes")).toEqual({ k: "lanes", to: ["dev", "marcus"] });
    expect(out.filter((m) => m.k === "flip").map((m) => m.k === "flip" && m.opening)).toEqual([
      true,
      true,
    ]);
    expect(out.find((m) => m.k === "lead")).toEqual({
      k: "lead",
      player: "marcus",
      hand: "Pair of queens",
      first: true,
    });
    const later = momentsFor(
      view(
        dest({ number: 85, toAct: "dev", flip: { leader: "marcus", hand: "", out: [], best: {} } }),
      ),
      view(dest({ number: 85, toAct: "marcus" }), { deadline: 3000 }),
      [
        { type: "up", player: "dev", cards: ["Ad"] },
        { type: "lead", player: "dev", hand: "Pair of aces" },
        { type: "out", player: "hunter" },
      ],
    );
    expect(later.slice(0, 3)).toEqual([
      { k: "flip", player: "dev", cards: ["Ad"], opening: false },
      { k: "lead", player: "dev", hand: "Pair of aces", first: false },
      { k: "out", player: "hunter" },
    ]);
  });

  it("the winner: the pot, then the fiesta again", () => {
    const prev = view(dest({ number: 85, toAct: "dev" }));
    const next = view(dest({ number: 85, phase: "done", won: { dev: 4000 } }));
    const out = momentsFor(prev, next, [
      {
        type: "award",
        player: "dev",
        amount: 4000,
        pot: 0,
        board: 0,
        way: "destino",
        hand: "Pair of aces",
      },
      { type: "hand-end", hand: 85, stacks: { dev: 22_000, marcus: 18_000 } },
    ]);
    expect(kinds(out)).toEqual(["win", "fiesta"]);
    expect(out[1]).toEqual({ k: "fiesta", win: true, player: "dev" });
  });
});

describe("showdown pacing", () => {
  it("flips together, then pays both halves even when one player scoops", () => {
    const timed = timeline(
      momentsFor(
        view(hand({ game: "celestial" })),
        view(hand({ game: "celestial", phase: "done" })),
        [
          ...["hunter", "dev"].map((player) => ({
            type: "show" as const,
            player,
            cards: ["Ah", "Ad", "Kh", "Kd", "Qs"],
            hands: [],
          })),
          ...["own", "hi"].map((way) => ({
            type: "award" as const,
            player: "hunter",
            board: 0,
            pot: 0,
            way,
            amount: 300,
            hand: "x",
          })),
        ],
      ),
    );
    fitShowdown(timed, 10000);
    expect(timed.slice(0, 2).map((t) => t.at)).toEqual([0, 0]);
    const wins = timed.filter((t) => t.m.k === "win");
    expect(wins.map((t) => t.m.k === "win" && t.m.step)).toEqual(["0:0:hi", "0:0:own"]);
    expect(wins[0]?.at).toBeGreaterThan(TUNE.ms.flip + 4 * TUNE.ms.showGap);
    expect(wins[1]?.at).toBe((wins[0]?.at ?? 0) + TUNE.ms.award);
    expect(wins[1]?.at).toBeLessThan(10000 - TUNE.ms.award);
  });
  it("keeps the flip and shares the remaining time across a crowded showdown", () => {
    const timed = timeline([
      { k: "board", board: 0, cards: ["As", "Ah", "Kh"], second: false },
      { k: "show", player: "hunter", cards: ["Ks", "Kd", "2s", "3s", "4s"], flip: true },
      ...["0:0:hi", "0:0:own", "0:1:hi", "0:1:own"].map((step) => ({
        k: "win" as const,
        step,
        player: "hunter",
        amount: 100,
        board: 0,
      })),
    ]);
    fitShowdown(timed, 10000);
    const [show, first, second, third, last] = timed.slice(1).map((t) => t.at) as [
      number,
      number,
      number,
      number,
      number,
    ];
    expect(first - show).toBe(TUNE.ms.reveal + 4 * TUNE.ms.showGap);
    const hold = second - first;
    expect(hold).toBeGreaterThan(1500);
    expect(Math.abs(third - second - hold)).toBeLessThanOrEqual(1);
    expect(Math.abs(last - third - hold)).toBeLessThanOrEqual(1);
    expect(last + hold).toBeLessThan(10000);
  });
  it("reserves reading time even when the second run and several winners arrive together", () => {
    const timed = timeline([
      { k: "show", player: "hunter", cards: ["As", "Ad"], flip: true },
      { k: "win", step: "0:0:hi", player: "hunter", amount: 500, board: 0 },
      { k: "board", board: 1, cards: ["Qs"], second: true },
      { k: "win", step: "1:0:hi", player: "dev", amount: 250, board: 1 },
      { k: "win", step: "1:0:hi", player: "marcus", amount: 250, board: 1 },
    ]);
    // Cards were shown: the server waits AFTER_SHOWDOWN_MS, and the result holds longer.
    fitShowdown(timed, 10000);
    expect(timed[3]?.at).toBe(timed[4]?.at);
    expect(timed[3]?.at).toBeGreaterThan((timed[1]?.at ?? 0) + TUNE.ms.award);
    expect(timed.at(-1)?.at).toBeLessThanOrEqual(10000 - TUNE.ms.award);
    fitShowdown(timed, 300);
    expect(timed.every((t) => t.at === 0)).toBe(true);
  });
  it("scales the celebration by blinds, with a ceiling", () => {
    expect(winIntensity(10000, 100)).toBe(winIntensity(20000, 200));
    expect(winIntensity(300, 100)).toBeLessThan(winIntensity(10000, 100));
    expect(winIntensity(9000000, 100)).toBe(1);
  });
});

it.each(["keep", "reject"] as const)(
  "uses only the face-up card for a quick %s and leaves the next turn live",
  (action) => {
    const drawing = view(hand({ game: "celestial", phase: "draw", toAct: "dev" }));
    const deciding = view(
      hand({ game: "celestial", phase: "draw", toAct: "dev", pendingFaceUp: "Jd" }),
    );
    const arrival = timeline(
      momentsFor(drawing, deciding, [
        { type: "draw", player: "dev", count: 1 },
        { type: "face-up", player: "dev", card: "Jd" },
      ]),
    );
    expect(arrival.map((t) => t.m.k)).toEqual(["draw", "replacement", "turn"]);
    expect(arrival[1]?.m).toEqual({
      k: "replacement",
      action: "face-up",
      player: "dev",
      card: "Jd",
    });
    const next = view(hand({ game: "celestial", phase: "draw", toAct: "hunter" }));
    expect(
      timeline(momentsFor(deciding, next, [{ type: action, player: "dev", card: "Jd" }])),
    ).toEqual([
      { at: 0, m: { k: "replacement", action, player: "dev", card: "Jd" } },
      { at: 0, m: { k: "turn", player: "hunter" } },
    ]);
  },
);

it.each(["keep", "reject"] as const)(
  "keeps a fast %s readable through another update",
  (action) => {
    vi.useFakeTimers();
    const root = document.createElement("div");
    root.innerHTML = '<div class="seat" data-p="dev"><div class="av"></div></div>';
    const fx = document.createElement("div");
    const director = new Director(root, fx, new CountPlans(), {
      you: () => null,
      setTurn: vi.fn(),
      setAward: vi.fn(),
      potOf: () => 0,
      handName: () => "",
      offset: () => 0,
    });
    const table = view(hand({ game: "celestial", phase: "draw", toAct: "dev" }), { seats: [] });
    try {
      director.prepare(table, table, [{ type: "face-up", player: "dev", card: "Jd" }]);
      director.play();
      expect(fx.textContent).toBe("J♦Face up");
      vi.advanceTimersByTime(200);
      director.prepare(table, table, [{ type: action, player: "dev", card: "Jd" }]);
      director.play();
      director.prepare(table, table, []);
      director.play();
      vi.advanceTimersByTime(1300);
      expect(fx.textContent).toBe(action === "keep" ? "J♦Kept" : "J♦Rejected");
      vi.advanceTimersByTime(500);
      expect(fx.textContent).toBe("");
    } finally {
      director.destroy();
      vi.useRealTimers();
    }
  },
);

it("never recreates a call badge after the chips have gone into the pot", () => {
  vi.useFakeTimers();
  const root = document.createElement("div");
  root.innerHTML =
    '<div class="pot"><span class="fig"></span></div><div class="plate"><i class="av"></i></div><span class="bet off" data-p="hunter"></span>';
  const fx = document.createElement("div");
  const director = new Director(root, fx, new CountPlans(), {
    you: () => "hunter",
    setTurn: vi.fn(),
    setAward: vi.fn(),
    potOf: () => 0,
    handName: () => "",
    offset: () => 0,
  });
  const prev = view(hand({ toAct: "hunter", street: "Preflop", boards: [], currentBet: 500 }), {
    seats: [],
  });
  const next = view(hand({ toAct: "dev" }), { seats: [] });
  try {
    director.prepare(prev, next, [
      { type: "call", player: "hunter", amount: 500, allIn: false },
      { type: "board", board: 0, street: "Flop", cards: ["Ks", "9h", "4s"] },
      { type: "street", street: "Flop" },
    ]);
    director.play();
    expect(fx.querySelector(".say")?.textContent).toBe("Call");
    expect(fx.querySelector(".ghost")).toBeTruthy();
    vi.advanceTimersByTime(500);
    expect(fx.querySelector(".say[data-bet]")).toBeNull();
    expect(fx.querySelector(".ghost")).toBeNull();
  } finally {
    director.destroy();
    vi.useRealTimers();
  }
});

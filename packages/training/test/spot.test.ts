import { describe, expect, test } from "bun:test";
import { cards } from "@home-game/dealer";
import {
  actAmounts,
  blindsAt,
  diffSpots,
  firstToActPostflop,
  firstToActPreflop,
  inPosition,
  money,
  nextProblem,
  type Position,
  playSpot,
  postflopOrder,
  preflopOrder,
  type Spot,
  type SpotAt,
  seatsFor,
  sizeToAmount,
  sizeWords,
  twistProblem,
  vary,
  whyIllegal,
} from "../src/spot";

const jackTen: Spot = {
  id: "test.jt",
  hero: "HJ",
  cards: "Jd Td",
  villains: { BB: { type: "station", notes: "Calls.", tendencies: ["calls-any-size"] } },
  line: {
    pre: "HJ raise 10, BB call",
    flop: { cards: "Qs 9h 2c", acts: "BB check, HJ bet 14, BB call" },
    turn: { card: "3d", acts: "BB check" },
  },
};
const spot = (line: Spot["line"], more: Partial<Spot> = {}): SpotAt => ({
  spot: { ...jackTen, line, ...more },
});
const why = (at: SpotAt): string => {
  try {
    playSpot(at);
  } catch (error) {
    return (error as Error).message;
  }
  return "it dealt";
};

describe("seats", () => {
  test("every size has its button and big blind, and as many seats as players", () => {
    for (let n = 2; n <= 9; n++) {
      const seats = seatsFor(n);
      expect(seats).toHaveLength(n);
      expect(new Set(seats).size).toBe(n);
      expect(seats[0]).toBe("BTN");
      expect(seats).toContain("BB");
      expect(preflopOrder(n).at(-1)).toBe("BB");
      expect(postflopOrder(n).at(-1)).toBe("BTN");
    }
    expect(() => seatsFor(10)).toThrow("2 to 9");
  });

  test("the orders are the dealer's own", () => {
    for (let n = 2; n <= 9; n++) {
      const [first, second] = preflopOrder(n) as [Position, Position];
      const deals = playSpot({
        spot: {
          id: "test.order",
          players: n,
          hero: first,
          cards: "Ah Ad",
          villains: {},
          line: { pre: "" },
        },
      });
      expect(deals.toAct).toBe(firstToActPreflop(n));
      // Everyone calls, so everyone is there to act on the flop, in order.
      const pre = preflopOrder(n)
        .map((p) => (p === "BB" ? "BB check" : `${p} call`))
        .join(", ");
      const order = postflopOrder(n);
      for (let k = 0; k < n; k++) {
        const acts = order
          .slice(0, k)
          .map((p) => `${p} check`)
          .join(", ");
        const flop = playSpot({
          spot: {
            id: "test.order",
            players: n,
            hero: second,
            cards: "Ah Ad",
            villains: {},
            line: { pre, flop: { cards: "Ks 8d 3c", acts } },
          },
        });
        expect(flop.toAct).toBe(order[k] as Position);
      }
      expect(order[0]).toBe(firstToActPostflop(n));
    }
  });

  test("position is who acts last after the flop, and heads-up the button posts small", () => {
    expect(inPosition("BTN", "BB")).toBe(true);
    expect(inPosition("SB", "BB")).toBe(false);
    expect(inPosition("CO", "HJ")).toBe(true);
    expect(inPosition("BB", "UTG")).toBe(false);
    expect(blindsAt(2)).toEqual({ small: "BTN", big: "BB" });
    expect(blindsAt(6)).toEqual({ small: "SB", big: "BB" });
  });
});

describe("playing a spot", () => {
  test("pots, stacks and history are the dealer's", () => {
    const p = playSpot({ spot: jackTen });
    expect(p.street).toBe("turn");
    expect(p.heroToAct).toBe(true);
    expect(p.pot).toBe(49);
    expect(p.toCall).toBe(0);
    expect(p.price).toBeNull();
    expect(p.stacks.HJ).toBe(176);
    expect(p.stacks.BB).toBe(176);
    expect(p.effective).toBe(176);
    expect(p.spr).toBeCloseTo(176 / 49, 6);
    expect(p.live.sort()).toEqual(["BB", "HJ"]);
    expect(p.board).toEqual(cards("Qs 9h 2c 3d"));
    expect(p.heroCards).toEqual(cards("Jd Td"));
    expect(p.history.map((h) => h.lines.join(" · "))).toEqual([
      "You raise to $10 · BB calls · pot $21",
      "BB checks · You bet $14 (two-thirds pot) · BB calls · pot $49",
      "BB checks · pot $49",
    ]);
    expect(p.history.map((h) => h.cards.join(" "))).toEqual(["", "Qs 9h 2c", "3d"]);
    expect(p.history.map((h) => h.pot)).toEqual([21, 49, 49]);
  });

  test("`at` stops anywhere in the line", () => {
    const at = (street: "pre" | "flop" | "turn", acts: number) =>
      playSpot({ spot: jackTen, at: { street, acts } });
    expect(at("pre", 0)).toMatchObject({
      toAct: "HJ",
      heroToAct: true,
      pot: 3,
      toCall: 2,
      spr: null,
    });
    // The line's next act is the big blind's, so everyone between has folded.
    expect(at("pre", 1)).toMatchObject({ toAct: "BB", heroToAct: false, pot: 13, toCall: 8 });
    expect(at("flop", 0)).toMatchObject({ toAct: "BB", pot: 21, effective: 190 });
    const facing = at("flop", 2);
    expect(facing).toMatchObject({ toAct: "BB", pot: 35, toCall: 14 });
    expect(facing.price).toBeCloseTo(14 / 49, 6);
    expect(facing.spr).toBeCloseTo(190 / 21, 6);
    expect(() => at("turn", 2)).toThrow("There are 1");
  });

  test("stopped on the act that ends a street, the next card isn't out and it's nobody's turn", () => {
    const flop = playSpot({ spot: jackTen, at: { street: "flop", acts: 3 } });
    expect(flop).toMatchObject({
      closed: true,
      street: "flop",
      toAct: null,
      heroToAct: false,
      toCall: 0,
      pot: 49,
      effective: 190,
      board: ["Qs", "9h", "2c"],
      stacks: { HJ: 176, BB: 176 },
    });
    expect(flop.view.hand).toMatchObject({ toAct: null, options: null, pot: 4900, potTotal: 4900 });
    expect(flop.history.map((h) => h.pot)).toEqual([21, 49]);
    expect(JSON.stringify(flop)).not.toContain('"street":"turn"');
    // Before the flop, whoever nobody wrote down folds first.
    const pre = playSpot({
      spot: { ...jackTen, line: { ...jackTen.line, pre: "HJ raise 10, CO call, BB call" } },
      at: { street: "pre", acts: 3 },
    });
    expect(pre).toMatchObject({ closed: true, street: "pre", pot: 31, board: [], spr: null });
    // With no more line written, too.
    const { turn: _, ...line } = jackTen.line;
    expect(playSpot({ spot: { ...jackTen, line }, at: { street: "flop", acts: 3 } }).closed).toBe(
      true,
    );
  });

  test("all in and called stops before anybody shows, with what nobody can match handed back", () => {
    const line = {
      pre: "HJ raise 10, BB call",
      flop: { cards: "Qs 9h 2c", acts: "BB check, HJ allin, BB call" },
    };
    const p = playSpot({
      spot: { ...jackTen, line, villains: { BB: { type: "station", stack: 90 } } },
      at: { street: "flop", acts: 3 },
    });
    expect(p).toMatchObject({
      closed: true,
      pot: 181,
      stacks: { HJ: 110, BB: 0 },
      live: ["BB", "HJ"],
    });
    expect(p.view.hand?.seats.every((seat) => seat.shown === null)).toBe(true);
    expect(p.frames.at(-1)?.events.map((e) => e.type)).toEqual(["call", "return"]);
    const river = {
      ...line,
      flop: { cards: "Qs 9h 2c", acts: "BB check, HJ check" },
      turn: { card: "3d", acts: "BB check, HJ check" },
      river: { card: "4d", acts: "BB check, HJ check" },
    };
    expect(() =>
      playSpot({ spot: { ...jackTen, line: river }, at: { street: "river", acts: 2 } }),
    ).toThrow("river betting is finished");
  });

  test("a bomb pot: everyone antes, no preflop, one board", () => {
    const bomb: Spot = {
      id: "test.bomb",
      players: 4,
      bombPot: 10,
      hero: "BTN",
      cards: "Jd Td",
      villains: { SB: { type: "rec" } },
      line: { pre: "", flop: { cards: "Qs 9h 2c", acts: "SB check, BB check, CO check" } },
    };
    const p = playSpot({ spot: bomb });
    expect(p).toMatchObject({
      street: "flop",
      heroToAct: true,
      pot: 40,
      effective: 190,
      spr: 4.75,
    });
    expect(p.view.hand).toMatchObject({ modifiers: ["bomb-pot"], boards: [["Qs", "9h", "2c"]] });
    expect(p.history[0]?.lines).toEqual(["Everyone antes $10", "pot $40"]);
    expect(sizeToAmount(p, 0.5)).toBe(20);
    expect(why({ spot: { ...bomb, line: { ...bomb.line, pre: "CO call" } } })).toContain(
      "no betting before the flop",
    );
    expect(why({ spot: { ...bomb, line: { pre: "" } } })).toContain("starts on the flop");
    expect(diffSpots({ spot: bomb }, { spot: { ...bomb, bombPot: 5 } })[0]?.field).toBe("blinds");
  });

  test("a frame for each act, from before the deal, with the table as you see it", () => {
    const p = playSpot({ spot: jackTen });
    expect(p.frames[0]?.view.hand).toBeNull();
    expect(p.frames[1]?.view.hand?.you?.cards).toEqual(cards("Jd Td"));
    expect(p.frames.filter((f) => f.act).map((f) => f.text)).toEqual([
      "UTG folds",
      "You raise to $10",
      "CO folds",
      "BTN folds",
      "SB folds",
      "BB calls",
      "BB checks",
      "You bet $14 (two-thirds pot)",
      "BB calls",
      "BB checks",
    ]);
    expect(p.frames.filter((f) => f.act && f.auto)).toHaveLength(4);
    expect(p.frames.at(-1)?.view).toEqual(p.view);
    expect(p.view.hand?.options?.kind).toBe("bet");
    expect(p.view.deadline).toBeNull();
    expect(p.view.buttonSeat).toBe(0);
    expect(p.view.seats.map((s) => s?.player)).toEqual([
      "seat:BTN",
      "seat:SB",
      "seat:BB",
      "seat:UTG",
      "you",
      "seat:CO",
    ]);
    expect(p.players["seat:BB"]).toMatchObject({ displayName: "Station · BB", type: "station" });
    expect(p.players["seat:CO"]).toMatchObject({ displayName: "CO", type: "unknown" });
    expect(p.players.you).toMatchObject({ displayName: "You", hero: true });
  });

  test("nobody else's cards are anywhere in what comes out", () => {
    const three: Spot = {
      id: "test.three",
      hero: "BTN",
      cards: "Ah Kh",
      villains: { UTG: { type: "nit" } },
      line: {
        pre: "UTG raise 10, HJ call, BTN call, BB call",
        flop: { cards: "Kd 8s 3c", acts: "BB check, UTG bet 25, HJ allin" },
      },
    };
    for (const s of [jackTen, three]) {
      const p = playSpot({ spot: s });
      const known = new Set([...p.heroCards, ...p.board]);
      const text = JSON.stringify(p);
      for (const [, card = ""] of text.matchAll(/"([2-9TJQKA][shdc])"/g))
        expect(known).toContain(card);
      for (const f of p.frames) {
        expect(f.view.hand?.seats.every((x) => x.shown === null) ?? true).toBe(true);
        expect(f.events.some((e) => e.type === "show")).toBe(false);
      }
    }
  });

  test("the same spot always comes out the same", () => {
    expect(JSON.stringify(playSpot({ spot: jackTen }))).toBe(
      JSON.stringify(playSpot({ spot: jackTen })),
    );
  });

  test("everyone skipped before the flop folds; the big blind checks its option", () => {
    const limped = playSpot(
      spot({ pre: "HJ call, SB call", flop: { cards: "Qs 9h 2c", acts: "SB check, BB check" } }),
    );
    expect(limped.pot).toBe(6);
    expect(limped.live.sort()).toEqual(["BB", "HJ", "SB"]);
    expect(limped.history[0]?.lines).toEqual(["You limp", "SB completes", "pot $6"]);
    expect(playSpot(spot({ pre: "" }, { hero: "BTN", villains: {} })).history[0]?.lines).toEqual([
      "Folds to you",
      "pot $3",
    ]);
  });

  test("when you've acted, a preflop line stops at the first villain you named", () => {
    expect(playSpot(spot({ pre: "HJ raise 10" })).toAct).toBe("BB");
    expect(playSpot(spot({ pre: "HJ raise 10" }, { villains: {} })).toAct).toBe("CO");
    expect(playSpot(spot({ pre: "HJ raise 10, BB raise 40" }))).toMatchObject({
      toAct: "HJ",
      heroToAct: true,
      toCall: 30,
      pot: 51,
    });
  });

  test("straddles, short stacks and all-ins", () => {
    const straddled = playSpot(spot({ pre: "UTG straddle, HJ raise 16" }, { villains: {} }));
    expect(straddled.history[0]?.lines).toEqual([
      "UTG straddles to $4",
      "You raise to $16",
      "pot $23",
    ]);
    const defending = playSpot(
      spot({ pre: "UTG straddle, CO raise 16" }, { hero: "UTG", villains: {} }),
    );
    expect(defending).toMatchObject({ heroToAct: true, toCall: 12 });

    const covered = playSpot(
      spot(
        { pre: "HJ raise 10, BB call", flop: { cards: "Qs 9h 2c", acts: "BB check, HJ allin" } },
        { hero: "BB", stack: 50, villains: { HJ: { type: "maniac", stack: 300 } } },
      ),
    );
    // He put in $290, but you can only play for your $40.
    expect(covered).toMatchObject({ toCall: 40, effective: 40, pot: 311, uncalled: 250 });
    expect(covered.price).toBeCloseTo(40 / (21 + 40 + 40), 6);
    expect(actAmounts(covered, act([["call", "best"]]))[0]?.label).toBe("Call $40");
  });

  test("a line that couldn't happen says where and why", () => {
    const flop = { cards: "Qs 9h 2c", acts: "" };
    const cases: [SpotAt, string][] = [
      [
        spot({ pre: "HJ raise 10, BB check" }),
        'test.jt, pre, "BB check": BB can\'t check: facing $10',
      ],
      [spot({ pre: "HJ raise 3" }), "the smallest raise here is $4"],
      [spot({ pre: "HJ raise 500" }), "you have only $200: write allin"],
      [spot({ pre: "HJ bet 10" }), "you can't bet: facing $2"],
      [spot({ pre: "BTN raise 10, HJ call" }), "HJ acts before BTN"],
      [spot({ pre: "BTN raise 10" }), "it's your turn (HJ)"],
      [
        spot({ pre: "HJ raise 10, LJ call" }),
        "nobody sits in LJ: 6-handed the seats are BTN SB BB UTG HJ CO",
      ],
      [spot({ pre: "HJ raise 10, BB call" }), "add the flop, or stop before it"],
      [
        spot({
          pre: "HJ raise 10, CO fold, BB call",
          flop: { ...flop, acts: "BB check, CO bet 9" },
        }),
        "CO has already folded",
      ],
      [spot({ pre: "HJ raise 10, BB fold" }), "everyone but HJ has folded"],
      [spot({ pre: "HJ allin, BB call" }), "nothing to decide"],
      [spot({ pre: "HJ limp" }), '"limp" isn\'t an act'],
      [spot({ pre: "HJ raise" }), "needs their total for the street in dollars"],
      [spot({ pre: "HJ call 2" }), "takes no amount"],
      [spot({ pre: "HJ straddle" }), "only UTG can straddle here"],
      [
        spot({ pre: "HJ raise 10, BB call", flop: { ...flop, acts: "HJ bet 10" } }),
        "it's BB's turn, not HJ's",
      ],
      [
        spot({ pre: "HJ raise 10, BB call", flop: { ...flop, acts: "BB call" } }),
        "nothing for BB to call",
      ],
      [
        spot({ pre: "HJ raise 10, BB call", flop: { ...flop, acts: "BB raise 10" } }),
        "there's no bet to raise",
      ],
      [
        spot({ pre: "HJ raise 10, BB call", flop: { ...flop, acts: "CO check" } }),
        "CO plays the flop but never called",
      ],
      [
        spot({ pre: "HJ raise 10", flop: { ...flop, acts: "BB check" } }),
        "BB plays the flop but never called",
      ],
      [
        spot({
          pre: "HJ raise 10, BB call",
          flop: { ...flop, acts: "BB check" },
          turn: { card: "3d", acts: "" },
        }),
        "it's still HJ's turn on the flop",
      ],
      [
        spot({ pre: "HJ raise 10, BB call", flop: { ...flop, cards: "Qs Jd 2c" } }),
        "Jd is on the flop and in your hand",
      ],
      [
        spot({ pre: "HJ raise 10, BB call", flop: { ...flop, cards: "Qs 9h" } }),
        "the flop should be 3 cards",
      ],
      [
        spot({ pre: "HJ raise 10, BB call", turn: { card: "3d", acts: "" } }),
        "there's a turn but no flop",
      ],
      [spot({ pre: "" }, { cards: "Jd" }), "your cards should be 2 cards"],
      [spot({ pre: "" }, { cards: "Jd 1d" }), "Not a card"],
      [spot({ pre: "" }, { players: 10 }), "2 to 9 players"],
      [spot({ pre: "" }, { villains: { HJ: { type: "nit" } } }), "both you and a villain"],
    ];
    for (const [at, message] of cases) expect(why(at)).toContain(message);
  });
});

type Verdict = "best" | "fine" | "wrong";
type ActName = "fold" | "check" | "call" | "bet" | "raise" | "allin";
const act = (options: [ActName, Verdict, (number | { to: number })?][]) => ({
  id: "q",
  kind: "act" as const,
  think: "choose" as const,
  concepts: [],
  prompt: "Your move.",
  explain: "Because.",
  options: options.map(([name, verdict, size], i) => ({
    id: `o${i}`,
    act: name,
    verdict,
    why: "Why.",
    ...(typeof size === "number" ? { size } : (size ?? {})),
  })),
});

describe("bet sizes", () => {
  test("a bet is a share of the pot, in the dollars people bet, kept legal", () => {
    const p = playSpot({ spot: jackTen });
    expect(sizeToAmount(p, 0.5)).toBe(25);
    expect(sizeToAmount(p, 0.001)).toBe(2);
    expect(sizeToAmount(p, 1)).toBe(50);
    expect(sizeToAmount(p, 0.3)).toBe(15);
    expect(sizeToAmount(p, 0.8)).toBe(40);
    expect(sizeToAmount(p, 2.5)).toBe(125);
    expect(sizeToAmount(p, 50)).toBe(176);
    expect(
      actAmounts(
        p,
        act([
          ["check", "wrong"],
          ["bet", "best", 0.5],
          ["allin", "wrong"],
        ]),
      ),
    ).toEqual([
      { id: "o0", act: "check", amount: null, label: "Check", size: "" },
      { id: "o1", act: "bet", amount: 25, label: "Bet $25", size: "half pot" },
      { id: "o2", act: "allin", amount: 176, label: "All in $176", size: "" },
    ]);
  });

  test("two sizes that would round to one bet stay two", () => {
    const labels = actAmounts(
      playSpot({ spot: jackTen }),
      act([
        ["bet", "best", 0.5],
        ["bet", "fine", 0.55],
      ]),
    ).map((a) => a.label);
    expect(labels).toEqual(["Bet $25", "Bet $27"]);
  });

  test("a bet they can't cover says what it's for", () => {
    const short = vary(jackTen, { id: "test.short", villains: { BB: { stack: 86 } } });
    const p = playSpot({ spot: short });
    expect(p.stacks.BB).toBe(62);
    const labels = actAmounts(
      p,
      act([
        ["bet", "fine", 0.5],
        ["bet", "fine", 1.5],
        ["allin", "best"],
      ]),
    ).map((a) => a.label);
    expect(labels).toEqual(["Bet $25", "All in: $62 plays", "All in: $62 plays"]);
  });

  test("a raise calls first, then adds the share", () => {
    const p = playSpot(
      spot({ pre: "HJ raise 10, BB call", flop: { cards: "Qs 9h 2c", acts: "BB bet 20" } }),
    );
    expect(p.pot).toBe(41);
    // Call 20 for a 61 pot, then the pot on top.
    expect(sizeToAmount(p, 1)).toBe(80);
    expect(
      actAmounts(
        p,
        act([
          ["call", "best"],
          ["raise", "fine", 1],
          ["raise", "fine", { to: 60 }],
        ]),
      ),
    ).toMatchObject([
      { amount: 20, label: "Call $20" },
      { amount: 80, label: "Raise to $80", size: "pot" },
      { amount: 60, label: "Raise to $60", size: "" },
    ]);
    expect(whyIllegal(p, "check")).toContain("$20");
    expect(whyIllegal(p, "bet")).toContain("only raise");
    expect(whyIllegal(p, "raise")).toBeNull();
    expect(() =>
      sizeToAmount(playSpot({ spot: jackTen, at: { street: "flop", acts: 0 } }), 1),
    ).toThrow("isn't your turn");
  });

  test("money in words", () => {
    expect([10, 2.5, 1200, -119].map(money)).toEqual(["$10", "$2.50", "$1,200", "−$119"]);
  });

  test("shares in words", () => {
    expect([0.25, 0.33, 0.5, 0.66, 0.75, 1, 1.5, 2].map(sizeWords)).toEqual([
      "quarter pot",
      "a third of the pot",
      "half pot",
      "two-thirds pot",
      "three-quarters pot",
      "pot",
      "one and a half times pot",
      "twice the pot",
    ]);
    expect(sizeWords(0.4)).toBe("40% pot");
    expect(sizeWords(1.25)).toBe("1.3x pot");
  });
});

describe("what-ifs", () => {
  const from = { spot: jackTen };
  const id = "test.other";
  test("vary changes what it's told and nothing else, and leaves the first spot alone", () => {
    const before = structuredClone(jackTen);
    const nit = vary(jackTen, { id, villains: { BB: { type: "nit" } } });
    // A new person doesn't inherit the old one's habits.
    expect(nit.villains.BB).toEqual({ type: "nit" });
    expect({ ...nit, id: jackTen.id, villains: jackTen.villains }).toEqual(jackTen);
    expect(vary(jackTen, { id, villains: { BB: { stack: 90 } } }).villains.BB).toMatchObject({
      type: "station",
      stack: 90,
      notes: "Calls.",
    });
    expect(vary(jackTen, { id, villains: { BB: undefined } }).villains).toEqual({});
    expect(vary(jackTen, { id, line: { flop: null } }).line).toEqual({ pre: jackTen.line.pre });
    expect(
      vary(jackTen, { id, line: { turn: { card: "8h", acts: "BB check" } } }).line.turn?.card,
    ).toBe("8h");
    expect(vary(jackTen, { id, hero: "BB", villains: { HJ: { type: "reg" } } }).villains).toEqual({
      HJ: { type: "reg" },
    });
    expect(jackTen).toEqual(before);
  });

  test("each kind of twist passes when only that changed", () => {
    const flop = { cards: "Qs 9h 2c", acts: "BB check, HJ bet 14, BB call" };
    const cases = {
      cards: vary(jackTen, { id, cards: "6h 5h" }),
      depth: vary(jackTen, { id, stack: 400 }),
      player: vary(jackTen, { id, villains: { BB: { type: "nit" } } }),
      board: vary(jackTen, { id, line: { turn: { card: "8h", acts: "BB check" } } }),
      size: vary(jackTen, { id, line: { flop: { ...flop, acts: "BB check, HJ bet 7, BB call" } } }),
      action: vary(jackTen, { id, line: { turn: { card: "3d", acts: "BB bet 30" } } }),
      position: vary(jackTen, {
        id,
        hero: "BB",
        villains: { HJ: { type: "station", notes: "Calls.", tendencies: ["calls-any-size"] } },
        line: { turn: { card: "3d", acts: "" } },
      }),
      players: vary(jackTen, {
        id,
        line: {
          pre: "HJ raise 10, BTN call, BB call",
          flop: { ...flop, acts: "BB check, HJ bet 14, BTN fold, BB call" },
        },
      }),
    } as const;
    for (const [changes, to] of Object.entries(cases)) {
      const kind = changes as keyof typeof cases;
      expect([kind, twistProblem(from, { spot: to }, kind)]).toEqual([kind, null]);
      expect(playSpot({ spot: to }).view.hand).not.toBeNull();
      const other = kind === "cards" ? "depth" : "cards";
      expect(twistProblem(from, { spot: to }, other)).toContain("also changes");
    }
  });

  test("the next street of the same hand, and nothing else", () => {
    const flop = { spot: jackTen, at: { street: "flop", acts: 1 } } as const;
    expect(nextProblem(flop, from)).toBeNull();
    // Another id, with more of the line written.
    const { turn: _, ...line } = jackTen.line;
    const short = {
      ...jackTen,
      id,
      line: { ...line, flop: { cards: "Qs 9h 2c", acts: "BB check" } },
    };
    expect(nextProblem({ spot: short }, from)).toBeNull();
    expect(nextProblem(from, flop)).toContain("doesn't get to a later street");
    const bigger = vary(jackTen, {
      id,
      line: { flop: { cards: "Qs 9h 2c", acts: "BB bet 14, HJ call" } },
    });
    expect(nextProblem(flop, { spot: bigger })).toContain("the hand so far isn't the same");
    const richer = { spot: vary(jackTen, { id, stack: 400 }) };
    expect(nextProblem(flop, richer)).toContain("isn't the same");
  });

  test("a twist that changes two things, or none, is caught", () => {
    const both = { spot: vary(jackTen, { id, cards: "6h 5h", stack: 400 }) };
    expect(twistProblem(from, both, "cards")).toContain("stacks: $200 → $400");
    expect(twistProblem(from, from, "cards")).toContain("the same as the spot");
    expect(twistProblem(from, from, "action")).toContain("nobody does anything different");
    expect(twistProblem(from, from, "players")).toContain("the same people are in");
    // The order cards are written in isn't a change.
    expect(diffSpots(from, { spot: { ...jackTen, cards: "Td Jd" } })).toEqual([]);
    // Stopping earlier hides the difference; stopping later is the action changing.
    const flop = { street: "flop", acts: 1 } as const;
    const otherTurn = vary(jackTen, { id, line: { turn: { card: "8h", acts: "BB check" } } });
    expect(diffSpots({ ...from, at: flop }, { spot: otherTurn, at: flop })).toEqual([]);
    expect(twistProblem({ ...from, at: flop }, from, "action")).toBeNull();
  });
});

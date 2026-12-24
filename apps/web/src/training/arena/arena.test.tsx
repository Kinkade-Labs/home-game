import type { LogEvent, TableView } from "@home-game/dealer";
import type { ArenaBot, ArenaRange, ArenaReveal } from "@home-game/protocol";
import { screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { get, post } from "../../api";
import type { TableData } from "../../table/use-table";
import { content } from "../fixture";
import { browser, show } from "../testing";
import type { ArenaPanelProps, ArenaView } from "./hook";
import { findingsOf, suggest } from "./lessons";
import {
  couldBe,
  flowsOf,
  gaveAway,
  netOf,
  numbersOf,
  shortHanded,
  turnedOver,
  turnedText,
  usualAt,
} from "./numbers";
import ArenaSetupPage from "./setup";
import { PRESETS, seat, seated, toggleTendency, toSetup } from "./setup-model";
import { actText, foldedOn, resultText, storiesOf, worthAsking } from "./story";
import ArenaTable from "./table";
import { betsLeft, betsText, boardText, coverOf, factsOf, preKind } from "./think";
import { holding } from "./words";

vi.mock("../../me", () => ({ useMe: () => ({ me: { username: "ann", avatar: "fox" } }) }));
vi.mock("../../api", () => ({ get: vi.fn(), post: vi.fn() }));
// The panels sit in their own shell at the table; here `show` is the shell.
vi.mock("../shell", () => ({ TrainingShell: ({ children }: { children: unknown }) => children }));

// The grid is 169 buttons, and jsdom takes its time over them.
vi.setConfig({ testTimeout: 20_000 });

const RUDY = "bot:rudy";
const WALT = "bot:walt";

/** Hand 1: Rudy limps, you raise to $10, he calls; you bet twice, he calls; he calls the river too. */
const PAID: LogEvent[] = [
  {
    type: "hand-start",
    hand: 1,
    game: "nlhe",
    button: "ann",
    players: ["ann", WALT, RUDY].map((player) => ({ player, stack: 20_000 })),
    boards: 1,
    modifiers: [],
  },
  { type: "post", player: WALT, blind: "small", amount: 100, allIn: false },
  { type: "post", player: RUDY, blind: "big", amount: 200, allIn: false },
  { type: "street", street: "Preflop" },
  { type: "raise", player: "ann", to: 1000, allIn: false },
  { type: "fold", player: WALT },
  { type: "call", player: RUDY, amount: 800, allIn: false },
  { type: "board", board: 0, street: "Flop", cards: ["Kh", "8d", "3c"] },
  { type: "street", street: "Flop" },
  { type: "check", player: RUDY },
  { type: "bet", player: "ann", to: 1050, allIn: false },
  { type: "call", player: RUDY, amount: 1050, allIn: false },
  { type: "board", board: 0, street: "Turn", cards: ["2s"] },
  { type: "street", street: "Turn" },
  { type: "check", player: RUDY },
  { type: "check", player: "ann" },
  { type: "board", board: 0, street: "River", cards: ["Jd"] },
  { type: "street", street: "River" },
  { type: "check", player: RUDY },
  { type: "bet", player: "ann", to: 3000, allIn: false },
  { type: "call", player: RUDY, amount: 3000, allIn: false },
  {
    type: "show",
    player: "ann",
    cards: ["Ks", "Qs"],
    hands: [{ board: 0, way: "high", name: "Pair" }],
  },
  {
    type: "show",
    player: RUDY,
    cards: ["8h", "7h"],
    hands: [{ board: 0, way: "high", name: "Pair" }],
  },
  {
    type: "award",
    player: "ann",
    amount: 10_200,
    pot: 0,
    board: 0,
    way: "high",
    hand: "Pair of kings",
  },
  { type: "hand-end", hand: 1, stacks: { ann: 25_150, [WALT]: 19_900, [RUDY]: 14_950 } },
];
/** Hand 2, being played: Walt opens to $8 and Rudy folds; the flop comes and Walt bets $10. */
const LIVE: LogEvent[] = [
  {
    type: "hand-start",
    hand: 2,
    game: "nlhe",
    button: WALT,
    players: ["ann", WALT, RUDY].map((player) => ({ player, stack: 20_000 })),
    boards: 1,
    modifiers: [],
  },
  { type: "post", player: RUDY, blind: "small", amount: 100, allIn: false },
  { type: "post", player: "ann", blind: "big", amount: 200, allIn: false },
  { type: "street", street: "Preflop" },
  { type: "raise", player: WALT, to: 800, allIn: false },
  { type: "fold", player: RUDY },
  { type: "call", player: "ann", amount: 600, allIn: false },
  { type: "board", board: 0, street: "Flop", cards: ["Jh", "Th", "4c"] },
  { type: "street", street: "Flop" },
  { type: "check", player: "ann" },
  { type: "bet", player: WALT, to: 1000, allIn: false },
];

const seatIn = (id: string, stack: number, committed = 0, folded = false) => ({
  id,
  stack,
  committed,
  folded,
  allIn: false,
  cardCount: 2,
  shown: null,
  faceUp: [],
  drew: null,
});
const view = {
  handNumber: 2,
  betweenHands: false,
  paused: false,
  settings: { stakes: { smallBlind: 100, bigBlind: 200 } },
  seats: [
    { player: "ann", stack: 19_200 },
    { player: WALT, stack: 18_200 },
    { player: RUDY, stack: 19_900 },
  ],
  hand: {
    number: 2,
    phase: "bet",
    currentBet: 1000,
    potTotal: 2700,
    boards: [["Jh", "Th", "4c"]],
    you: { id: "ann", cards: ["Ah", "Jc"] },
    seats: [seatIn(RUDY, 19_900, 0, true), seatIn("ann", 19_200), seatIn(WALT, 18_200, 1000)],
    options: {
      kind: "bet",
      player: "ann",
      canCheck: false,
      toCall: 1000,
      canRaise: true,
      minTo: 2000,
      maxTo: 19_200,
      opening: false,
      allInTo: 19_200,
    },
  },
} as unknown as TableView;

const LOG = [...PAID, ...LIVE];
const [paid, live] = storiesOf(LOG) as [
  ReturnType<typeof storiesOf>[0],
  ReturnType<typeof storiesOf>[0],
];

const data: TableData = {
  you: "ann",
  view,
  players: Object.fromEntries(
    [
      ["ann", "Ann", "fox"],
      [RUDY, "Rudy", "robot"],
      [WALT, "Walt", "ghost"],
    ].map(([id, name, avatar]) => [
      id,
      { username: id, displayName: name, name, venmo: "", avatar },
    ]),
  ) as unknown as TableData["players"],
  log: LOG.map((event, i) => ({ seq: i + 1, at: i, event })),
  chat: [],
  mine: { 1: [{ type: "hole", hand: 1, cards: ["Ks", "Qs"] }] },
  offset: 0,
};
const bot = (over: Partial<ArenaBot>): ArenaBot => ({
  player: RUDY,
  name: "Rudy",
  type: "station",
  tendencies: [],
  guess: null,
  ...over,
});

function panel(
  v: ArenaView,
  bots = [bot({}), bot({ player: WALT, name: "Walt", type: "nit" })],
  table = "practice-abcdefgh",
) {
  const props: ArenaPanelProps = {
    table,
    name: "Friday $1/$2",
    data,
    bots,
    stack: 100,
    phone: true,
    view: v,
    onView: vi.fn(),
    onClose: vi.fn(),
    onTold: vi.fn(),
  };
  return { ...show(<ArenaTable {...props} />), props };
}

beforeEach(() => {
  browser();
  localStorage.clear();
});
afterEach(() => {
  vi.mocked(get).mockReset();
  vi.mocked(post).mockReset();
});

describe("a hand's story", () => {
  it("tells each street with what went into what", () => {
    expect(paid.streets.map((s) => [s.street, s.pot])).toEqual([
      ["pre", 300],
      ["flop", 2100],
      ["turn", 4200],
      ["river", 4200],
    ]);
    const flop = paid.streets[1]?.acts.map((a) => actText(a));
    expect(flop).toEqual(["checks", "bets $10.50 (half pot)", "calls $10.50"]);
    expect(paid.net).toEqual({ ann: 5150, [WALT]: -100, [RUDY]: -5050 });
    expect(foldedOn(paid, WALT)).toBe("pre");
  });

  it("asks only about people who chose to play", () => {
    expect(worthAsking(paid, "ann")).toEqual([RUDY]);
  });

  it("says how it came out", () => {
    expect(resultText(paid, "ann", () => "Rudy")).toBe("You won $51.50.");
  });
});

describe("a session's numbers", () => {
  it("counts what each of them chose, in finished hands", () => {
    expect(numbersOf([paid, live], "ann")).toEqual({
      hands: 1,
      vpip: 1,
      pfr: 1,
      limps: 0,
      bets: 2,
      calls: 0,
      around: 3,
    });
    expect(numbersOf([paid], RUDY)).toMatchObject({ vpip: 1, pfr: 0, bets: 0, calls: 2 });
    expect(numbersOf([paid], WALT)).toMatchObject({ hands: 1, vpip: 0 });
  });

  it("splits your result between the people it came from", () => {
    const flows = flowsOf([paid], "ann");
    expect(netOf([paid], "ann")).toBe(5150);
    expect(flows[RUDY]).toBeCloseTo(5050);
    expect(flows[WALT]).toBeCloseTo(100);
  });

  it("narrows where a number could be as hands go by", () => {
    const width = ([a, b]: [number, number]) => b - a;
    expect(width(couldBe(3, 10))).toBeGreaterThan(width(couldBe(30, 100)));
    const [from, to] = couldBe(0, 12);
    expect(from).toBe(0);
    expect(to).toBeGreaterThan(5);
    expect(couldBe(0, 0)).toEqual([0, 100]);
  });

  it("doesn't hold two or three people up against a full table's numbers", () => {
    const few = numbersOf([paid], RUDY);
    expect(shortHanded(few)).toBe(true);
    expect(usualAt("reg", "vpip", few)).toBeNull();
    expect(usualAt("reg", "aggression", few)).not.toBeNull();
    expect(usualAt("reg", "vpip", { ...few, around: 6 })).not.toBeNull();
    // Heads-up, 40% isn't what gives a station away.
    const often = { ...few, hands: 20, vpip: 9, around: 2 };
    expect(gaveAway("station", null, often, []).join()).not.toMatch(/Put money in/);
    expect(gaveAway("station", null, { ...often, around: 6 }, []).join()).toMatch(/Put money in/);
  });

  it("remembers what they turned over, and with what they called", () => {
    const [shown] = turnedOver([paid, live], RUDY);
    expect(shown).toMatchObject({ hand: 1, thin: true, air: false, did: "call", street: "river" });
    expect(turnedText(shown as NonNullable<typeof shown>)).toBe(
      "Called on the river with third pair, seven kicker.",
    );
    expect(gaveAway("station", "rec", numbersOf([paid], RUDY), [shown as never])).toEqual([
      "Hand 1: called on the river with third pair, seven kicker.",
      expect.stringMatching(/To tell a station from a rec, watch/),
    ]);
  });

  it("puts the article where a sentence needs one", () => {
    expect(holding("five-high straight")).toBe("a five-high straight");
    expect(holding("ace-high straight")).toBe("an ace-high straight");
    expect(holding("overpair, pocket kings")).toBe("an overpair, pocket kings");
    expect(holding("top pair, six kicker")).toBe("top pair, six kicker");
    expect(holding("ace high")).toBe("ace high");
    expect(holding("the nut flush")).toBe("the nut flush");
  });
});

describe("the facts of a decision", () => {
  it("works out the price, the pot and what's behind", () => {
    const f = factsOf(view, live, "ann");
    // $10 to win $27: 10 / 37.
    expect(f).toMatchObject({ pot: 2700, toCall: 1000, potThen: 3700, focus: WALT, after: [] });
    expect(f?.price).toBeCloseTo(10 / 37);
    expect(f?.behind).toBe(18_200);
    expect(f?.have).toMatch(/top pair, top kicker/);
    expect(f?.rivals).toHaveLength(1);
    // $30 into $27 has to work 30/57 of the time; they call $20 to win $57.
    expect(f?.sizes[0]).toMatchObject({ to: 3000 });
    expect(f?.sizes[0]?.folds).toBeCloseTo(30 / 57);
    expect(f?.sizes[0]?.asks).toBeCloseTo(20 / 77);
  });

  it("leaves out chips nobody can call", () => {
    const short = structuredClone(view) as TableView;
    const h = short.hand as NonNullable<TableView["hand"]>;
    const me = h.seats.find((s) => s.id === "ann") as (typeof h.seats)[0];
    me.stack = 400;
    Object.assign(h.options as object, { toCall: 400, canRaise: false, allInTo: 400 });
    const f = factsOf(short, live, "ann");
    // Walt's $10 is only $4 to you: $17 + $4 in the middle.
    expect(f).toMatchObject({ pot: 2100, toCall: 400, behind: 0, sizes: [] });
  });

  it("counts a stack in pot-sized bets", () => {
    expect(betsLeft(100, 100)).toBeCloseTo(1);
    expect(betsLeft(400, 100)).toBeCloseTo(2);
    expect(betsLeft(1300, 100)).toBeCloseTo(3);
    expect(betsText(400, 100)).toBe("about two pot-sized bets");
    expect(betsText(30, 100)).toBe("less than one pot-sized bet");
    expect(betsText(0, 100)).toBe("nothing left to bet");
  });

  it("reads a board without an opinion", () => {
    expect(boardText(["Jh", "Th", "4c"]).join(" ")).toMatch(/Two hearts: flush draws are possible/);
    expect(boardText(["9h", "8h", "7h"]).join(" ")).toMatch(
      /Three hearts: a flush is possible\. J-T/,
    );
    expect(boardText(["Kh", "8d", "3c", "2s", "2d"]).join(" ")).toMatch(/full house is possible/);
  });

  it("measures what you said against a range", () => {
    expect(["AA", "AKo", "TT", "KQs", "55", "76s", "J4o"].map(preKind)).toEqual([
      "premium",
      "premium",
      "strong",
      "strong",
      "pretty",
      "pretty",
      "rest",
    ]);
    // Six combos of aces and four of 76s.
    const pre = coverOf({ street: "pre", cells: { AA: 1, "76s": 1 }, holds: [] });
    expect(pre.premium).toBeCloseTo(0.6);
    const flop = coverOf({
      street: "flop",
      cells: {},
      holds: [
        { label: "two pair", share: 0.2 },
        { label: "small pair", share: 0.5 },
        { label: "ace-high", share: 0.3 },
      ],
    });
    expect(flop).toEqual({ big: 0.2, small: 0.5, none: 0.3 });
  });
});

describe("lessons after a session", () => {
  const session = (over: Partial<Parameters<typeof findingsOf>[0]> = {}) =>
    findingsOf({
      hands: [paid],
      you: "ann",
      mine: { 1: ["Ks", "Qs"] },
      typeOf: () => "station",
      name: () => "Rudy",
      stack: 100,
      ...over,
    });

  it("finds nothing to say about a hand that went well", () => {
    expect(session().map((f) => f.id)).toEqual(["review"]);
  });

  it("notices a bluff into somebody who calls", () => {
    const lost = structuredClone(paid);
    lost.net = { ann: -5050, [RUDY]: 5150, [WALT]: -100 };
    const [first] = session({ hands: [lost], mine: { 1: ["As", "Qs"] } });
    expect(first).toMatchObject({
      id: "bluff-called",
      lessons: ["players.the-station", "bluffing.who-folds", "bluffing.with-what"],
    });
  });

  it("finds a lesson by its id, then by what it teaches, and never the same one twice", () => {
    const lesson = content.modules[0]?.lessons[0];
    const concept = lesson?.teaches[0] as string;
    const finding = { says: "", lessons: [], concepts: [concept] };
    const all = suggest(
      [
        { id: "a", ...finding },
        { id: "b", ...finding, concepts: ["not-taught"] },
      ],
      content.modules,
      () => false,
    );
    expect(all[0]?.found?.lesson.teaches).toContain(concept);
    expect(all[1]?.found).toBeNull();
  });
});

describe("setting up", () => {
  it("asks the Worker for every preset in a shape it takes", () => {
    for (const { night } of PRESETS) {
      const setup = toSetup(night);
      expect(setup.bots).toHaveLength(setup.seats - 1);
      expect(setup.seats).toBeGreaterThanOrEqual(2);
      expect(setup.seats).toBeLessThanOrEqual(9);
    }
  });

  it("mixes the seats when nobody says who's who, and never gives a mystery a habit", () => {
    const night = {
      ...(PRESETS[0] as (typeof PRESETS)[0]).night,
      seats: seat(["nit", "maniac", "mystery"]),
      showTypes: false,
    };
    const setup = toSetup(night, (x) => [...x].reverse());
    expect(setup.bots.map((b) => b.type)).toEqual(["mystery", "maniac", "nit"]);
    expect(setup.showTypes).toBe(false);
  });

  it("won't hold two habits that can't both be true", () => {
    expect(toggleTendency(["calls-any-size"], "overfolds-to-big-bets")).toEqual([
      "overfolds-to-big-bets",
    ]);
    const three = ["calls-any-size", "slowplays", "gives-up-turns"] as const;
    expect(toggleTendency([...three], "raises-only-the-nuts")).toEqual(three);
  });

  it("fills a chair with two taps and sits down with what's on the table", async () => {
    vi.mocked(post).mockResolvedValue({ id: "practice-abcdefgh" });
    const { user } = show(<ArenaSetupPage />);
    expect(screen.getByRole("button", { name: /Friday/, pressed: true })).toBeInTheDocument();
    await user.click(screen.getAllByRole("button", { name: /empty\. Add somebody/ })[0] as Element);
    await user.click(within(screen.getByRole("dialog")).getByRole("button", { name: /^Whale/ }));
    expect(screen.getByRole("button", { name: /Seat 3: Whale/ })).toBeInTheDocument();
    await user.click(screen.getByRole("radio", { name: /^200/ }));
    await user.click(screen.getByRole("button", { name: "Sit down" }));
    const [path, body] = vi.mocked(post).mock.calls[0] as [string, { arena: { bots: unknown[] } }];
    expect(path).toBe("/api/practice");
    expect(body.arena).toMatchObject({ seats: 7, stack: 200, showTypes: true });
    expect(body.arena.bots[1]).toEqual({ type: "whale" });
  });

  it("picks who you're heads-up against, and remembers the night", async () => {
    vi.mocked(post).mockRejectedValue(new Error("Busy."));
    const { user, unmount } = show(<ArenaSetupPage />);
    await user.click(screen.getByRole("button", { name: /^Heads-up/ }));
    await user.click(screen.getByRole("button", { name: /^Maniac/ }));
    expect(screen.getByText("Heads-up: Maniac")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Sit down" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Busy.");
    vi.mocked(post).mockResolvedValue({ id: "practice-abcdefgh" });
    await user.click(screen.getByRole("button", { name: "Sit down" }));
    unmount();
    show(<ArenaSetupPage />);
    expect(screen.getByText("Heads-up: Maniac")).toBeInTheDocument();
    expect(seated(PRESETS[4]?.night as never)).toHaveLength(1);
  });
});

describe("at the table", () => {
  it("shows who somebody is, their numbers and what they turned over", () => {
    panel({ t: "player", player: RUDY });
    expect(screen.getByText("The calling station")).toBeInTheDocument();
    // Three at the table: only what they do after the flop has a usual number.
    expect(screen.getAllByText(/^Usual for a station/)).toHaveLength(1);
    expect(screen.getByText(/With 3 of you there's no usual number/)).toBeInTheDocument();
    expect(screen.getByText("What that means for you")).toBeInTheDocument();
    expect(screen.getByText(/Called on the river with third pair/)).toBeInTheDocument();
  });

  it("says nothing about a stranger, lets you try types on, and tells you once you've said", async () => {
    const told: ArenaReveal = {
      ...bot({ guess: "nit" }),
      type: "station",
      right: false,
    };
    vi.mocked(post).mockResolvedValue(told);
    const { user, props, baseElement } = panel({ t: "player", player: RUDY }, [
      bot({ type: null }),
    ]);
    expect(screen.queryByText("What that means for you")).toBeNull();
    expect(baseElement.textContent).not.toMatch(/Usual for/);
    await user.click(screen.getByRole("button", { name: "Nit" }));
    expect(screen.getByText(/^Usual for a nit/)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "A nit. Lock it in" }));
    expect(post).toHaveBeenCalledWith("/api/practice/practice-abcdefgh/guess", {
      player: RUDY,
      type: "nit",
    });
    expect(await screen.findByText("Rudy is a station. You said nit.")).toBeInTheDocument();
    expect(props.onTold).toHaveBeenCalledWith([told]);
  });

  const range: ArenaRange = {
    hand: 1,
    player: RUDY,
    type: "station",
    folded: false,
    streets: [
      {
        street: "pre",
        board: [],
        did: [{ did: "call" }],
        combos: 300,
        cells: { "87s": 1, KJo: 1, "55": 1 },
        holds: [],
        kinds: {},
      },
      {
        street: "flop",
        board: ["Kh", "8d", "3c"],
        did: [{ did: "check" }, { did: "call" }],
        combos: 90,
        cells: { "87s": 0.75, "55": 1 },
        holds: [
          { label: "middle pair", share: 0.6, kind: "medium" },
          { label: "small pair", share: 0.4, kind: "medium" },
        ],
        kinds: { "87s": "medium", "55": "medium" },
      },
      {
        street: "river",
        board: ["Kh", "8d", "3c", "2s", "Jd"],
        did: [{ did: "call" }],
        combos: 40,
        cells: { "87s": 0.75 },
        holds: [{ label: "middle pair", share: 1, kind: "medium" }],
        kinds: { "87s": "medium" },
      },
    ],
  };

  it("walks a range down the hand, and keeps what they had for the end", async () => {
    vi.mocked(get).mockResolvedValue(range);
    localStorage.setItem(
      "home-game:arena-reads",
      JSON.stringify({
        table: "practice-abcdefgh",
        reads: [{ hand: 1, street: "flop", player: RUDY, picks: ["small"] }],
      }),
    );
    const { user } = panel({ t: "hand" });
    expect(await screen.findByText(/300 hands, the way a station plays them/)).toBeInTheDocument();
    expect(screen.queryByText(/Rudy had/)).toBeNull();
    await user.click(screen.getByRole("button", { name: "On to the flop" }));
    expect(screen.getByRole("button", { name: "KJo, gone" })).toBeInTheDocument();
    expect(screen.getByText("90 hands left of 300. Hatched ones just went.")).toBeInTheDocument();
    expect(screen.getByText("100%")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "On to the river" }));
    expect(screen.getByText(/Rudy had/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^87s/ })).toHaveAttribute("aria-current", "true");
    expect(screen.getByRole("button", { name: "Back to the game" })).toBeInTheDocument();
  });

  it("never counts more hands after a street than before it", async () => {
    const [pre, flop, river] = range.streets;
    if (!pre || !flop || !river) throw new Error("no streets");
    vi.mocked(get).mockResolvedValue({
      ...range,
      hand: 1,
      player: RUDY,
      streets: [pre, { ...flop, combos: 41 }, { ...river, combos: 47 }],
    });
    // A table of its own: a range already fetched is kept.
    const { user } = panel({ t: "hand" }, undefined, "practice-zzzzzzzz");
    await user.click(await screen.findByRole("button", { name: "On to the flop" }));
    await user.click(screen.getByRole("button", { name: "On to the river" }));
    expect(screen.getByRole("tab", { name: /River/ })).toHaveTextContent("41");
    expect(screen.getByText(/Still about 41 hands/)).toBeInTheDocument();
  });

  it("won't open a stranger's range", () => {
    panel({ t: "hand" }, [bot({ type: null })]);
    expect(get).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Work out Rudy" })).toBeInTheDocument();
  });

  it("asks the four questions with the counting done, and keeps your read", async () => {
    const { user } = panel({ t: "think" });
    for (const q of ["What can they have?", "What am I trying to do?", "So what's my play?"])
      expect(screen.getByRole("heading", { name: q })).toBeInTheDocument();
    expect(screen.getByText("27%")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "A draw" }));
    await user.click(screen.getByRole("button", { name: "Get called by worse" }));
    expect(screen.getByText(/You put Walt on a draw\. You want to get called/)).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem("home-game:arena-reads") ?? "")).toEqual({
      table: "practice-abcdefgh",
      reads: [{ hand: 2, street: "flop", player: WALT, picks: ["draw"] }],
    });
  });

  it("adds the session up", async () => {
    vi.mocked(get).mockResolvedValue({ bots: [] });
    const { user, props } = panel({ t: "session" }, [
      bot({ type: null }),
      bot({ player: WALT, name: "Walt", type: "nit", guess: "nit" }),
    ]);
    expect(screen.getByText("+$51.50")).toBeInTheDocument();
    expect(screen.getByText(/\+26 bb over 1 hand/)).toBeInTheDocument();
    expect(screen.getByText("1 of 1 right")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Just tell me who they are" }));
    await waitFor(() => expect(props.onTold).toHaveBeenCalled());
    await user.click(screen.getByRole("button", { name: "Keep playing" }));
    expect(props.onClose).toHaveBeenCalled();
  });
});

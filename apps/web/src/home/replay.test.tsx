import { handsOf, type LogEvent } from "@home-game/dealer";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { HandReplay } from "./hand-replay";
import { buildReplay, handLine } from "./replay";

const names: Record<string, string> = { hunter: "Hunter", marcus: "Marcus", dev: "Dev" };
const name = (u: string) => names[u] ?? u;

// Dev's real hole cards. The table never logs them (he mucked), so they must never be drawn.
const DEVS_SECRET = ["7c", "2d"];

const log: LogEvent[] = [
  {
    type: "hand-start",
    hand: 107,
    game: "nlhe",
    button: "hunter",
    players: [
      { player: "hunter", stack: 20000 },
      { player: "marcus", stack: 20000 },
      { player: "dev", stack: 20000 },
    ],
    boards: 1,
    modifiers: [],
  },
  { type: "post", player: "marcus", blind: "small", amount: 100, allIn: false },
  { type: "post", player: "dev", blind: "big", amount: 200, allIn: false },
  { type: "deal", player: "marcus", count: 2 },
  { type: "deal", player: "dev", count: 2 },
  { type: "deal", player: "hunter", count: 2 },
  { type: "street", street: "Preflop" },
  { type: "raise", player: "hunter", to: 700, allIn: false },
  { type: "call", player: "marcus", amount: 600, allIn: false },
  { type: "call", player: "dev", amount: 500, allIn: false },
  { type: "board", board: 0, street: "Flop", cards: ["Ks", "9h", "4s"] },
  { type: "street", street: "Flop" },
  { type: "bet", player: "marcus", to: 2000, allIn: false },
  { type: "call", player: "dev", amount: 2000, allIn: false },
  { type: "fold", player: "hunter" },
  { type: "board", board: 0, street: "Turn", cards: ["2h"] },
  { type: "street", street: "Turn" },
  { type: "check", player: "marcus" },
  { type: "check", player: "dev" },
  { type: "board", board: 0, street: "River", cards: ["Js"] },
  { type: "street", street: "River" },
  { type: "bet", player: "marcus", to: 5000, allIn: false },
  { type: "call", player: "dev", amount: 5000, allIn: false },
  {
    type: "show",
    player: "marcus",
    cards: ["As", "Qs"],
    hands: [{ board: 0, way: "hi", name: "Flush, ace high" }],
  },
  { type: "muck", player: "dev" },
  {
    type: "award",
    player: "marcus",
    amount: 21100,
    pot: 0,
    board: 0,
    way: "hi",
    hand: "Flush, ace high",
  },
  { type: "hand-end", hand: 107, stacks: { hunter: 19300, marcus: 27400, dev: 13300 } },
];

const hand = handsOf(log)[0];
if (!hand) throw new Error("no hand");
const mine = [{ type: "hole" as const, hand: 107, cards: ["Ah", "Kh"] }];
const allowed = new Set(["Ks", "9h", "4s", "2h", "Js", "As", "Qs", "Ah", "Kh"]);

function shown(): string[] {
  return [...document.querySelectorAll("[data-card]")].map(
    (el) => el.getAttribute("data-card") ?? "",
  );
}

describe("a hand's replay", () => {
  it("never draws a card nobody showed: a muck is face down and never shown", () => {
    render(<HandReplay replay={buildReplay(hand, "hunter", name, mine)} shareUrl="x" />);
    for (const card of shown()) expect(allowed.has(card)).toBe(true);
    for (const secret of DEVS_SECRET) expect(shown()).not.toContain(secret);
    expect(document.body.innerHTML).not.toMatch(/7c|2d|Seven of clubs|2 of diamonds/);

    const muck = screen.getByText("mucks").closest(".show") as HTMLElement;
    expect(within(muck).getByText("Dev")).toBeInTheDocument();
    expect(within(muck).getAllByRole("img", { name: "Face down" })).toHaveLength(2);
    expect(within(muck).getByText("never shown")).toBeInTheDocument();
    // A face-down card carries nothing about the card in the page.
    for (const back of within(muck).getAllByRole("img", { name: "Face down" }))
      expect(back).toBeEmptyDOMElement();
  });

  it("shows my own cards, the shown hand, and the winner with their net", () => {
    render(<HandReplay replay={buildReplay(hand, "hunter", name, mine)} shareUrl="x" />);
    expect(screen.getByRole("img", { name: "Ace of hearts" })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Queen of spades" })).toBeInTheDocument();
    expect(screen.getByText(/Marcus wins/)).toHaveTextContent("Marcus wins $211 +$134 on the hand");
    expect(screen.getByText("raise to $7")).toBeInTheDocument();
    expect(screen.getByText("bets $20")).toBeInTheDocument();
  });

  it("turns the board face down for streets not reached yet when stepping back", () => {
    render(<HandReplay replay={buildReplay(hand, "hunter", name, mine)} shareUrl="x" />);
    expect(screen.getByText("Showdown · 5 of 5")).toBeInTheDocument();
    const back = screen.getByRole("button", { name: "Step back" });
    for (let i = 0; i < 4; i++) fireEvent.click(back);
    expect(screen.getByText("Preflop · 1 of 5")).toBeInTheDocument();
    const felt = document.querySelector(".felt") as HTMLElement;
    const board = felt.querySelector(".cards") as HTMLElement;
    expect(within(board).queryAllByRole("img", { name: /of/ })).toHaveLength(0);
    expect(within(board).getAllByRole("img", { name: "Face down" })).toHaveLength(5);
    expect(back).toBeDisabled();
  });

  it("says nothing about cards it doesn't have when I wasn't dealt in", () => {
    render(<HandReplay replay={buildReplay(hand, "sam", name, undefined)} shareUrl="x" />);
    expect(screen.getByText("You weren't dealt in.")).toBeInTheDocument();
    expect(shown().filter((c) => c === "Ah" || c === "Kh")).toHaveLength(0);
  });

  it("lists the hand by its winner", () => {
    expect(handLine(hand, name, "nlhe")).toEqual({ label: null, who: "Marcus", text: "+$134" });
  });
});

// Celestial: antes, five cards, a draw where one card thrown away comes back face up.
const celestialLog: LogEvent[] = [
  {
    type: "hand-start",
    hand: 12,
    game: "celestial",
    button: "hunter",
    players: [
      { player: "hunter", stack: 20000 },
      { player: "marcus", stack: 20000 },
      { player: "dev", stack: 20000 },
    ],
    boards: 1,
    modifiers: [],
  },
  { type: "post", player: "hunter", blind: "ante", amount: 100, allIn: false },
  { type: "post", player: "marcus", blind: "ante", amount: 100, allIn: false },
  { type: "post", player: "dev", blind: "ante", amount: 100, allIn: false },
  { type: "deal", player: "hunter", count: 5 },
  { type: "deal", player: "marcus", count: 5 },
  { type: "deal", player: "dev", count: 5 },
  { type: "board", board: 0, street: "Flop", cards: ["Ks", "9h", "4s"] },
  { type: "street", street: "Flop" },
  { type: "check", player: "marcus" },
  { type: "check", player: "dev" },
  { type: "check", player: "hunter" },
  { type: "street", street: "Draw" },
  { type: "draw", player: "marcus", count: 1 },
  { type: "face-up", player: "marcus", card: "Qh" },
  { type: "keep", player: "marcus", card: "Qh" },
  { type: "draw", player: "dev", count: 1 },
  { type: "face-up", player: "dev", card: "7s" },
  { type: "reject", player: "dev", card: "7s" },
  { type: "draw", player: "hunter", count: 2 },
  { type: "street", street: "Draw" },
  { type: "check", player: "marcus" },
  { type: "check", player: "dev" },
  { type: "check", player: "hunter" },
  { type: "board", board: 0, street: "Turn", cards: ["2h"] },
  { type: "street", street: "Turn" },
  { type: "board", board: 0, street: "River", cards: ["Js"] },
  { type: "street", street: "River" },
  { type: "bet", player: "marcus", to: 500, allIn: false },
  { type: "call", player: "dev", amount: 500, allIn: false },
  { type: "call", player: "hunter", amount: 500, allIn: false },
  {
    type: "show",
    player: "marcus",
    cards: ["Qh", "As", "Ad", "Kd", "5c"],
    hands: [
      { board: 0, way: "hi", name: "Two pair, aces and kings" },
      { board: 0, way: "own", name: "Pair of aces" },
    ],
  },
  { type: "muck", player: "dev" },
  {
    type: "show",
    player: "hunter",
    cards: ["Ah", "Kh", "Tc", "9c", "4d"],
    hands: [
      { board: 0, way: "hi", name: "Two pair, kings and nines" },
      { board: 0, way: "own", name: "Ace high" },
    ],
  },
  { type: "award", player: "marcus", amount: 900, pot: 0, board: 0, way: "hi", hand: "Two pair" },
  { type: "award", player: "hunter", amount: 900, pot: 0, board: 0, way: "own", hand: "Ace high" },
  { type: "hand-end", hand: 12, stacks: { hunter: 20300, marcus: 20300, dev: 19400 } },
];
const celestial = handsOf(celestialLog)[0];
if (!celestial) throw new Error("no hand");
const myCelestial = [
  { type: "hole" as const, hand: 12, cards: ["Ah", "Kh", "2c", "3d", "Tc"] },
  { type: "drew" as const, hand: 12, discarded: ["2c", "3d"], received: ["9c", "4d"] },
];
// Dev's five, and the card he took face down after rejecting the 7: never logged, never drawn.
const DEVS_CELESTIAL = ["8c", "8d", "6h", "6s", "3c", "Th"];

describe("a Celestial hand's replay", () => {
  it("shows the draw: my own swap from my record, face-up cards everyone saw, nothing else", () => {
    render(
      <HandReplay replay={buildReplay(celestial, "hunter", name, myCelestial)} shareUrl="x" />,
    );
    const allowedHere = new Set([
      ...["Ks", "9h", "4s", "2h", "Js", "Qh", "7s"],
      ...["As", "Ad", "Kd", "5c"],
      ...["Ah", "Kh", "2c", "3d", "Tc", "9c", "4d"],
    ]);
    for (const card of shown()) expect(allowedHere.has(card)).toBe(true);
    for (const secret of DEVS_CELESTIAL) expect(shown()).not.toContain(secret);

    // Each action's words, with its cards listed after.
    const acts = [...document.querySelectorAll(".acts-line .a")].map((el) => {
      const words = el.cloneNode(true) as HTMLElement;
      for (const card of words.querySelectorAll(".pc")) card.remove();
      const cards = [...el.querySelectorAll("[data-card]")].map((c) => c.getAttribute("data-card"));
      return `${words.textContent?.replace(/\s+/g, " ").trim()}${cards.length ? ` [${cards.join(" ")}]` : ""}`;
    });
    expect(acts).toContain("You drew for [9c 4d 2c 3d]");
    expect(acts).toContain("Marcus gets face up [Qh]");
    expect(acts).toContain("Marcus keeps [Qh]");
    expect(acts).toContain("Dev rejects [7s]");
    expect(acts).toContain("Dev gets a card face down");
    expect(acts).toContain("Marcus throws one away");

    const muck = screen.getByText("mucks").closest(".show") as HTMLElement;
    expect(within(muck).getAllByRole("img", { name: "Face down" })).toHaveLength(5);

    const wins = [...document.querySelectorAll(".win")].map((w) => w.textContent);
    expect(wins).toEqual([
      "Marcus wins $9, Omaha high +$3 on the hand",
      "You win $9, own five +$3 on the hand",
    ]);
  });

  it("puts my hand after the draw beside the one I was dealt", () => {
    const replay = buildReplay(celestial, "hunter", name, myCelestial);
    expect(replay.mine).toEqual(["Ah", "Kh", "2c", "3d", "Tc"]);
    expect(replay.after).toEqual(["Ah", "Kh", "Tc", "9c", "4d"]);
    expect(replay.rows.map((r) => r.name)).toEqual(["Flop", "Draw", "Turn", "River", "Showdown"]);
  });

  it("labels Celestial and bomb pot hands in the list", () => {
    expect(handLine(celestial, name, "celestial").label).toBe(null);
    expect(handLine(celestial, name, null).label).toBe("Celestial");
    const bomb = { ...celestial, game: "plo", modifiers: ["bomb-pot"] };
    expect(handLine(bomb, name, "nlhe").label).toBe("PLO bomb pot");
    expect(handLine(bomb, name, "plo").label).toBe("Bomb pot");
  });
});

const words = () =>
  [...document.querySelectorAll(".acts-line .a")].map((el) => {
    const w = el.cloneNode(true) as HTMLElement;
    for (const card of w.querySelectorAll(".pc")) card.remove();
    const cards = [...el.querySelectorAll("[data-card]")].map((c) => c.getAttribute("data-card"));
    return `${w.textContent?.replace(/\s+/g, " ").trim()}${cards.length ? ` [${cards.join(" ")}]` : ""}`;
  });

// Seven-card stud: antes, 3rd street's two down and one up, the bring-in and its completion, up
// cards street by street, 7th down, a showdown with a muck.
const studLog: LogEvent[] = [
  {
    type: "hand-start",
    hand: 2,
    game: "stud",
    button: "hunter",
    players: [
      { player: "hunter", stack: 20000 },
      { player: "marcus", stack: 20000 },
      { player: "dev", stack: 20000 },
    ],
    boards: 1,
    modifiers: [],
  },
  { type: "post", player: "hunter", blind: "ante", amount: 50, allIn: false },
  { type: "post", player: "marcus", blind: "ante", amount: 50, allIn: false },
  { type: "post", player: "dev", blind: "ante", amount: 50, allIn: false },
  { type: "deal", player: "marcus", count: 2 },
  { type: "deal", player: "dev", count: 2 },
  { type: "deal", player: "hunter", count: 2 },
  { type: "up", player: "marcus", cards: ["Qs"] },
  { type: "up", player: "dev", cards: ["2c"] },
  { type: "up", player: "hunter", cards: ["Kc"] },
  { type: "street", street: "3rd street" },
  { type: "post", player: "dev", blind: "bring-in", amount: 100, allIn: false },
  { type: "bet", player: "marcus", to: 200, allIn: false },
  { type: "call", player: "hunter", amount: 200, allIn: false },
  { type: "call", player: "dev", amount: 100, allIn: false },
  { type: "up", player: "marcus", cards: ["Qc"] },
  { type: "up", player: "dev", cards: ["5h"] },
  { type: "up", player: "hunter", cards: ["7d"] },
  { type: "street", street: "4th street" },
  { type: "bet", player: "marcus", to: 200, allIn: false },
  { type: "call", player: "dev", amount: 200, allIn: false },
  { type: "call", player: "hunter", amount: 200, allIn: false },
  { type: "deal", player: "marcus", count: 1 },
  { type: "deal", player: "dev", count: 1 },
  { type: "deal", player: "hunter", count: 1 },
  { type: "street", street: "7th street" },
  { type: "check", player: "marcus" },
  { type: "check", player: "dev" },
  { type: "check", player: "hunter" },
  {
    type: "show",
    player: "marcus",
    cards: ["8c", "4h", "Qs", "Qc", "6s"],
    hands: [{ board: 0, way: "hi", name: "Pair of queens" }],
  },
  { type: "muck", player: "dev" },
  {
    type: "show",
    player: "hunter",
    cards: ["Ah", "Kh", "Kc", "7d", "Ks"],
    hands: [{ board: 0, way: "hi", name: "Three of a kind, kings" }],
  },
  { type: "award", player: "hunter", amount: 1350, pot: 0, board: 0, way: "hi", hand: null },
  { type: "hand-end", hand: 2, stacks: { hunter: 20900, marcus: 19550, dev: 19550 } },
];
const stud = handsOf(studLog)[0];
if (!stud) throw new Error("no hand");
const myStud = [
  { type: "hole" as const, hand: 2, cards: ["Ah", "Kh", "Kc"] },
  { type: "hole" as const, hand: 2, cards: ["Ah", "Kh", "Kc", "7d", "Ks"] },
];
// Dev's down cards: never logged (he mucked), never drawn.
const DEVS_STUD = ["3s", "9d", "Jc"];

describe("a stud hand's replay", () => {
  it("names each street, with the up cards dealt on it, the bring-in and the completion", () => {
    const replay = buildReplay(stud, "hunter", name, myStud);
    expect(replay.rows.map((r) => r.name)).toEqual([
      "3rd street",
      "4th street",
      "7th street",
      "Showdown",
    ]);
    expect(replay.hasBoard).toBe(false);
    expect(replay.board).toEqual([]);
    // My hand is my last whisper: all my cards in deal order.
    expect(replay.mine).toEqual(["Ah", "Kh", "Kc", "7d", "Ks"]);
    render(<HandReplay replay={replay} shareUrl="x" />);
    const acts = words();
    for (const a of [
      "You get down [Ah Kh]",
      "Marcus up [Qs]",
      "Dev up [2c]",
      "You up [Kc]",
      "Dev brings in $1",
      "Marcus completes to $2",
      "Marcus bets $2",
      "You get down [Ks]",
    ])
      expect(acts).toContain(a);
    for (const secret of DEVS_STUD) expect(shown()).not.toContain(secret);
    const muck = screen.getByText("mucks").closest(".show") as HTMLElement;
    expect(within(muck).getAllByRole("img", { name: "Face down" })).toHaveLength(3);
  });

  it("grows each seat's up cards street by street when stepping", () => {
    render(<HandReplay replay={buildReplay(stud, "hunter", name, myStud)} shareUrl="x" />);
    const seat = () => screen.getByText("Marcus · up cards").closest(".up-seat") as HTMLElement;
    expect(within(seat()).getAllByRole("img", { name: /of/ })).toHaveLength(2);
    const back = screen.getByRole("button", { name: "Step back" });
    for (let i = 0; i < 3; i++) fireEvent.click(back);
    expect(screen.getByText("3rd street · 1 of 4")).toBeInTheDocument();
    expect(within(seat()).getAllByRole("img", { name: /of/ })).toHaveLength(1);
    expect(within(seat()).getAllByRole("img", { name: "Face down" })).toHaveLength(1);
  });

  it("someone else sees my up cards, never my down ones", () => {
    const replay = buildReplay(stud, "dev", name, undefined);
    expect(replay.mine).toBeNull();
    render(<HandReplay replay={replay} shareUrl="x" />);
    expect(words()).not.toContain("You get down [Ah Kh]");
    expect(words()).not.toContain("Hunter get down [Ah Kh]");
  });
});

describe("a triple draw hand's replay", () => {
  const drawLog: LogEvent[] = [
    {
      type: "hand-start",
      hand: 3,
      game: "27td",
      button: "marcus",
      players: [
        { player: "hunter", stack: 20000 },
        { player: "marcus", stack: 20000 },
      ],
      boards: 1,
      modifiers: [],
    },
    { type: "post", player: "hunter", blind: "small", amount: 100, allIn: false },
    { type: "post", player: "marcus", blind: "big", amount: 200, allIn: false },
    { type: "deal", player: "hunter", count: 5 },
    { type: "deal", player: "marcus", count: 5 },
    { type: "street", street: "Before the first draw" },
    { type: "call", player: "hunter", amount: 100, allIn: false },
    { type: "check", player: "marcus" },
    { type: "street", street: "Draw 1" },
    { type: "draw", player: "hunter", count: 2 },
    { type: "draw", player: "marcus", count: 3 },
    { type: "street", street: "After draw 1" },
    { type: "check", player: "hunter" },
    { type: "check", player: "marcus" },
    { type: "street", street: "Draw 2" },
    { type: "draw", player: "hunter", count: 1 },
    { type: "draw", player: "marcus", count: 0 },
    { type: "street", street: "After draw 2" },
    { type: "bet", player: "hunter", to: 400, allIn: false },
    { type: "fold", player: "marcus" },
    { type: "return", player: "hunter", amount: 400 },
    { type: "award", player: "hunter", amount: 400, pot: 0, board: 0, way: "lo27", hand: null },
    { type: "hand-end", hand: 3, stacks: { hunter: 20200, marcus: 19800 } },
  ];
  const draw = handsOf(drawLog)[0];
  if (!draw) throw new Error("no hand");
  const myDraw = [
    { type: "hole" as const, hand: 3, cards: ["2s", "4d", "7c", "9h", "Ks"] },
    { type: "drew" as const, hand: 3, discarded: ["9h", "Ks"], received: ["5c", "3h"] },
    { type: "drew" as const, hand: 3, discarded: ["7c"], received: ["6d"] },
  ];

  it("shows each draw's counts, my swaps and my hand after the draws, and no board", () => {
    const replay = buildReplay(draw, "hunter", name, myDraw);
    expect(replay.board).toEqual([]);
    expect(replay.after).toEqual(["2s", "4d", "5c", "3h", "6d"]);
    render(<HandReplay replay={replay} shareUrl="x" />);
    const acts = words();
    for (const a of [
      "You drew for [5c 3h 9h Ks]",
      "Marcus draws 3",
      "You drew for [6d 7c]",
      "Marcus stands pat",
    ])
      expect(acts).toContain(a);
    expect(screen.getByText("After the draws")).toBeInTheDocument();
    expect(screen.queryByText(/No board/)).toBeNull();
  });

  it("labels it in the list", () => {
    expect(handLine(draw, name, "nlhe").label).toBe("2-7");
  });
});

describe("a ¡Destino! hand's replay", () => {
  const destinoLog: LogEvent[] = [
    {
      type: "hand-start",
      hand: 91,
      game: "destino",
      button: "hunter",
      players: [
        { player: "hunter", stack: 20000 },
        { player: "marcus", stack: 20000 },
        { player: "dev", stack: 20000 },
      ],
      boards: 1,
      modifiers: [],
    },
    { type: "post", player: "hunter", blind: "ante", amount: 2000, allIn: false },
    { type: "post", player: "marcus", blind: "ante", amount: 2000, allIn: false },
    { type: "post", player: "dev", blind: "ante", amount: 2000, allIn: false },
    { type: "deal", player: "marcus", count: 10 },
    { type: "deal", player: "dev", count: 10 },
    { type: "deal", player: "hunter", count: 10 },
    { type: "street", street: "¡Destino!" },
    { type: "up", player: "marcus", cards: ["Qs", "Qh", "7c", "5d", "3c"] },
    { type: "up", player: "dev", cards: ["Ac", "Jd", "8h", "6s", "2d"] },
    { type: "up", player: "hunter", cards: ["9s", "9d", "Kc", "4h", "2s"] },
    { type: "lead", player: "marcus", hand: "Pair of queens" },
    { type: "up", player: "dev", cards: ["Jc"] },
    { type: "lead", player: "dev", hand: "Pair of jacks, ace kicker" },
    { type: "up", player: "hunter", cards: ["9h"] },
    { type: "lead", player: "hunter", hand: "Three of a kind, nines" },
    { type: "up", player: "dev", cards: ["Td"] },
    { type: "out", player: "dev" },
    { type: "up", player: "marcus", cards: ["8c"] },
    { type: "out", player: "marcus" },
    { type: "award", player: "hunter", amount: 6000, pot: 0, board: 0, way: "destino", hand: null },
    { type: "hand-end", hand: 91, stacks: { hunter: 24000, marcus: 18000, dev: 18000 } },
  ];
  const destino = handsOf(destinoLog)[0];
  if (!destino) throw new Error("no hand");
  // My ten, most never turned over: they stay off the page.
  const myDestino = [
    {
      type: "hole" as const,
      hand: 91,
      cards: ["9s", "9d", "Kc", "4h", "2s", "9h", "Kh", "9c", "7s", "5h"],
    },
  ];

  it("shows each player's turned cards, the lead changing and the winner", () => {
    const replay = buildReplay(destino, "hunter", name, myDestino);
    expect(replay.mine).toBeNull();
    expect(replay.up.map((u) => [u.player, u.cards.length, u.note])).toEqual([
      ["Marcus", 6, "out"],
      ["Dev", 7, "out"],
      ["You", 6, "Three of a kind, nines"],
    ]);
    render(<HandReplay replay={replay} shareUrl="x" />);
    const acts = words();
    for (const a of [
      "You put in $20",
      "Marcus turns over [Qs Qh 7c 5d 3c]",
      "Marcus leads: Pair of queens",
      "Dev flips [Jc]",
      "You lead: Three of a kind, nines",
      "Dev is out",
    ])
      expect(acts).toContain(a);
    for (const secret of ["Kh", "9c", "7s", "5h"]) expect(shown()).not.toContain(secret);
    expect(screen.queryByText("Your cards")).toBeNull();
    expect(document.querySelector(".win")?.textContent).toBe("You win $60 +$40 on the hand");
    expect(handLine(destino, name, "nlhe").label).toBe("¡Destino!");
  });
});

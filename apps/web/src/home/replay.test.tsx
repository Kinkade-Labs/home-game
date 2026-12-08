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

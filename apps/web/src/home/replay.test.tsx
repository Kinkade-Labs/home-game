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
    expect(handLine(hand, name)).toEqual({ who: "Marcus", text: "+$134", bomb: false });
  });
});

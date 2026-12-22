import type { HandView, SeatInHand, TableView } from "@home-game/dealer";
import type { PublicPlayer } from "@home-game/protocol";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { NitBadge } from "./felt";
import { WaitBar } from "./wait-bar";

const person = (username: string): PublicPlayer => ({
  username,
  name: username,
  displayName: username.charAt(0).toUpperCase() + username.slice(1),
  venmo: "",
  avatar: "shark",
});
const players = { hunter: person("hunter"), dev: person("dev") };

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

/** Between hands: Hunter won a hand Dev folded to (nobody called), and the nit game is on. */
function between(you: string, o: Partial<TableView> = {}): TableView {
  const hand = {
    number: 12,
    game: "nlhe",
    modifiers: [],
    street: "Preflop",
    phase: "done",
    button: "dev",
    boards: [[]],
    toAct: null,
    currentBet: 0,
    pot: 0,
    potTotal: 0,
    seats: [seat("dev", { folded: true }), seat("hunter")],
    you: { id: you, cards: you === "hunter" ? ["7c", "2d"] : ["Kc", "Kd"] },
    options: null,
    pendingFaceUp: null,
    won: { hunter: 300 },
    runTwice: null,
    runs: 1,
    straddle: null,
    straddles: [],
    limit: null,
    opener: null,
    flip: null,
  } as HandView;
  return {
    host: "hunter",
    status: "open",
    hand,
    betweenHands: true,
    started: true,
    nextDealAt: Date.now() + 4_000,
    deadline: null,
    picker: null,
    rebuyRequests: [],
    seats: [
      { seat: 0, player: "dev", stack: 19_800, sittingOut: false, away: false, leaving: false },
      { seat: 1, player: "hunter", stack: 20_200, sittingOut: false, away: false, leaving: false },
    ],
    showAsks: [{ game: "nit", player: "hunter", text: "Nit's on: show to take the button" }],
    sideCounts: { nit: { hunter: 2 } },
    ...o,
  } as TableView;
}

const bar = (view: TableView, you: string, onShow = vi.fn()) =>
  render(
    <div className="room">
      <WaitBar
        view={view}
        you={you}
        players={players}
        offset={0}
        ahead={null}
        setAhead={() => {}}
        onShow={onShow}
        onSitIn={() => {}}
        onRebuy={() => {}}
        onStart={() => {}}
      />
    </div>,
  );

describe("the nit game at the table", () => {
  it("a seat shows its nit buttons without needing a trophy, including zero for participants", () => {
    const { rerender } = render(<NitBadge count={3} />);
    expect(screen.getByRole("img", { name: "3 nit buttons" })).toHaveTextContent("3");
    rerender(<NitBadge count={1} />);
    expect(screen.getByRole("img", { name: "1 nit button" })).toBeInTheDocument();
    rerender(<NitBadge count={0} />);
    expect(screen.getByRole("img", { name: "0 nit buttons" })).toHaveAttribute("data-empty");
    rerender(<NitBadge count={undefined} />);
    expect(screen.queryByRole("img", { name: /nit button/ })).toBeNull();
  });

  it("a winner nobody called is asked to show to take the button, and tapping shows", () => {
    const onShow = vi.fn();
    bar(between("hunter"), "hunter", onShow);
    expect(screen.getByText("Nit's on")).toBeInTheDocument();
    expect(document.querySelector(".showask")?.textContent).toMatch(
      /^Nit's on: show to take the button · \d+s$/,
    );
    fireEvent.click(screen.getByRole("button", { name: "Show to take it" }));
    expect(onShow).toHaveBeenCalledOnce();
  });

  it("nobody else is asked, and once shown the ask is gone", () => {
    bar(between("dev"), "dev");
    expect(screen.queryByText("Nit's on")).toBeNull();
    expect(screen.getByRole("button", { name: "Show your cards" })).toBeInTheDocument();
  });

  it("without an ask, the winner is only offered to show their cards", () => {
    bar(between("hunter", { showAsks: [] }), "hunter");
    expect(screen.queryByText("Nit's on")).toBeNull();
    expect(screen.getByText(/Next hand in/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Show your cards" })).toBeInTheDocument();
  });
});

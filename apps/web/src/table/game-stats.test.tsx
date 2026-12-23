import { emptyStats } from "@home-game/dealer";
import { fireEvent, render, screen } from "@testing-library/react";
import { GameStats, StackChart } from "./game-stats";

describe("a player's figures this game", () => {
  it("shows them, and says when it's early", () => {
    const stats = { ...emptyStats(), hands: 21, choiceHands: 20, vpipHands: 5, pfrHands: 3 };
    const { rerender } = render(<GameStats stats={stats} />);
    expect(screen.getByText("VPIP").nextSibling).toHaveTextContent("25%");
    expect(screen.getByText("PFR").nextSibling).toHaveTextContent("15%");
    expect(screen.queryByText(/Too few hands/)).toBeNull();
    rerender(<GameStats stats={undefined} />);
    expect(screen.getByText("VPIP").nextSibling).toHaveTextContent("—");
    expect(screen.getByText(/Too few hands/)).toBeInTheDocument();
  });
});

describe("your stack, hand by hand", () => {
  const points = [
    { hand: 1, stack: 20_000, bought: 0 },
    { hand: 3, stack: 25_000, bought: 10_000 },
  ];
  it("starts on now, and reads any hand you slide to", () => {
    render(<StackChart points={points} now={31_000} />);
    const slider = screen.getByRole("slider", { name: "Hand" });
    expect(slider).toHaveAttribute("aria-valuetext", "Now: $310");
    fireEvent.change(slider, { target: { value: "1" } });
    expect(slider).toHaveAttribute("aria-valuetext", "Hand 3: $250");
    expect(screen.getByText("Hand 3 · bought $100")).toBeInTheDocument();
  });
  it("waits for a hand", () => {
    render(<StackChart points={[]} now={20_000} />);
    expect(screen.getByText(/after your first hand/)).toBeInTheDocument();
  });
});

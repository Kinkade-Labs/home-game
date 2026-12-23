import { act, fireEvent, render, screen } from "@testing-library/react";
import { vi } from "vitest";
import { RebuyCard } from "./rebuy-card";

const SAM = { player: "sam", amount: 5_000 };
const DEV = { player: "dev", amount: 10_000 };

it("shows the longest-waiting rebuy, and a double tap never answers the next one", () => {
  vi.useFakeTimers();
  try {
    const onAnswer = vi.fn();
    const card = (requests: (typeof SAM)[]) => (
      <RebuyCard requests={requests} name={(p) => p} players={{}} onAnswer={onAnswer} />
    );
    const { rerender } = render(card([SAM, DEV]));
    const approve = () => fireEvent.click(screen.getByRole("button", { name: "Approve" }));
    expect(screen.getByRole("alert")).toHaveTextContent("sam wants to rebuy$50 · 1 more waiting");
    act(() => void vi.advanceTimersByTime(600));
    approve();
    expect(onAnswer).toHaveBeenLastCalledWith("sam", true);
    rerender(card([DEV]));
    approve();
    expect(onAnswer).toHaveBeenCalledTimes(1);
    act(() => void vi.advanceTimersByTime(600));
    fireEvent.click(screen.getByRole("button", { name: "No" }));
    expect(onAnswer).toHaveBeenLastCalledWith("dev", false);
    rerender(card([]));
    expect(screen.queryByRole("alert")).toBeNull();
  } finally {
    vi.useRealTimers();
  }
});

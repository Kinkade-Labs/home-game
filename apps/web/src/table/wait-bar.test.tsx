import { apply, defaultSettings, openTable, seededRandom, tableView } from "@home-game/dealer";
import { fireEvent, render, screen } from "@testing-library/react";
import { vi } from "vitest";
import { WaitBar } from "./wait-bar";

function bar(you: string, seated: string[]) {
  let { state } = openTable("t", "", "hunter", defaultSettings(), { now: 0, waitForStart: true });
  seated.forEach((player, seat) => {
    const sit = { type: "sit", player, seat, buyIn: 20_000 } as const;
    state = apply(state, sit, { now: 0, random: seededRandom(1) }).state;
  });
  const onStart = vi.fn();
  render(
    <WaitBar
      view={tableView(state, you)}
      you={you}
      players={{}}
      offset={0}
      ahead={null}
      setAhead={() => {}}
      onShow={() => {}}
      onSitIn={() => {}}
      onRebuy={() => {}}
      onStart={onStart}
      onPick={() => {}}
    />,
  );
  return onStart;
}

it("gives the host a Start button once two are ready, seated or not", () => {
  const onStart = bar("hunter", ["ann", "bob"]);
  fireEvent.click(screen.getByRole("button", { name: "Start the game" }));
  expect(onStart).toHaveBeenCalledOnce();
});

it("holds the host's Start until two are ready", () => {
  bar("hunter", ["hunter"]);
  expect(screen.getByRole("button", { name: "Start the game" })).toBeDisabled();
});

it("tells everyone else they're waiting for the host", () => {
  bar("ann", ["ann", "bob"]);
  expect(screen.getByText(/waiting for/)).toHaveTextContent("hunter");
  expect(screen.queryByRole("button")).not.toBeInTheDocument();
});

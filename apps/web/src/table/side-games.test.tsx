import {
  apply,
  defaultSettings,
  openTable,
  seededRandom,
  type TableView,
  tableView,
} from "@home-game/dealer";
import { fireEvent, render, screen } from "@testing-library/react";
import { vi } from "vitest";
import { SideGamesDialog } from "./side-games";

function table(sideGames: { id: string; config: unknown }[] = []): TableView {
  let state = openTable("t1", "Sunday", "hunter", defaultSettings({ sideGames })).state;
  const ctx = { now: 1_000, random: seededRandom(1) };
  for (const [i, p] of ["hunter", "marcus", "dev"].entries())
    state = apply(state, { type: "sit", player: p, seat: i, buyIn: 10_000 }, ctx).state;
  return tableView(state, null);
}
const BOUNTY = { id: "bounty", config: { streak: 3, amount: 500 } };

function open(view: TableView, you: string) {
  const onCommand = vi.fn();
  render(
    <SideGamesDialog
      view={view}
      you={you}
      hostName="Hunter"
      name={(p) => p}
      onCommand={onCommand}
      onClose={vi.fn()}
    />,
  );
  return onCommand;
}
const tap = (name: string) => fireEvent.click(screen.getByRole("button", { name }));

it("the host switches a game on with the amounts they set, and saves changes to one that's on", () => {
  const send = open(table([BOUNTY]), "hunter");
  tap("Bigger 7-2 amount");
  fireEvent.click(screen.getByRole("switch", { name: "7-2" }));
  expect(send).toHaveBeenLastCalledWith({
    type: "side-game-toggle",
    id: "seven-deuce",
    enabled: true,
    config: { amount: 300 },
  });
  expect(screen.queryByRole("button", { name: "Save" })).toBeNull();
  tap("Bigger Bounty streak");
  tap("Save");
  expect(send).toHaveBeenLastCalledWith({
    type: "side-game-toggle",
    id: "bounty",
    enabled: true,
    config: { streak: 4, amount: 500 },
  });
});

it("anyone else seated asks the host for the same", () => {
  const send = open(table([BOUNTY]), "dev");
  expect(screen.queryByRole("switch")).toBeNull();
  tap("Ask for 7-2");
  expect(send).toHaveBeenLastCalledWith({
    type: "propose-side-game",
    id: "seven-deuce",
    config: { amount: 200 },
  });
  tap("Ask to stop Bounty");
  expect(send).toHaveBeenLastCalledWith({
    type: "propose-side-game",
    id: "bounty",
    config: null,
  });
});

it("ideas: the host says yes or no, whoever asked can take it back, a watcher only looks", () => {
  const view = {
    ...table(),
    sideGameIdeas: [{ id: "s1", player: "dev", game: "bounty", config: BOUNTY.config }],
  };
  const host = open(view, "hunter");
  tap("Yes to Bounty");
  expect(host).toHaveBeenLastCalledWith({ type: "approve-proposal", id: "s1" });
  document.body.innerHTML = "";
  const dev = open(view, "dev");
  tap("Take back");
  expect(dev).toHaveBeenLastCalledWith({ type: "withdraw-proposal", id: "s1" });
  document.body.innerHTML = "";
  open(view, "watcher");
  expect(screen.getAllByRole("button").map((b) => b.getAttribute("aria-label"))).toEqual(["Close"]);
});

it("a nit round: how many buttons and what each is worth, then the table votes", () => {
  const view = table();
  const send = open(view, "dev");
  expect(screen.getByText("5")).toBeInTheDocument();
  tap("Ask the table");
  // Three players plus two, left to follow whoever's there when it starts.
  expect(send).toHaveBeenLastCalledWith({
    type: "round-call",
    id: "nit",
    amount: 200,
    buttons: null,
  });
  tap("Bigger number of buttons");
  tap("Smaller button");
  tap("Ask the table");
  expect(send).toHaveBeenLastCalledWith({
    type: "round-call",
    id: "nit",
    amount: 150,
    buttons: 6,
  });
  document.body.innerHTML = "";
  const voting = open(
    {
      ...view,
      roundVote: {
        game: "nit",
        config: { buttons: 6, amount: 150 },
        by: "marcus",
        answers: { marcus: true },
        deadline: 9_000,
        needed: 2,
      },
    },
    "dev",
  );
  expect(screen.getByText(/6 buttons, \$1.50 each/)).toBeInTheDocument();
  tap("Yes");
  expect(voting).toHaveBeenLastCalledWith({ type: "round-vote", yes: true });
});

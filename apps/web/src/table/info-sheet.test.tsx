import {
  apply,
  defaultSettings,
  openTable,
  seededRandom,
  type TableSettings,
  tableView,
} from "@home-game/dealer";
import { fireEvent, render, screen } from "@testing-library/react";
import { vi } from "vitest";
import { InfoSheet } from "./sheets";

function viewOf(settings: Partial<TableSettings>, destino?: number) {
  let state = openTable("t1", "Sunday", "hunter", defaultSettings(settings)).state;
  const ctx = { now: 1_000, random: seededRandom(1) };
  for (const [i, p] of ["hunter", "marcus", "dev"].entries())
    state = apply(state, { type: "sit", player: p, seat: i, buyIn: 10_000 }, ctx).state;
  if (destino)
    state = apply(
      state,
      {
        type: "lineup-add",
        by: "hunter",
        play: { kind: "destino", stake: destino },
        start: { kind: "next" },
      },
      ctx,
    ).state;
  return tableView(state, "hunter");
}

const sheet = (settings: Partial<TableSettings>, destino?: number) =>
  render(
    <InfoSheet
      view={viewOf(settings, destino)}
      you="hunter"
      players={{}}
      orbitBy={null}
      onCommand={vi.fn()}
      onClose={vi.fn()}
    />,
  ).container;

const rowText = (c: HTMLElement, label: string) =>
  [...c.querySelectorAll(".opt")].find((o) => o.querySelector(".grow")?.textContent === label)
    ?.textContent;

describe("game info", () => {
  it("stud: the game, its smallest bet, the ante and bring-in, and stud at this table (3A)", () => {
    const c = sheet({ game: { mode: "fixed", gameType: "stud" } });
    expect(screen.getByText("Seven-card stud, pot-limit")).toBeInTheDocument();
    expect(rowText(c, "Smallest bet")).toBe("Smallest bet$2");
    expect(rowText(c, "Ante · bring-in")).toBe("Ante · bring-in$0.50 · $1");
    expect(screen.getByRole("heading", { name: "Stud at this table" })).toBeInTheDocument();
    expect(screen.getByText(/^Up to seven players/)).toHaveTextContent(
      /the player on the button sits the hand out, then the next on their right/,
    );
    expect(screen.getByText(/^Who acts first/)).toHaveTextContent(/the lowest up card brings in/);
    expect(c.textContent).not.toContain("Blinds");
  });

  it("triple draw: the blinds without a fixed limit", () => {
    const c = sheet({ game: { mode: "fixed", gameType: "27td" } });
    expect(screen.getByText("2-7 triple draw, pot-limit")).toBeInTheDocument();
    expect(rowText(c, "Blinds")).toBe("Blinds$1/$2");
    expect(c.textContent).not.toContain("$2/$4");
    expect(c.textContent).not.toContain("Stud at this table");
  });

  it("Hold'em: the blinds, nothing about stud or ¡Destino!", () => {
    const c = sheet({});
    expect(rowText(c, "Blinds")).toBe("Blinds$1/$2");
    expect(c.textContent).not.toContain("Destino");
  });

  it("a ¡Destino! lined up: its stake", () => {
    const c = sheet({}, 2_000);
    expect(c.textContent).toContain("Next hand · everyone opts in · winner takes all");
    expect(c.textContent).toContain("$20 each");
  });
});

it("only the host manages bomb pots, and side games open in their own popup", () => {
  const onLineup = vi.fn();
  const onSideGames = vi.fn();
  const props = {
    view: viewOf({ sideGames: [{ id: "bounty", config: { streak: 3, amount: 500 } }] }),
    players: {},
    orbitBy: null,
    onCommand: vi.fn(),
    onLineup,
    onSideGames,
    onClose: vi.fn(),
  };
  const { rerender } = render(<InfoSheet {...props} you="hunter" />);
  fireEvent.click(screen.getByRole("button", { name: /Manage bomb pots/ }));
  expect(onLineup).toHaveBeenCalled();
  rerender(<InfoSheet {...props} you="dev" />);
  expect(screen.queryByText(/Manage bomb pots/)).toBeNull();
  expect(screen.getByText("Bounty")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Side games" }));
  expect(onSideGames).toHaveBeenCalled();
});

it("hands the game to someone else at the table", () => {
  const onCommand = vi.fn();
  const props = { view: viewOf({}), players: {}, orbitBy: null, onCommand, onClose: vi.fn() };
  const { rerender } = render(<InfoSheet {...props} you="hunter" />);
  fireEvent.click(screen.getByRole("button", { name: "Change host" }));
  fireEvent.click(screen.getByRole("button", { name: "Make marcus the host" }));
  expect(onCommand).toHaveBeenCalledWith({ type: "pass-host", to: "marcus" });
  rerender(<InfoSheet {...props} you="dev" />);
  expect(screen.queryByRole("button", { name: "Change host" })).toBeNull();
});

it("the host turns automatic rebuys and matching the stack off; everyone else sees how it is", () => {
  const onCommand = vi.fn();
  const view = viewOf({});
  const props = { view, players: {}, orbitBy: null, onCommand, onClose: vi.fn() };
  const { rerender } = render(<InfoSheet {...props} you="hunter" />);
  fireEvent.click(screen.getByRole("switch", { name: "Automatic rebuys" }));
  expect(onCommand).toHaveBeenCalledWith({
    type: "settings",
    settings: { ...view.settings, autoRebuys: false },
  });
  fireEvent.click(screen.getByRole("switch", { name: "Match the stack" }));
  expect(onCommand).toHaveBeenLastCalledWith({
    type: "settings",
    settings: { ...view.settings, matchStack: false },
  });
  rerender(<InfoSheet {...props} you="dev" />);
  expect(screen.queryByRole("switch", { name: "Automatic rebuys" })).toBeNull();
});

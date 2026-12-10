import { fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { vi } from "vitest";
import { NewGameSheet } from "./new-game";
import {
  firstProblem,
  gameStakes,
  initialDraft,
  reviewLines,
  stepProblem,
  toSettings,
} from "./new-game-model";

const post = vi.fn();
vi.mock("../api", () => ({ post: (...a: unknown[]) => post(...a) }));
const navigate = vi.fn();
vi.mock("react-router-dom", async (orig) => ({
  ...(await orig<typeof import("react-router-dom")>()),
  useNavigate: () => navigate,
}));

const sheet = () =>
  render(
    <MemoryRouter>
      <NewGameSheet onClose={() => {}} />
    </MemoryRouter>,
  );
const next = () => fireEvent.click(screen.getByRole("button", { name: /^(Next|Back to review)$/ }));
const step = () => screen.getByText(/of/, { selector: ".ng-step" }).textContent;

describe("start a game: the draft", () => {
  it("works the other games' amounts out from the blinds (the dealer's sums)", () => {
    const d = { ...initialDraft(), smallBlind: "1", bigBlind: "2" };
    const text = (draft: typeof d, id: string) =>
      gameStakes(draft).find((l) => l.game.id === id)?.text;
    expect(text(d, "nlhe")).toBe("$1/$2 blinds");
    expect(text(d, "plo")).toBe("$1/$2 blinds");
    // Celestial antes the small blind unless the host changes it.
    expect(text(d, "celestial")).toBe("$1 ante · $2 smallest bet");
    const edited = { ...d, amounts: { celestial: { ante: "0.50" } } };
    expect(text(edited, "celestial")).toBe("$0.50 ante · $2 smallest bet");
    // Changed by hand, sent as that game's override only.
    expect(toSettings({ ...edited, name: "x" }).stakesByGame).toEqual({ celestial: { ante: 50 } });
    expect(stepProblem({ ...d, amounts: { celestial: { ante: "lots" } } }, 1)).toMatch(/Celestial/);
  });

  it("each step says what's wrong before moving on", () => {
    const d = initialDraft();
    expect(stepProblem(d, 0)).toBe("Give the game a name.");
    expect(stepProblem({ ...d, name: "Sunday" }, 0)).toBeNull();
    expect(stepProblem({ ...d, smallBlind: "2", bigBlind: "1" }, 1)).toMatch(/big blind/);
    expect(stepProblem({ ...d, buyMin: "200", buyMax: "40" }, 1)).toMatch(/buy-in/);
    expect(stepProblem({ ...d, bomb: { ...d.bomb, mode: "every", every: 1 } }, 3)).toMatch(
      /every 2 to 100/,
    );
    expect(firstProblem({ ...d, name: "Sunday" })).toBeNull();
  });

  it("makes the settings the table opens with", () => {
    const d = {
      ...initialDraft(),
      name: "Sunday",
      smallBlind: "1",
      bigBlind: "2",
      runItTwice: true,
      bomb: { mode: "every" as const, every: 10, game: "plo", twoBoards: true, ante: "5" },
      bounty: { on: true, streak: 3, amount: "2" },
    };
    const s = toSettings(d);
    expect(s.stakes).toMatchObject({ smallBlind: 100, bigBlind: 200 });
    expect(s.game).toEqual({ mode: "fixed", gameType: "nlhe" });
    expect(s.bombPot).toEqual({ gameType: "plo", boards: 2, ante: 500 });
    expect(s.repeatingBombPots).toEqual([{ gameType: "plo", boards: 2, ante: 500, every: 10 }]);
    expect(s.stakesByGame).toEqual({});
    expect(s.runItTwice).toBe("ask");
    expect(s.sideGames).toEqual([{ id: "bounty", config: { streak: 3, amount: 200 } }]);
    // "When I call one" is no schedule.
    expect(toSettings({ ...d, bomb: { ...d.bomb, mode: "called" } }).repeatingBombPots).toEqual([]);
    // Straddles only where a game allows them.
    expect(toSettings({ ...d, straddles: 2 }).straddles).toBe(2);
    expect(toSettings({ ...d, game: "celestial", straddles: 2 }).straddles).toBe(0);
  });

  it("the nit game: buttons blank for players + 2, or a number; each button's worth", () => {
    const d = { ...initialDraft(), name: "Sunday" };
    expect(d.nit).toEqual({ on: false, buttons: "", amount: "2" });
    const on = { ...d, nit: { on: true, buttons: "", amount: "1" } };
    expect(toSettings(on).sideGames).toEqual([
      { id: "nit", config: { buttons: null, amount: 100 } },
    ]);
    expect(toSettings({ ...on, nit: { ...on.nit, buttons: "10" } }).sideGames).toEqual([
      { id: "nit", config: { buttons: 10, amount: 100 } },
    ]);
    expect(reviewLines(on)[4]?.value).toBe("Nit players + 2 × $1");
    expect(stepProblem({ ...on, nit: { ...on.nit, buttons: "0" } }, 4)).toMatch(/Nit buttons/);
    expect(stepProblem({ ...on, nit: { ...on.nit, amount: "" } }, 4)).toMatch(/nit button/);
    expect(stepProblem(on, 4)).toBeNull();
  });

  it("the review has a line per step", () => {
    const lines = reviewLines({ ...initialDraft(), name: "Sunday" });
    expect(lines.map((l) => [l.step, l.label])).toEqual([
      [0, "Main game"],
      [1, "Stakes"],
      [2, "Table"],
      [3, "Bomb pots"],
      [4, "Side games"],
    ]);
    expect(lines[0]?.value).toBe("No-limit Hold'em");
  });
});

describe("start a game: the steps", () => {
  beforeEach(() => {
    post.mockReset();
    navigate.mockReset();
  });

  it("walks the six steps and starts the game", async () => {
    post.mockResolvedValue({ id: "g1" });
    sheet();
    expect(step()).toMatch(/1 of 6 · The game/);
    // A name first.
    next();
    expect(screen.getByRole("alert")).toHaveTextContent("Give the game a name.");
    fireEvent.change(screen.getByLabelText("Name"), { target: { value: "Sunday Hold'em" } });
    fireEvent.click(screen.getByRole("button", { name: "Pot-limit Omaha" }));
    next();
    expect(step()).toMatch(/2 of 6 · Stakes/);
    expect(screen.getByText("The other games, worked out from the blinds")).toBeInTheDocument();
    next();
    expect(step()).toMatch(/3 of 6 · The table/);
    fireEvent.click(screen.getByRole("switch", { name: "Straddles" }));
    fireEvent.click(screen.getByRole("button", { name: "Double" }));
    fireEvent.click(screen.getByRole("button", { name: "More: seats" }));
    next();
    expect(step()).toMatch(/4 of 6 · Bomb pots/);
    fireEvent.click(screen.getByRole("button", { name: "When I call one" }));
    next();
    expect(step()).toMatch(/5 of 6 · Side games/);
    fireEvent.click(screen.getByRole("switch", { name: "Nit game" }));
    expect(screen.getByLabelText("Buttons")).toHaveAttribute("placeholder", "players + 2");
    fireEvent.change(screen.getByLabelText(/^Each button/), { target: { value: "1" } });
    next();
    expect(step()).toMatch(/6 of 6 · Review/);
    const review = document.querySelector(".review") as HTMLElement;
    expect(within(review).getByText("Pot-limit Omaha")).toBeInTheDocument();
    expect(within(review).getByText(/straddles to double/)).toBeInTheDocument();
    expect(within(review).getByText(/When you call one/)).toBeInTheDocument();
    expect(within(review).getByText("Nit players + 2 × $1")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Start the game/ }));
    await vi.waitFor(() => expect(navigate).toHaveBeenCalledWith("/g/g1"));
    const [url, body] = post.mock.calls[0] as [
      string,
      { name: string; settings: { seats: number } },
    ];
    expect(url).toBe("/api/games");
    expect(body.name).toBe("Sunday Hold'em");
    // PLO seats 10 at most; the stepper started at 9.
    expect(body.settings.seats).toBe(10);
    expect((body.settings as unknown as { sideGames: unknown }).sideGames).toEqual([
      { id: "nit", config: { buttons: null, amount: 100 } },
    ]);
  });

  it("Edit on a review line goes to its step, and Next comes back", () => {
    sheet();
    fireEvent.change(screen.getByLabelText("Name"), { target: { value: "Sunday" } });
    for (let i = 0; i < 5; i++) next();
    expect(step()).toMatch(/Review/);
    fireEvent.click(screen.getByRole("button", { name: "Edit stakes" }));
    expect(step()).toMatch(/2 of 6 · Stakes/);
    expect(screen.getByRole("button", { name: "Back to review" })).toBeInTheDocument();
    next();
    expect(step()).toMatch(/6 of 6 · Review/);
  });

  it("Back goes a step back, and Cancel on the first step closes", () => {
    const onClose = vi.fn();
    render(
      <MemoryRouter>
        <NewGameSheet onClose={onClose} />
      </MemoryRouter>,
    );
    fireEvent.change(screen.getByLabelText("Name"), { target: { value: "Sunday" } });
    next();
    fireEvent.click(screen.getByRole("button", { name: "Back" }));
    expect(step()).toMatch(/1 of 6/);
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(onClose).toHaveBeenCalled();
  });
});

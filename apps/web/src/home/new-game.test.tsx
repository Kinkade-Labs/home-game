import { fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { vi } from "vitest";
import { NewGameSheet } from "./new-game";
import {
  firstProblem,
  gameStakes,
  initialDraft,
  PLAYABLE,
  reviewLines,
  seatCap,
  sideWorks,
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
    // The name is optional: a game without one is known by what it plays.
    expect(stepProblem(d, 0)).toBeNull();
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
    // Rebuys go through, and match the biggest stack, unless the host says otherwise.
    expect(s).toMatchObject({ autoRebuys: true, matchStack: true });
    expect(toSettings({ ...d, autoRebuys: false, matchStack: false })).toMatchObject({
      autoRebuys: false,
      matchStack: false,
    });
    // Straddles only where a game allows them.
    expect(toSettings({ ...d, straddles: 2 }).straddles).toBe(2);
    expect(toSettings({ ...d, game: "celestial", straddles: 2 }).straddles).toBe(0);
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

describe("start a game: stud and triple draw", () => {
  it("offers them as main games and on dealer's choice's menu, never ¡Destino!", () => {
    expect(PLAYABLE.map((g) => g.id)).toEqual(expect.arrayContaining(["stud", "27td"]));
    expect(PLAYABLE.map((g) => g.id)).not.toContain("destino");
    expect(initialDraft().menu).not.toContain("destino");
    sheet();
    expect(screen.getByRole("button", { name: "Seven-card stud" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "2-7 triple draw" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Destino/ })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: /^Dealer's choice/ }));
    expect(screen.getByRole("button", { name: "Stud" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "2-7" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.queryByRole("button", { name: "Destino" })).toBeNull();
  });

  it("double-board PLO bomb pots are on dealer's choice's menu, and can come off it", () => {
    const d = { ...initialDraft(), mode: "dealers-choice" as const };
    const game = toSettings(d).game;
    expect(game.mode === "dealers-choice" && game.gameTypes).toContain("plo-double-board");
    // It plays as PLO: one line of stakes for the two.
    expect(gameStakes(d).filter((l) => l.game.id === "plo")).toHaveLength(1);
    sheet();
    fireEvent.click(screen.getByRole("button", { name: /^Dealer's choice/ }));
    const option = screen.getByRole("button", { name: "Double-board PLO" });
    expect(option).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByLabelText(/^Bomb pot ante/)).toHaveValue("5");
    fireEvent.click(option);
    expect(option).toHaveAttribute("aria-pressed", "false");
    expect(screen.queryByLabelText(/^Bomb pot ante/)).toBeNull();
    // Set here, it's what the picks play at, with bomb pots otherwise off.
    const ten = { ...d, bomb: { ...d.bomb, ante: "10" } };
    expect(toSettings(ten)).toMatchObject({ bombPot: { ante: 1000 }, repeatingBombPots: [] });
    expect(stepProblem({ ...d, bomb: { ...d.bomb, ante: "x" } }, 0)).toMatch(/ante/);
  });

  it("works their stakes out from the blinds, and the host can change them", () => {
    const d = { ...initialDraft(), name: "Sunday", smallBlind: "1", bigBlind: "2" };
    const text = (draft: typeof d, id: string) =>
      gameStakes(draft).find((l) => l.game.id === id)?.text;
    expect(text(d, "stud")).toBe("$0.50 ante · $1 bring-in · $2 smallest bet");
    expect(text(d, "27td")).toBe("$1/$2 blinds");
    expect(gameStakes(d).some((l) => l.game.id === "destino")).toBe(false);
    const edited = { ...d, amounts: { stud: { ante: "1", smallBet: "4" } } };
    expect(text(edited, "stud")).toBe("$1 ante · $1 bring-in · $4 smallest bet");
    expect(toSettings(edited).stakesByGame).toEqual({ stud: { ante: 100, smallBet: 400 } });
  });

  it("stud seats as many as the table: more than seven in, players sit a hand out in turn", () => {
    const d = { ...initialDraft(), name: "Sunday", game: "stud", seats: 9 };
    expect(seatCap(d)).toBe(10);
    expect(stepProblem(d, 2)).toBeNull();
    expect(toSettings(d).game).toEqual({ mode: "fixed", gameType: "stud" });
  });

  it("side games only where they work: no SB bounty in stud, no 7-2 in draw; no straddles", () => {
    const studDraft = { ...initialDraft(), name: "Sunday", game: "stud" };
    expect(sideWorks(studDraft, "sb-bounty")).toBe(false);
    expect(sideWorks(studDraft, "bounty")).toBe(true);
    const draw = { ...studDraft, game: "27td" };
    expect(sideWorks(draw, "seven-deuce")).toBe(false);
    expect(toSettings({ ...draw, straddles: 2 }).straddles).toBe(0);
  });

  it("the table step says stud deals seven when more are seated", () => {
    sheet();
    fireEvent.change(screen.getByLabelText("Name"), { target: { value: "Stud night" } });
    fireEvent.click(screen.getByRole("button", { name: "Seven-card stud" }));
    next();
    next();
    expect(step()).toMatch(/3 of 6 · The table/);
    expect(
      screen.getByText(/Seven-card stud deals seven: with more in, the player on the button/),
    ).toBeInTheDocument();
    expect(screen.getByRole("switch", { name: "Straddles" })).toBeDisabled();
    expect(screen.getByText("Ask at an all-in, in games with a board")).toBeInTheDocument();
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
    // A name if you like (it's optional).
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
    // The nit game is played by the round, voted for at the table.
    expect(screen.queryByRole("switch", { name: "Nit game" })).toBeNull();
    fireEvent.click(screen.getByRole("switch", { name: "Bounty" }));
    next();
    expect(step()).toMatch(/6 of 6 · Review/);
    const review = document.querySelector(".review") as HTMLElement;
    expect(within(review).getByText("Pot-limit Omaha")).toBeInTheDocument();
    expect(within(review).getByText(/straddles to double/)).toBeInTheDocument();
    expect(within(review).getByText(/When you call one/)).toBeInTheDocument();
    expect(within(review).getByText(/^Bounty 3 × /)).toBeInTheDocument();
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
    expect((body.settings as unknown as { sideGames: { id: string }[] }).sideGames).toMatchObject([
      { id: "bounty" },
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

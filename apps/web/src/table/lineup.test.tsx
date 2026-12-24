import { defaultSettings, GAME_TYPES, menuOptions, type TableView } from "@home-game/dealer";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { vi } from "vitest";
import { LineupSheet, NextStrip } from "./lineup";
import {
  addSummary,
  commandFor,
  coverOf,
  handsLabel,
  type LineupShow,
  moved,
  nextLine,
  nextText,
  showOf,
  stakesLine,
} from "./lineup-model";

const show = (o: Partial<LineupShow> = {}): LineupShow => ({
  main: { title: "No-limit Hold'em", detail: "$1/$2 blinds · straddles: off" },
  rows: [
    {
      id: "e1",
      from: 85,
      to: 85,
      title: "PLO bomb pot",
      detail: "Two boards · $5 ante",
      bomb: true,
    },
    {
      id: "e2",
      from: 86,
      to: 93,
      title: "An orbit of Pot-limit Omaha",
      detail: "8 hands · one each on the button",
      bomb: false,
    },
    {
      id: "e3",
      from: 94,
      to: 96,
      title: "3 hands of Celestial",
      detail: "Antes",
      bomb: false,
    },
  ],
  repeats: [],
  next: 85,
  orbit: 8,
  after: 97,
  ...o,
});
const name = (id: string | null) => (id ? (GAME_TYPES[id]?.name ?? id) : "");

describe("the lineup, as words", () => {
  it("says which hands each line covers", () => {
    expect(handsLabel({ from: 85, to: 85 }, 85)).toEqual(["Next hand", "85"]);
    expect(handsLabel({ from: 86, to: 93 }, 85)).toEqual(["Hands", "86–93"]);
    expect(handsLabel({ from: 85, to: 87, left: 3 }, 85)).toEqual(["Now", "to 87"]);
  });

  it("moves a line up or down, and not past either end", () => {
    const ids = ["e1", "e2", "e3"];
    expect(moved(ids, "e2", -1)).toEqual(["e2", "e1", "e3"]);
    expect(moved(ids, "e2", 1)).toEqual(["e1", "e3", "e2"]);
    expect(moved(ids, "e1", -1)).toBe(ids);
    expect(moved(ids, "e3", 1)).toBe(ids);
  });

  it("says what adding a game or a bomb pot will do", () => {
    const s = show();
    const orbit = {
      kind: "game",
      game: "plo",
      length: { kind: "orbit" },
      start: { kind: "after" },
    } as const;
    expect(coverOf(orbit, s)).toEqual({ from: 97, to: 104 });
    expect(addSummary(orbit, s, name)).toBe(
      "An orbit of Pot-limit Omaha, hands 97–104. Everyone's asked “Sit this one out?” before each hand.",
    );
    const main = { ...orbit, length: { kind: "main" }, start: { kind: "next" } } as const;
    expect(addSummary(main, s, name)).toBe(
      "Pot-limit Omaha from now on: it becomes the main game from hand 85.",
    );
    const every = {
      kind: "bomb",
      game: "plo",
      twoBoards: true,
      ante: 500,
      start: { kind: "every", n: 10 },
    } as const;
    expect(addSummary(every, s, (id) => (id ? (GAME_TYPES[id]?.short ?? id) : ""))).toMatch(
      /^PLO bomb pot, two boards · \$5 ante, every 10 hands\./,
    );
  });

  it("the Next strip: the first line, then the next and how many more", () => {
    expect(nextLine(show())).toEqual({
      label: "Next",
      what: "PLO bomb pot · two boards",
      more: "then an orbit of Pot-limit Omaha · +1",
    });
    expect(nextLine(show({ rows: [] }))).toBeNull();
  });
});

describe("the lineup, from the table's view", () => {
  const view = {
    handNumber: 84,
    seats: ["marcus", "dev", "hunter", null].map((p, seat) =>
      p ? { seat, player: p, stack: 20_000, sittingOut: false, away: false, leaving: false } : null,
    ),
    settings: defaultSettings({
      repeatingBombPots: [{ gameType: "plo", boards: 2, ante: 500, every: 10 }],
    }),
    lineup: {
      main: { mode: "fixed", gameType: "nlhe" },
      entries: [
        {
          id: "e1",
          play: { kind: "bomb-pot", bomb: { gameType: "plo", boards: 2, ante: 500 } },
          wait: 0,
          source: { kind: "host" },
          handsLeft: null,
          fromHand: 85,
          toHand: 85,
          hands: 1,
          started: false,
        },
        {
          id: "e2",
          play: { kind: "game", gameType: "plo", length: { kind: "orbit" } },
          wait: 0,
          source: { kind: "host" },
          handsLeft: null,
          fromHand: 86,
          toHand: 88,
          hands: 3,
          started: false,
        },
      ],
      repeating: [
        {
          gameType: "plo",
          boards: 2,
          ante: 500,
          every: 10,
          index: 0,
          handsSince: 3,
          dueHand: 87,
          playsAt: 89,
          queued: false,
        },
      ],
      next: { gameType: "plo", bomb: { boards: 2, ante: 500 }, main: false, entryId: "e1" },
    },
  } as unknown as TableView;

  it("words each entry, with the hands it covers", () => {
    const s = showOf(view, (p) => p);
    expect(s.next).toBe(85);
    expect(s.orbit).toBe(3);
    expect(s.after).toBe(89);
    expect(s.rows.map((r) => [r.title, r.detail, r.from, r.to])).toEqual([
      ["PLO bomb pot", "Two boards · $5 ante", 85, 85],
      ["An orbit of Pot-limit Omaha", "3 hands · one each on the button", 86, 88],
    ]);
    expect(s.repeats[0]?.detail).toBe(
      "Two boards · $5 ante · due at hand 87, mid-orbit: it waits and plays at hand 89",
    );
  });

  it("turns an addition into the table's command", () => {
    expect(
      commandFor(
        { kind: "game", game: "plo", length: { kind: "hands", n: 3 }, start: { kind: "in", n: 2 } },
        view,
      ),
    ).toEqual({
      type: "lineup-add",
      play: { kind: "game", gameType: "plo", length: { kind: "hands", hands: 3 } },
      start: { kind: "in", hands: 2 },
    });
    expect(
      commandFor(
        {
          kind: "bomb",
          game: "plo",
          twoBoards: true,
          ante: 500,
          length: { kind: "hands", n: 4 },
          start: { kind: "next" },
          counts: true,
        },
        view,
      ),
    ).toEqual({
      type: "lineup-add",
      play: {
        kind: "bomb-pot",
        bomb: { gameType: "plo", boards: 2, ante: 500 },
        length: { kind: "hands", hands: 4 },
        counts: true,
      },
      start: { kind: "next" },
    });
    const every = commandFor(
      { kind: "bomb", game: null, twoBoards: false, ante: 300, start: { kind: "every", n: 6 } },
      view,
      "0",
    );
    expect(every.type === "settings" && every.settings.repeatingBombPots).toEqual([
      { gameType: null, boards: 1, ante: 300, every: 6 },
    ]);
  });
});

describe("the lineup sheet", () => {
  const sheet = (o: Partial<Parameters<typeof LineupSheet>[0]> = {}) => {
    const props = {
      show: show(),
      games: Object.values(GAME_TYPES),
      bombGames: [GAME_TYPES.nlhe, GAME_TYPES.plo].flatMap((g) => (g ? [g] : [])),
      mainChoice: { mode: "fixed", gameType: "nlhe" } as const,
      bigBlind: 200,
      bombAnte: 500,
      stakesLine: "$1/$2 blinds · straddles: off",
      onAdd: vi.fn(),
      onMove: vi.fn(),
      onRemove: vi.fn(),
      onRemoveRepeat: vi.fn(),
      onMain: vi.fn(),
      onClose: vi.fn(),
      ...o,
    };
    render(<LineupSheet {...props} />);
    return props;
  };

  it("anyone else looks, asks the host, and can take it back", () => {
    const onWithdraw = vi.fn();
    const ideas = [
      { id: "p1", who: "You", mine: true, title: "PLO bomb pot", when: "Next hand" },
      { id: "p2", who: "Dev", mine: false, title: "¡Destino! $20", when: "After the lineup" },
    ];
    const p = sheet({ host: false, hostName: "Hunter", ideas, onWithdraw });
    expect(screen.queryByRole("button", { name: /^(Move|Remove|Yes|No) / })).toBeNull();
    expect(screen.queryByText("Change")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Take back" }));
    expect(onWithdraw).toHaveBeenCalledTimes(1);
    // One tap for an orbit of another game, after what's lined up; the main game isn't offered.
    expect(screen.queryByRole("button", { name: "Propose No-limit Hold'em" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Propose Celestial" }));
    expect(p.onAdd).toHaveBeenLastCalledWith({
      kind: "game",
      game: "celestial",
      length: { kind: "orbit" },
      start: { kind: "after" },
    });
    fireEvent.click(screen.getByRole("button", { name: /^Bomb pot/ }));
    // Only the host sets up one that keeps coming back.
    expect(screen.queryByText(/Every N hands/)).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Ask Hunter" }));
    expect(p.onAdd).toHaveBeenCalledTimes(2);
  });

  it("the host says yes or no to an idea", () => {
    const onIdea = vi.fn();
    sheet({
      onIdea,
      ideas: [{ id: "p2", who: "Dev", mine: false, title: "An orbit of PLO", when: "Next hand" }],
    });
    fireEvent.click(screen.getByRole("button", { name: "Yes to An orbit of PLO" }));
    expect(onIdea).toHaveBeenLastCalledWith("p2", true);
    fireEvent.click(screen.getByRole("button", { name: "No to An orbit of PLO" }));
    expect(onIdea).toHaveBeenLastCalledWith("p2", false);
  });

  it("lists what's coming in order, with the hands each covers", () => {
    sheet();
    const items = within(screen.getByRole("list")).getAllByRole("listitem");
    expect(items.map((li) => li.getAttribute("data-id"))).toEqual(["e1", "e2", "e3"]);
    expect(items[0]).toHaveTextContent("Next hand85PLO bomb pot");
    expect(items[1]).toHaveTextContent("Hands86–93An orbit of Pot-limit Omaha");
  });

  it("reorders and removes", () => {
    const p = sheet();
    fireEvent.click(screen.getByRole("button", { name: "Move 3 hands of Celestial up" }));
    expect(p.onMove).toHaveBeenLastCalledWith("e3", 1);
    fireEvent.click(screen.getByRole("button", { name: "Move PLO bomb pot down" }));
    expect(p.onMove).toHaveBeenLastCalledWith("e1", 1);
    expect(screen.getByRole("button", { name: "Move PLO bomb pot up" })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Remove An orbit of Pot-limit Omaha" }));
    expect(p.onRemove).toHaveBeenCalledWith("e2");
  });

  it("adds a few hands of a game after the lineup", () => {
    const p = sheet();
    fireEvent.click(screen.getByRole("button", { name: "+ Add to the lineup" }));
    fireEvent.click(screen.getByRole("button", { name: "Celestial" }));
    fireEvent.click(screen.getByRole("button", { name: /^A few hands/ }));
    fireEvent.click(screen.getByRole("button", { name: "More hands" }));
    expect(screen.getByText(/^4 hands of Celestial, hands 97–100\./)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Add" }));
    expect(p.onAdd).toHaveBeenCalledWith({
      kind: "game",
      game: "celestial",
      length: { kind: "hands", n: 4 },
      start: { kind: "after" },
    });
    // Back on the lineup.
    expect(screen.getByRole("heading", { name: "Lineup" })).toBeInTheDocument();
  });

  it("adds a few hands of double-board PLO, counting only when it's ticked", () => {
    const p = sheet();
    fireEvent.click(screen.getByRole("button", { name: "+ Add to the lineup" }));
    fireEvent.click(screen.getByRole("button", { name: /^Double-board PLO/ }));
    expect(
      screen.getByText(/^3 PLO bomb pots, two boards · \$5 ante, hands 97–99\./),
    ).toBeVisible();
    const tick = screen.getByRole("checkbox", { name: /^Count these hands/ });
    expect(tick).not.toBeChecked();
    fireEvent.click(tick);
    fireEvent.click(screen.getByRole("button", { name: /^Next hand/ }));
    fireEvent.click(screen.getByRole("button", { name: "Add" }));
    expect(p.onAdd).toHaveBeenCalledWith({
      kind: "bomb",
      game: "plo",
      twoBoards: true,
      ante: 500,
      length: { kind: "hands", n: 3 },
      start: { kind: "next" },
      counts: true,
    });
  });

  it("from now on it's the main game: nothing to tick", () => {
    sheet();
    fireEvent.click(screen.getByRole("button", { name: "+ Add to the lineup" }));
    fireEvent.click(screen.getByRole("button", { name: /^From now on/ }));
    expect(screen.queryByRole("checkbox")).toBeNull();
  });

  it("goes from bomb pots as the main game back to plain PLO", () => {
    const p = sheet({
      show: show({ main: { title: "PLO bomb pots", detail: "" } }),
      mainChoice: { mode: "fixed", gameType: "plo", bomb: { boards: 2, ante: 500 } },
    });
    fireEvent.click(screen.getByRole("button", { name: /^PLO bomb pots/ }));
    expect(screen.getByRole("button", { name: /^PLO bomb pots/, pressed: true })).toBeVisible();
    expect(screen.getByRole("button", { name: "Save" })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Pot-limit Omaha" }));
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(p.onMain).toHaveBeenCalledWith({ mode: "fixed", gameType: "plo" });
  });

  it("adds a bomb pot that keeps coming back", () => {
    const p = sheet();
    fireEvent.click(screen.getByRole("button", { name: /^\+ A bomb pot/ }));
    fireEvent.click(screen.getByRole("button", { name: /^Every N hands/ }));
    fireEvent.click(screen.getByRole("button", { name: "Bigger ante" }));
    fireEvent.click(screen.getByRole("button", { name: "Add repeating bomb pot" }));
    expect(p.onAdd).toHaveBeenCalledWith(
      {
        kind: "bomb",
        game: "plo",
        twoBoards: true,
        ante: 700,
        start: { kind: "every", n: 10 },
      },
      undefined,
    );
  });

  it("changes a repeating bomb pot in place", () => {
    const p = sheet({
      show: show({
        repeats: [
          {
            id: "0",
            title: "PLO bomb pot every 10 hands",
            detail: "Two boards · $5 ante · next at hand 90",
            every: 10,
            game: "plo",
            twoBoards: true,
            ante: 500,
          },
        ],
      }),
    });
    fireEvent.click(screen.getByRole("button", { name: "Edit" }));
    fireEvent.click(screen.getByRole("button", { name: "Fewer hands between" }));
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(p.onAdd).toHaveBeenCalledWith(
      { kind: "bomb", game: "plo", twoBoards: true, ante: 500, start: { kind: "every", n: 9 } },
      "0",
    );
  });

  it("changes the main game", () => {
    const p = sheet();
    fireEvent.click(screen.getByRole("button", { name: /No-limit Hold'em/ }));
    expect(screen.getByRole("button", { name: "Save" })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: /^Dealer's choice/ }));
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(p.onMain).toHaveBeenCalledWith({
      mode: "dealers-choice",
      gameTypes: menuOptions().map((g) => g.id),
    });
  });

  it("the host changes the bomb pot ante, for dealer's choice and as the main game", () => {
    const gameTypes = ["nlhe", "plo-double-board"];
    const p = sheet({ mainChoice: { mode: "dealers-choice", gameTypes } });
    fireEvent.click(screen.getByText("Change"));
    expect(screen.getByRole("button", { name: "Save" })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Bigger ante" }));
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(p.onMain).toHaveBeenLastCalledWith({ mode: "dealers-choice", gameTypes }, 700);
    fireEvent.click(screen.getByText("Change"));
    fireEvent.click(screen.getByRole("button", { name: /^PLO bomb pots/ }));
    fireEvent.click(screen.getByRole("button", { name: "Smaller ante" }));
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(p.onMain).toHaveBeenLastCalledWith({
      mode: "fixed",
      gameType: "plo",
      bomb: { boards: 2, ante: 300 },
    });
  });

  it("the host puts games on dealer's choice's menu, and takes them off", () => {
    const p = sheet();
    fireEvent.click(screen.getByRole("button", { name: /No-limit Hold'em/ }));
    fireEvent.click(screen.getByRole("button", { name: /^Dealer's choice/ }));
    fireEvent.click(screen.getByRole("button", { name: /^Double-board PLO bomb pot/ }));
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(p.onMain).toHaveBeenCalledWith({
      mode: "dealers-choice",
      gameTypes: menuOptions()
        .map((g) => g.id)
        .filter((id) => id !== "plo-double-board"),
    });
  });

  it("offers stud and triple draw to line up and as the main game, never ¡Destino!", () => {
    sheet();
    fireEvent.click(screen.getByRole("button", { name: "+ Add to the lineup" }));
    expect(screen.getByRole("button", { name: "Seven-card stud" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "2-7 triple draw" })).toBeInTheDocument();
    // ¡Destino! is its own entry, with a stake: never a game to play for a few hands.
    expect(screen.queryByRole("button", { name: "¡Destino!" })).toBeNull();
    expect(screen.getByRole("button", { name: /^¡Destino!…/ })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Back to the lineup" }));
    fireEvent.click(screen.getByRole("button", { name: /No-limit Hold'em/ }));
    expect(screen.getByRole("button", { name: "Seven-card stud" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "¡Destino!" })).toBeNull();
  });

  it("adds a hand of ¡Destino! for a stake: ten big blinds to start, quick stakes, when", () => {
    const p = sheet();
    fireEvent.click(screen.getByRole("button", { name: "+ Add to the lineup" }));
    fireEvent.click(screen.getByRole("button", { name: /^¡Destino!…/ }));
    expect(screen.getByRole("heading", { name: "¡Destino!" })).toBeInTheDocument();
    // $2 big blind: $20.
    expect(
      screen.getByRole("button", { name: "Set ¡Destino! $20 for next hand" }),
    ).toBeInTheDocument();
    expect(screen.getByText(/^¡Destino! for \$20 each, hand 85\./)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "$50" }));
    fireEvent.click(screen.getByRole("button", { name: "Bigger stake" }));
    fireEvent.click(screen.getByRole("button", { name: /^After the lineup/ }));
    expect(screen.getByText(/^¡Destino! for \$52 each, hand 97\./)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Set ¡Destino! $52 for after the lineup" }));
    expect(p.onAdd).toHaveBeenCalledWith({
      kind: "destino",
      stake: 5_200,
      start: { kind: "after" },
    });
    expect(screen.getByRole("heading", { name: "Lineup" })).toBeInTheDocument();
  });

  it("lists a ¡Destino! entry with its stake", () => {
    sheet({
      show: show({
        rows: [
          {
            id: "e9",
            from: 85,
            to: 85,
            title: "¡Destino! $20",
            detail: "One hand · everyone opts in · winner takes all",
            bomb: false,
            destino: true,
          },
        ],
      }),
    });
    const item = within(screen.getByRole("list")).getByRole("listitem");
    expect(item).toHaveTextContent("Next hand85¡Destino! $20One hand · everyone opts in");
  });
});

describe("¡Destino! in the lineup, from the table's view", () => {
  const view = {
    handNumber: 90,
    seats: ["marcus", "dev", "hunter"].map((p, seat) => ({
      seat,
      player: p,
      stack: 20_000,
      sittingOut: false,
      away: false,
      leaving: false,
    })),
    settings: defaultSettings(),
    stakesByGame: {},
    lineup: {
      main: { mode: "fixed", gameType: "nlhe" },
      entries: [
        {
          id: "e4",
          play: { kind: "destino", stake: 2_000 },
          wait: 0,
          source: { kind: "host" },
          handsLeft: null,
          fromHand: 91,
          toHand: 91,
          hands: 1,
          started: false,
        },
      ],
      repeating: [],
      next: { gameType: "destino", bomb: null, main: false, entryId: "e4", stake: 2_000 },
    },
  } as unknown as TableView;

  it("words the entry, the Next strip and the offer", () => {
    const s = showOf(view, (p) => p);
    expect(s.rows.map((r) => [r.title, r.detail, r.destino])).toEqual([
      ["¡Destino! $20", "One hand · everyone opts in · winner takes all", true],
    ]);
    expect(nextLine(s)).toEqual({ label: "Next hand", what: "¡Destino! $20", more: null });
    expect(nextText(view, view.lineup.next as NonNullable<TableView["lineup"]["next"]>)).toBe(
      "¡Destino! $20 · winner takes all",
    );
  });

  it("sends the host's ¡Destino! as a lineup entry with its stake", () => {
    expect(
      commandFor({ kind: "destino", stake: 5_000, start: { kind: "in", n: 3 } }, view),
    ).toEqual({
      type: "lineup-add",
      play: { kind: "destino", stake: 5_000 },
      start: { kind: "in", hands: 3 },
    });
  });

  it("says a pot-limit main game's stakes", () => {
    const stud = {
      ...view,
      lineup: { ...view.lineup, main: { mode: "fixed", gameType: "stud" } },
      stakesByGame: {
        stud: { blinds: null, ante: 50, bringIn: 100, smallBet: 200, bigBet: 400 },
      },
    } as unknown as TableView;
    expect(stakesLine(stud)).toBe("$0.50 ante · $1 bring-in · $2 smallest bet");
    const draw = {
      ...stud,
      lineup: { ...view.lineup, main: { mode: "fixed", gameType: "27td" } },
      stakesByGame: {
        "27td": {
          blinds: { small: 100, big: 200 },
          ante: 0,
          bringIn: 0,
          smallBet: 200,
          bigBet: 400,
        },
      },
    } as unknown as TableView;
    expect(stakesLine(draw)).toBe("$1/$2 blinds");
  });
});

describe("the Next strip", () => {
  it("is a button for the host and words for everyone else", () => {
    const onOpen = vi.fn();
    const { rerender } = render(<NextStrip show={show()} canOpen onOpen={onOpen} />);
    fireEvent.click(screen.getByRole("button", { name: /^Next: PLO bomb pot/ }));
    expect(onOpen).toHaveBeenCalled();
    rerender(<NextStrip show={show()} canOpen={false} onOpen={onOpen} />);
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.getByLabelText("Next")).toHaveTextContent("NextPLO bomb pot · two boards");
  });
});

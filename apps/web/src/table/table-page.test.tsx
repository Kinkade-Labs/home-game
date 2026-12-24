import { practice, seededRandom, tableView, wake } from "@home-game/dealer";
import { DEFAULT_PLAYER_SETTINGS } from "@home-game/protocol";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { vi } from "vitest";
import { TablePage } from "./table-page";
import { useTable } from "./use-table";

vi.mock("./use-table", () => ({ useTable: vi.fn() }));
vi.mock("../me", () => ({ useMe: () => ({ me: { settings: DEFAULT_PLAYER_SETTINGS } }) }));

afterEach(() => {
  localStorage.removeItem("home-game.chat-window");
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

function renderPractice(phone: boolean, nit = false) {
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      disconnect() {}
    },
  );
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: phone && query.includes("max-width"),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }));
  const viewport = Object.assign(new EventTarget(), { height: 844, offsetTop: 0 });
  vi.stubGlobal("innerHeight", 844);
  vi.stubGlobal("visualViewport", viewport);
  const scenario = practice.freePlay("nlhe-9");
  if (nit) scenario.settings.sideGames.push({ id: "nit", config: { buttons: 2, amount: 100 } });
  const table = practice.openPractice("t", scenario, "hunter", 0);
  const first = wake(table.state, { now: 0, random: seededRandom(1) });
  const data = {
    view: tableView(first.state, "hunter"),
    you: "hunter",
    players: {},
    practice: { ...scenario, scenario: scenario.id },
    chat: [{ seq: 1, username: "ann", text: "Hey", at: 1 }],
    log: first.events.map((event, seq) => ({ event, seq, at: seq })),
    mine: {},
    offset: 0,
  };
  const command = vi.fn().mockResolvedValue(undefined);
  vi.mocked(useTable).mockReturnValue({
    data,
    connection: "open",
    failures: 0,
    command,
    say: vi.fn(),
    sendRaw: vi.fn(),
  });
  const { container, unmount, rerender } = render(
    <MemoryRouter>
      <TablePage practice />
    </MemoryRouter>,
  );
  return {
    container,
    data,
    viewport,
    unmount,
    command,
    redraw: () =>
      rerender(
        <MemoryRouter>
          <TablePage practice />
        </MemoryRouter>,
      ),
  };
}

it.each([
  ["Rat Jack", "jack"],
  ["From the Ashes", "sol"],
  ["Steaming", "dumpling"],
  ["You Rat", "sam"],
  ["Cocky", "connor"],
  ["Gotcha", "hunter"],
  ["Screw You", "angst"],
  ["Lisan al-Ghaib", "sandworm"],
  ["Running Cold", "chilly"],
  ["Suck Out", "vacuum"],
  ["Sloth", "sloth"],
])("sends %s to the seat you tapped", (label, kind) => {
  const { container, command } = renderPractice(true);
  const seat = container.querySelector<HTMLButtonElement>(".seat[data-p]");
  if (!seat) throw new Error("Expected an occupied seat");
  fireEvent.click(seat);
  fireEvent.click(screen.getByRole("button", { name: label }));
  expect(command).toHaveBeenCalledWith({ type: "react", to: seat.dataset.p, kind });
});

it("asks a seated player who hasn't answered about a nit round, until they have", () => {
  const { container, command, data, redraw } = renderPractice(true);
  const vote = {
    game: "nit",
    config: { buttons: null, amount: 100 },
    by: "bot:ace",
    answers: { "bot:ace": true } as Record<string, boolean>,
    deadline: Date.now() + 60_000,
    needed: 5,
  };
  const room = () => container.querySelector(".room");
  expect(room()).not.toHaveAttribute("data-ask", "round");
  data.view = { ...data.view, hand: null, roundVote: vote };
  redraw();
  expect(room()).toHaveAttribute("data-ask", "round");
  const bar = container.querySelector("#roundbar") as HTMLElement;
  expect(bar).toHaveTextContent("Nit round? 11 buttons, $1 each");
  fireEvent.click(within(bar).getByRole("button", { name: "Yes" }));
  expect(command).toHaveBeenLastCalledWith({ type: "round-vote", yes: true });
  const answers = { ...vote.answers, hunter: true };
  data.view = { ...data.view, roundVote: { ...vote, answers } };
  redraw();
  expect(room()).not.toHaveAttribute("data-ask", "round");
});

it.each([true, false])("opens one chat and clears unread messages (phone %s)", (phone) => {
  const { container, data, viewport } = renderPractice(phone);
  act(() =>
    vi
      .mocked(useTable)
      .mock.lastCall?.[1].onChat?.({ seq: 1, username: "ann", text: "Hey", at: 1 }, data),
  );
  expect(container.querySelector(phone ? ".top" : ".main")).toContainElement(
    container.querySelector(".hand-feed"),
  );
  const chat = screen.getByRole("button", { name: "Chat, 1 unread" });
  expect(chat.closest(phone ? ".chat-anchor" : ".tools")).toBeTruthy();
  if (phone) fireEvent.click(chat);
  else fireEvent.keyDown(document.body, { key: "/" });
  expect(container.querySelector(".room")).toHaveAttribute("data-panel", "chat");
  const panel = screen.getByRole("region", { name: "Chat" });
  const input = screen.getByRole("textbox", { name: "Message" });
  expect(panel).toContainElement(input);
  expect(panel).toHaveTextContent("Hey");
  expect(screen.getByRole("button", { name: "Chat" })).toHaveAttribute("aria-pressed", "true");
  if (phone) {
    expect(input).not.toHaveFocus();
    input.focus();
    viewport.height = 470;
    viewport.dispatchEvent(new Event("resize"));
    expect(panel.style.bottom).toBe("374px");
    viewport.offsetTop = 20;
    viewport.dispatchEvent(new Event("scroll"));
    expect(panel.style.bottom).toBe("354px");
    fireEvent.click(screen.getByRole("button", { name: "Close chat" }));
    viewport.dispatchEvent(new Event("resize"));
    expect(panel.style.bottom).toBe("");
  } else {
    expect(input).toHaveFocus();
  }
});

it.each([true, false])(
  "keeps practice and the full side-game strip in Game info on phones (phone %s)",
  (phone) => {
    const { container } = renderPractice(phone);
    const title = screen.getByRole("button", { name: "Game info" });
    expect(title).toHaveTextContent(phone ? "NLHE $1/$2" : "9-handed Hold'em");
    const main = container.querySelector(".main");
    const info = screen.getByRole("region", { name: "Game info" });
    for (const selector of [".practice", ".strip"]) {
      expect(Boolean(main?.querySelector(selector))).toBe(!phone);
      expect(Boolean(info.querySelector(selector))).toBe(phone);
    }
    if (phone) {
      expect(title).not.toHaveTextContent(/hand 1/i);
      fireEvent.click(title);
      expect(info).toHaveTextContent("9-handed Hold'em");
      expect(info).toHaveTextContent("Hand 1");
      fireEvent.click(screen.getByRole("button", { name: /Playing with bots/ }));
      expect(info).toHaveTextContent("The bots rebuy");
    }
  },
);

it("remembers a floating chat and its bounds, then remembers docking it", () => {
  const button = (name: string) => screen.getByRole("button", { name });
  const chat = () => screen.getByRole("region", { name: "Chat" });
  const first = renderPractice(false);
  fireEvent.click(button("Chat"));
  const input = screen.getByRole("textbox", { name: "Message" });
  fireEvent.change(input, { target: { value: "Hello" } });
  fireEvent.click(button("Pop out chat"));
  expect(chat()).toHaveAttribute("data-floating");
  expect(input).toHaveValue("Hello");
  const drag = (selector: string, x: number, y: number) => {
    const handle = chat().querySelector(selector) as HTMLElement;
    handle.setPointerCapture = vi.fn();
    fireEvent.pointerDown(handle, { pointerId: 1, button: 0, clientX: 0, clientY: 0 });
    fireEvent.pointerMove(handle, { pointerId: 1, clientX: x, clientY: y });
    fireEvent.lostPointerCapture(handle, { pointerId: 1 });
  };
  drag(".sh-h", -2000, -2000);
  drag(".chat-resize", 50, 30);
  const bounds = { left: "0px", top: "0px", width: "430px", height: "450px" };
  expect(chat()).toHaveStyle(bounds);
  first.unmount();

  const second = renderPractice(false);
  fireEvent.click(button("Chat"));
  expect(chat()).toHaveStyle(bounds);
  act(() =>
    vi
      .mocked(useTable)
      .mock.lastCall?.[1].onChat?.({ seq: 2, username: "ann", text: "Hi", at: 2 }, second.data),
  );
  fireEvent.click(button("Close chat"));
  expect(button("Chat")).toHaveAttribute("aria-pressed", "false");
  fireEvent.click(button("Chat"));
  fireEvent.click(button("Dock chat"));
  expect(chat()).not.toHaveAttribute("data-floating");
  second.unmount();

  renderPractice(false);
  fireEvent.click(button("Chat"));
  fireEvent.click(button("Pop out chat"));
  expect(chat()).toHaveStyle(bounds);
});

it("ignores desktop window preferences on the phone", () => {
  localStorage.setItem(
    "home-game.chat-window",
    JSON.stringify({ floating: true, box: { left: 100, top: 150, width: 400, height: 300 } }),
  );
  renderPractice(true);
  fireEvent.click(screen.getByRole("button", { name: "Chat" }));
  expect(screen.queryByRole("button", { name: /Dock chat|Pop out chat/ })).toBeNull();
  expect(screen.getByRole("region", { name: "Chat" }).style.left).toBe("");
});
it.each([
  [true, true],
  [true, false],
  [false, true],
  [false, false],
])("saves feedback without leaving practice (phone %s, shortcut %s)", async (phone, shortcut) => {
  const request = vi.fn().mockResolvedValue(Response.json({ id: "one" }));
  vi.stubGlobal("fetch", request);
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function () {
    this.open = false;
  };
  const { container } = renderPractice(phone);
  if (shortcut) {
    fireEvent.click(screen.getByRole("button", { name: "Report feedback" }));
  } else {
    fireEvent.click(screen.getByRole("button", { name: "Game info" }));
    fireEvent.click(screen.getByRole("button", { name: "Note an issue" }));
  }
  fireEvent.change(screen.getByRole("textbox", { name: "Feedback note" }), {
    target: { value: "Try a bigger clock" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Save" }));
  expect(await screen.findByText("Note saved.")).toBeVisible();
  expect(container.querySelector(".room")).not.toHaveAttribute("data-panel", "info");
  expect(request).toHaveBeenCalledWith(
    "/api/feedback",
    expect.objectContaining({ body: JSON.stringify({ text: "Try a bigger clock" }) }),
  );
});

it.each([true, false])(
  "features the last two nit buttons alongside other games (phone %s)",
  (phone) => {
    const { container } = renderPractice(phone, true);
    // On the phone it's a pill of its own, and the chip by the title is for another game.
    const chip = container.querySelector(phone ? ".nit-banner" : '.main [data-id="nit"]');
    expect(chip).toHaveTextContent(phone ? "Nit game is on· 2 left" : "Nit 2 left");
    if (phone) expect(container.querySelector('.top [data-id="nit"]')).toBeNull();
    expect(chip).toHaveAttribute("data-close", "true");
    expect(container.querySelector('.strip [data-id="seven-deuce"]')).toHaveTextContent("7-2 $2");
  },
);

it.each([true, false])(
  "another viewer's rabbit hunt waits for a local tap each hand (phone %s)",
  (phone) => {
    const { container, data, redraw, command } = renderPractice(phone);
    const hand = data.view.hand;
    if (!hand) throw new Error("Expected a practice hand");
    data.view.hand = {
      ...hand,
      phase: "done",
      toAct: null,
      options: null,
      boards: [["Ac", "7s", "4h"]],
      rabbit: [["5c", "6d"]],
      canRabbit: false,
    };
    data.log = [
      ...data.log,
      { event: { type: "rabbit", boards: [["5c", "6d"]] }, seq: 100, at: 100 },
    ];
    redraw();
    expect(container.querySelectorAll(".rabbit-back")).toHaveLength(2);
    expect(container.querySelector(".rabbit-card")).toBeNull();
    expect(container.querySelector(".hand-feed")).not.toHaveTextContent("Rabbit");
    fireEvent.click(screen.getAllByRole("button", { name: /Rabbit hunt/ })[0] as HTMLElement);
    expect(container.querySelectorAll(".rabbit-card")).toHaveLength(2);
    expect(command).not.toHaveBeenCalled();
    data.view.hand = { ...data.view.hand, number: hand.number + 1 };
    redraw();
    expect(container.querySelectorAll(".rabbit-back")).toHaveLength(2);
    expect(container.querySelector(".rabbit-card")).toBeNull();
  },
);

it("R hunts between hands, but not while you're typing or there's nothing to hunt", () => {
  const { container, data, redraw, command } = renderPractice(false);
  const hand = data.view.hand;
  if (!hand) throw new Error("Expected a practice hand");
  const over = { ...hand, phase: "done" as const, toAct: null, options: null };
  data.view.hand = { ...over, boards: [["Ac", "7s", "4h"]], canRabbit: false };
  redraw();
  fireEvent.keyDown(document.body, { key: "r" });
  expect(command).not.toHaveBeenCalled();
  data.view.hand = { ...data.view.hand, canRabbit: true };
  redraw();
  fireEvent.keyDown(screen.getByRole("textbox", { name: "Message" }), { key: "r" });
  fireEvent.keyDown(document.body, { key: "r", metaKey: true });
  expect(command).not.toHaveBeenCalled();
  fireEvent.keyDown(document.body, { key: "r" });
  expect(command).toHaveBeenCalledWith({ type: "rabbit", hand: hand.number });
  // Someone else's hunt: R looks at it, with nothing to send.
  command.mockClear();
  data.view.hand = {
    ...data.view.hand,
    number: hand.number + 1,
    canRabbit: false,
    rabbit: [["5c", "6d"]],
  };
  redraw();
  expect(container.querySelectorAll(".rabbit-card")).toHaveLength(0);
  fireEvent.keyDown(document.body, { key: "R" });
  expect(container.querySelectorAll(".rabbit-card")).toHaveLength(2);
  expect(command).not.toHaveBeenCalled();
});

it("the first tap requests the runout and displays it when the dealer responds", () => {
  const { container, data, redraw, command } = renderPractice(false);
  const hand = data.view.hand;
  if (!hand) throw new Error("Expected a practice hand");
  data.view.hand = {
    ...hand,
    phase: "done",
    toAct: null,
    options: null,
    boards: [["Ac", "7s", "4h"]],
    canRabbit: true,
  };
  redraw();
  expect(command).not.toHaveBeenCalled();
  fireEvent.click(screen.getAllByRole("button", { name: /Rabbit hunt/ })[1] as HTMLElement);
  expect(command).toHaveBeenCalledWith({ type: "rabbit", hand: hand.number });
  expect(container.querySelectorAll(".rabbit-card")).toHaveLength(0);
  data.view.hand = { ...data.view.hand, canRabbit: false, rabbit: [["5c", "6d"]] };
  redraw();
  expect(container.querySelectorAll(".rabbit-card")).toHaveLength(2);
});

it.each([true, false])("features the configured one-away bounty above Nit (phone %s)", (phone) => {
  const { container, data, redraw } = renderPractice(phone, true);
  data.view.settings.sideGames = [{ id: "bounty", config: { streak: 4, amount: 500 } }];
  data.view.sideCounts.bounty = { hunter: 3 };
  redraw();
  const alert = container.querySelector(phone ? ".top .bounty-alert" : ".main .bounty-alert");
  expect(alert).toHaveAttribute("aria-label", "3-button alert · hunter · One win from the bounty");
  data.view.sideCounts.bounty = { hunter: 0 };
  redraw();
  expect(container.querySelector(".bounty-alert")).toBeNull();
});

it.each([true, false])("shows live ledger balances and former players (phone %s)", (phone) => {
  const { data, redraw } = renderPractice(phone);
  const seat = data.view.seats.find((s) => s?.player === "hunter");
  if (!seat) throw Error("missing seat");
  Object.assign(seat, { stack: 8000, inPot: 2000, queuedRebuy: 5000 });
  data.view.ledger.hunter = { boughtIn: 15000, cashedOut: 0 };
  data.view.ledger.ann = { boughtIn: 2000, cashedOut: 3300 };
  fireEvent.click(screen.getByRole("button", { name: "Hand and game log" }));
  fireEvent.click(screen.getByRole("button", { name: "Ledger" }));
  expect(screen.getByText("$20 in pot · $50 queued")).toBeTruthy();
  expect(screen.getByText("Net +$13")).toBeTruthy();
  seat.stack = 7000;
  redraw();
  expect(screen.getByText("Net −$10")).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Hands" }));
  expect(screen.queryByText("Table totals")).toBeNull();
});

it.each([true, false])("your seat's menu has your figures and money (phone %s)", (phone) => {
  const { data, redraw } = renderPractice(phone);
  const seat = data.view.seats.find((s) => s?.player === "hunter");
  if (!seat) throw Error("missing seat");
  Object.assign(seat, { stack: 8000, inPot: 2000, queuedRebuy: 5000 });
  data.view.ledger.hunter = { boughtIn: 16000, cashedOut: 0 };
  redraw();
  fireEvent.click(screen.getByRole("button", { name: /^Your seat/ }));
  expect(screen.getByText("VPIP")).toBeTruthy();
  expect(screen.getByText("Buy-ins").nextSibling).toHaveTextContent("$160");
  expect(screen.getByText("Profit / loss").nextSibling).toHaveTextContent("−$10");
});

it("pages through one hand at a time and holds the selection as new hands arrive", () => {
  const { data, redraw, container } = renderPractice(true);
  const add = (hand: number) => {
    const start = data.log.find((e) => e.event.type === "hand-start");
    if (start?.event.type !== "hand-start") throw Error("Missing deal");
    data.log = [...data.log, { ...start, seq: data.log.length, event: { ...start.event, hand } }];
    redraw();
  };
  add(2);
  fireEvent.click(screen.getByRole("button", { name: "Hand and game log" }));
  const visible = () => [...container.querySelectorAll("#log h3 .fig")].map((el) => el.textContent);
  expect(visible()).toEqual(["2"]);
  fireEvent.click(screen.getByRole("button", { name: "Previous hand" }));
  expect(visible()).toEqual(["1"]);
  add(3);
  expect(visible()).toEqual(["1"]);
  fireEvent.click(screen.getByRole("button", { name: "Next hand" }));
  expect(visible()).toEqual(["2"]);
  fireEvent.click(screen.getByRole("button", { name: "Jump to latest" }));
  expect(visible()).toEqual(["3"]);
  const panel = container.querySelector("#log");
  if (!panel) throw Error("Missing panel");
  fireEvent.touchStart(panel, { touches: [{ clientX: 50, clientY: 50 }] });
  fireEvent.touchEnd(panel, { changedTouches: [{ clientX: 200, clientY: 60 }] });
  expect(visible()).toEqual(["2"]);
});

it("your pick in dealer's choice can't be tapped away, and comes back if you put it aside", () => {
  vi.useFakeTimers();
  try {
    const { container, data, redraw, command } = renderPractice(true);
    const hand = data.view.hand;
    if (!hand) throw new Error("Expected a practice hand");
    data.view = {
      ...data.view,
      settings: {
        ...data.view.settings,
        game: { mode: "dealers-choice", gameTypes: ["nlhe", "plo", "plo-double-board"] },
      },
      hand: {
        ...hand,
        phase: "done",
        toAct: null,
        options: null,
        boards: [["Ac", "7s", "4h", "2d", "9c"]],
      },
      betweenHands: true,
      picker: "hunter",
    };
    redraw();
    const list = () => screen.queryByRole("dialog", { name: "Pick the game" });
    expect(list()).toBeInTheDocument();
    // The hand before is off the felt.
    expect(container.querySelector(".board .pc:not(.slot)")).toBeNull();
    // A tap that was on its way to something else.
    fireEvent.click(container.querySelector(".scrim.over") as Element);
    fireEvent.click(screen.getByRole("button", { name: "Pot-limit Omaha" }));
    expect(list()).toBeInTheDocument();
    expect(command).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Close for now" }));
    expect(list()).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Pick the game" }));
    act(() => void vi.advanceTimersByTime(600));
    fireEvent.click(screen.getByRole("button", { name: "Pot-limit Omaha" }));
    expect(command).toHaveBeenLastCalledWith({ type: "pick-game", game: "plo" });
    expect(screen.getByRole("button", { name: "Double-board PLO bomb pot" })).toBeInTheDocument();
  } finally {
    vi.useRealTimers();
  }
});

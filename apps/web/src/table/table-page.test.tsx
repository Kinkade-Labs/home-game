import { defaultSettings, openTable, tableView } from "@home-game/dealer";
import { DEFAULT_PLAYER_SETTINGS } from "@home-game/protocol";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { vi } from "vitest";
import { TablePage } from "./table-page";
import { useTable } from "./use-table";

vi.mock("./use-table", () => ({ useTable: vi.fn() }));
vi.mock("../me", () => ({ useMe: () => ({ me: { settings: DEFAULT_PLAYER_SETTINGS } }) }));

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

it.each([true, false])("opens one chat and clears unread messages (phone %s)", (phone) => {
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: phone && query.includes("max-width"),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }));
  const viewport = Object.assign(new EventTarget(), { height: 844, offsetTop: 0 });
  vi.stubGlobal("innerHeight", 844);
  vi.stubGlobal("visualViewport", viewport);
  const data = {
    view: tableView(openTable("t", "Sunday", "hunter", defaultSettings()).state, "hunter"),
    you: "hunter",
    players: {},
    chat: [{ seq: 1, username: "ann", text: "Hey", at: 1 }],
    log: [],
    mine: {},
    offset: 0,
  };
  vi.mocked(useTable).mockReturnValue({
    data,
    connection: "open",
    failures: 0,
    command: vi.fn(),
    say: vi.fn(),
  });
  const { container } = render(
    <MemoryRouter>
      <TablePage />
    </MemoryRouter>,
  );
  act(() =>
    vi
      .mocked(useTable)
      .mock.lastCall?.[1].onChat?.({ seq: 1, username: "ann", text: "Hey", at: 1 }, data),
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

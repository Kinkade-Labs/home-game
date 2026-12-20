import {
  apply,
  defaultSettings,
  openTable,
  seededRandom,
  tableView,
  wake,
} from "@home-game/dealer";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { vi } from "vitest";
import { MiniTable } from "./mini-table";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

it("follows the live turn and sends the host's confirmed end over the table socket", async () => {
  const ctx = { now: 0, random: seededRandom(12) };
  let state = openTable("sun", "Sunday", "hunter", defaultSettings()).state;
  for (const [seat, player] of ["hunter", "ann"].entries())
    state = apply(state, { type: "sit", seat, player, buyIn: 10000 }, ctx).state;
  state = wake(state, ctx).state;
  const send = vi.fn();
  let socket: Socket | undefined;
  class Socket {
    static OPEN = 1;
    readyState = 1;
    constructor() {
      socket = this;
    }
    onmessage?: (event: { data: string }) => void;
    send = send;
    close = vi.fn();
  }
  vi.stubGlobal("WebSocket", Socket);
  const game = tableView(state, "hunter");
  const first = render(
    <MemoryRouter>
      <MiniTable game={game} me="hunter" reload={vi.fn()} />
    </MemoryRouter>,
  );
  await waitFor(() => expect(socket).toBeDefined());
  const message = (t: string) =>
    act(() =>
      socket?.onmessage?.({
        data: JSON.stringify({
          t,
          you: "hunter",
          view: tableView(state, "hunter"),
          players: {},
          serverTime: 0,
          log: [],
          chat: [],
          mine: {},
        }),
      }),
    );
  message("hello");
  expect(screen.getByRole("link")).toHaveAttribute("href", "/g/sun");
  expect(screen.getByText("Your turn")).toBeInTheDocument();
  expect(screen.getByText(/Pot \$3 · Stack \$99/)).toBeInTheDocument();
  state = apply(state, { type: "act", player: "hunter", action: { type: "call" } }, ctx).state;
  message("update");
  expect(screen.getByText("ann to act")).toBeInTheDocument();
  const original = socket;
  first.unmount();
  expect(original?.close).not.toHaveBeenCalled();
  render(
    <MemoryRouter>
      <MiniTable game={game} me="hunter" reload={vi.fn()} />
    </MemoryRouter>,
  );
  await waitFor(() => expect(socket).not.toBe(original));
  message("hello");
  expect(original?.close).toHaveBeenCalledOnce();
  const confirm = vi.spyOn(window, "confirm").mockReturnValueOnce(false).mockReturnValue(true);
  const end = screen.getByRole("button", { name: "End game" });
  fireEvent.click(end);
  expect(send).not.toHaveBeenCalled();
  fireEvent.click(end);
  expect(confirm).toHaveBeenCalledTimes(2);
  expect(JSON.parse(send.mock.calls[0]?.[0])).toMatchObject({ t: "cmd", cmd: { type: "end" } });
});

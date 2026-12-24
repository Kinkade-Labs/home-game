/** Your live game over a full-screen page: only when you're in one, and not the one you're in voice with. */
import { defaultSettings, openTable, tableView } from "@home-game/dealer";
import { render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { vi } from "vitest";
import { LiveStrip } from "./live-strip";

vi.mock("../me", () => ({ useMe: () => ({ me: { username: "ann" } }) }));
afterEach(() => vi.unstubAllGlobals());

function strip(host: string, voiceIn: string | null = null) {
  const { state } = openTable("sun", "Sunday", host, defaultSettings());
  const fetched = vi.fn(async () => ({
    ok: true,
    json: async () => ({ live: [tableView(state, null)], past: [], players: {} }),
  }));
  vi.stubGlobal("fetch", fetched);
  vi.stubGlobal(
    "WebSocket",
    class {
      close() {}
    },
  );
  render(
    <MemoryRouter>
      <LiveStrip voiceIn={voiceIn} />
    </MemoryRouter>,
  );
  return fetched;
}

it("the way back to your game", async () => {
  strip("ann");
  expect(await screen.findByRole("link", { name: /Sunday/ })).toHaveAttribute("href", "/g/sun");
  expect(screen.queryByRole("button")).toBeNull();
});

it("nothing for somebody else's game, or the one the voice bar's for", async () => {
  for (const [host, voice] of [
    ["bob", null],
    ["ann", "sun"],
  ] as const) {
    const fetched = strip(host, voice);
    await waitFor(() => expect(fetched).toHaveBeenCalled());
    await new Promise((r) => setTimeout(r, 20));
    expect(screen.queryByRole("link")).toBeNull();
  }
});

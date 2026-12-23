import { ratAndMan as g } from "@home-game/arcade";
import type { Me, RatAndManLobby } from "@home-game/protocol";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { beforeAll, expect, test, vi } from "vitest";
import { ART, headOf } from "./art";
import { Game } from "./game-page";
import { PackPicker } from "./pack";

beforeAll(() => {
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function () {
    this.open = false;
    this.dispatchEvent(new Event("close"));
  };
});

const lobby: RatAndManLobby = {
  best: [],
  versus: [],
  recent: [],
  open: [
    { id: "abcdefgh", host: "nate", status: "waiting", people: ["Nate"], max: 3, createdAt: 0 },
  ],
  spots: [
    {
      character: "possum",
      active: true,
      claimedBy: { username: "nate", displayName: "Nate", avatar: "fox" },
    },
    { character: "justin", active: false, claimedBy: null },
  ],
};

function show(admin = false) {
  const on = { pack: vi.fn(), lobby: vi.fn() };
  render(
    <MemoryRouter>
      <PackPicker
        me={{ username: "marcus", admin } as Me}
        lobby={lobby}
        choice={{
          kingdom: "wild",
          pack: ["nolan", "bij"],
          names: { possum: "Nate" },
          off: new Set(["justin"]),
          setKingdom: () => {},
          setPack: on.pack,
        }}
        onLobby={on.lobby}
      />
    </MemoryRouter>,
  );
  return on;
}

test("everyone has a picture: finished art, or a shadow with a head to put a ? on", () => {
  for (const c of g.CHARACTERS) {
    if (c.face === "ready") expect(ART[c.id], c.id).toBeDefined();
    else if (c.face !== "none") expect(headOf(c.id), c.id).not.toBeNull();
  }
});

test("packing and leaving behind, and one that's switched off can't be packed", async () => {
  const on = show();
  await userEvent.click(screen.getByRole("button", { name: "Pack Bad Beat" }));
  expect(on.pack).toHaveBeenCalledWith(["nolan", "bij", "ben"]);
  await userEvent.click(screen.getByRole("button", { name: "Leave Moonshine behind" }));
  expect(on.pack).toHaveBeenLastCalledWith(["nolan"]);
  expect(screen.queryByRole("button", { name: "Pack Spike" })).toBeNull();
});

test("an open spot can be claimed, and somebody else's can't", async () => {
  const fetcher = vi.fn(async () => new Response(JSON.stringify(lobby)));
  vi.stubGlobal("fetch", fetcher);
  const on = show();
  await userEvent.click(screen.getByRole("button", { name: /^Nate\s*The Possum/ }));
  expect(screen.queryByText(/claim this spot/)).toBeNull();
  await userEvent.click(screen.getByText("Close"));
  await userEvent.click(screen.getByRole("button", { name: /^The Raccoon/ }));
  expect(screen.queryByText(/for everyone/)).toBeNull();
  await userEvent.click(screen.getByText(/claim this spot/));
  await waitFor(() => expect(on.lobby).toHaveBeenCalled());
  expect(fetcher).toHaveBeenCalledWith(
    "/api/arcade/rat-and-man/spots/raccoon/claim",
    expect.objectContaining({ method: "PUT", body: '{"claim":true}' }),
  );
  vi.unstubAllGlobals();
});

test("a friend's open battle can be joined, and only its host or an admin calls it off", () => {
  render(
    <MemoryRouter>
      <Game
        me={{ username: "marcus", admin: false } as Me}
        lobby={lobby}
        error={null}
        reload={() => {}}
      />
    </MemoryRouter>,
  );
  expect(screen.getByRole("button", { name: "Join" })).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Call off" })).toBeNull();
});

import { apply, openTable, sitAndGoSettings, tableView } from "@home-game/dealer";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { vi } from "vitest";
import { chipText, playFor, tableAmount } from "../money";
import { amountText, cleanTyped, settleTyped, spotFrom } from "../table/bet";
import { SitAndGoInfo } from "../table/sit-and-go";
import { gameLine, gameTitle, ordinal } from "./format";
import { SitAndGoSheet } from "./sit-and-go";

afterEach(() => {
  playFor("dollars");
  localStorage.clear();
  vi.unstubAllGlobals();
});

const sheet = () =>
  render(
    <MemoryRouter>
      <SitAndGoSheet onClose={vi.fn()} />
    </MemoryRouter>,
  );

it("previews the length and prizes as the settings and the players change", () => {
  sheet();
  const preview = screen.getByRole("region", { name: "Preview" });
  expect(preview).toHaveTextContent("1st $78 · 2nd $42");
  const before = preview.textContent;
  fireEvent.click(screen.getByRole("button", { name: /Slow/ }));
  expect(preview.textContent).not.toBe(before);
  fireEvent.click(screen.getByRole("button", { name: /Winner takes all/ }));
  expect(preview).toHaveTextContent("1st $120");
  fireEvent.click(screen.getByRole("button", { name: "More: if this many play" }));
  expect(preview).toHaveTextContent("1st $140");
});

it("opens with the settings used last, and won't open a table that can't pay out", async () => {
  const fetch = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ id: "sng" }) });
  vi.stubGlobal("fetch", fetch);
  const first = sheet();
  fireEvent.click(screen.getByRole("button", { name: /Your own/ }));
  fireEvent.click(screen.getByRole("button", { name: "Fewer: 1st" }));
  fireEvent.click(screen.getByRole("button", { name: "Open the table" }));
  expect(screen.getByText("The payouts must add up to 100%.")).toBeInTheDocument();
  expect(fetch).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole("button", { name: "More: 1st" }));
  fireEvent.change(screen.getByLabelText(/Entry fee/), { target: { value: "50" } });
  fireEvent.click(screen.getByRole("button", { name: "Open the table" }));
  await waitFor(() => expect(fetch).toHaveBeenCalledOnce());
  expect(JSON.parse(fetch.mock.calls[0]?.[1].body).settings.tournament).toEqual({
    entry: 5_000,
    startingStack: 1_500,
    levelMinutes: 5,
    payouts: [60, 30, 10],
  });
  first.unmount();
  sheet();
  expect(screen.getByLabelText(/Entry fee/)).toHaveValue("50");
});

it("writes a sit and go's amounts as chips, typed ones too", () => {
  const spot = spotFrom(
    {
      kind: "bet",
      player: "hunter",
      canCheck: false,
      toCall: 20,
      canRaise: true,
      opening: false,
      minTo: 40,
      maxTo: 1_500,
      allInTo: 1_500,
    },
    0,
    10,
  );
  expect(tableAmount(1_500)).toBe("$15");
  playFor("chips");
  expect(tableAmount(1_500)).toBe("1,500");
  expect(settleTyped(spot, cleanTyped("350", true), 20)).toBe(350);
  expect(amountText(350)).toBe("350");
  expect(chipText(12_345)).toBe("12,345");
});

it("names a sit and go by its entry", () => {
  const s = sitAndGoSettings({
    tournament: { entry: 2_000, startingStack: 1_500, levelMinutes: 5, payouts: null },
  });
  expect(gameTitle("", s)).toBe("$20 Hold'em sit & go");
  expect(gameLine(s)).toBe("Sit & go · NLHE · $20 entry");
  expect([1, 2, 3, 4, 11, 21].map(ordinal)).toEqual(["1st", "2nd", "3rd", "4th", "11th", "21st"]);
});

it("lets the host, and only the host, change it from Game info", () => {
  const settings = sitAndGoSettings({
    tournament: { entry: 2_000, startingStack: 1_500, levelMinutes: 5, payouts: null },
  });
  let { state } = openTable("t", "", "hunter", settings);
  const ctx = { now: 0, random: { nextUint32: () => 0 } };
  for (const [seat, player] of ["hunter", "ann"].entries())
    state = apply(state, { type: "sit", seat, player, buyIn: 0 }, ctx).state;
  const send = vi.fn();
  const info = (you: string) => (
    <SitAndGoInfo view={tableView(state, you)} you={you} players={{}} offset={0} onCommand={send} />
  );
  const page = render(info("hunter"));
  // Ann has paid the entry: it's fixed.
  expect(screen.queryByLabelText("Entry fee")).toBeNull();
  fireEvent.change(screen.getByLabelText("Blind levels"), { target: { value: "3" } });
  expect(send).toHaveBeenCalledWith({ type: "tournament", changes: { levelMinutes: 3 } });
  page.rerender(info("ann"));
  expect(screen.queryByLabelText("Blind levels")).toBeNull();
});

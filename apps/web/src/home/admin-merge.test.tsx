import type { GroupMember } from "@home-game/protocol";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { vi } from "vitest";
import { AdminMerge } from "./admin-merge";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const member = (username: string, name: string, games: number) =>
  ({ username, name, displayName: name, games }) as GroupMember;

it("names both accounts, confirms, and shows a refusal", async () => {
  const onMerged = vi.fn();
  const confirm = vi.spyOn(window, "confirm").mockReturnValueOnce(false).mockReturnValue(true);
  const request = vi
    .fn()
    .mockResolvedValueOnce(Response.json({ error: "In a live game." }, { status: 409 }))
    .mockResolvedValueOnce(Response.json({ ok: true }));
  vi.stubGlobal("fetch", request);
  render(
    <AdminMerge
      keep={member("ceedee", "Connor", 2)}
      others={[member("connor-2", "Connor Damon", 1)]}
      onMerged={onMerged}
    />,
  );
  const button = screen.getByRole("button", { name: "Merge" });
  expect(button).toBeDisabled();
  fireEvent.change(screen.getByRole("combobox"), { target: { value: "connor-2" } });
  fireEvent.click(button);
  expect(confirm).toHaveBeenCalledWith(
    expect.stringContaining("Connor Damon (@connor-2) into Connor (@ceedee)"),
  );
  expect(request).not.toHaveBeenCalled();
  fireEvent.click(button);
  expect(await screen.findByRole("alert")).toHaveTextContent("In a live game.");
  expect(onMerged).not.toHaveBeenCalled();
  fireEvent.click(button);
  await waitFor(() => expect(onMerged).toHaveBeenCalledOnce());
  expect(JSON.parse(request.mock.lastCall?.[1].body)).toEqual({
    keep: "ceedee",
    duplicate: "connor-2",
  });
});

import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { vi } from "vitest";
import { AdminDelete } from "./admin-delete";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

it.each(["games", "players"] as const)(
  "requires confirmation before deleting %s and shows refusals",
  async (kind) => {
    const onDeleted = vi.fn();
    const confirm = vi.spyOn(window, "confirm").mockReturnValueOnce(false).mockReturnValue(true);
    const request = vi
      .fn()
      .mockResolvedValueOnce(Response.json({ error: "Keep this record." }, { status: 409 }))
      .mockResolvedValueOnce(Response.json({ ok: true }));
    vi.stubGlobal("fetch", request);
    render(<AdminDelete kind={kind} id="test" name="Example" onDeleted={onDeleted} />);
    const button = screen.getByRole("button", { name: /Delete/ });
    fireEvent.click(button);
    expect(confirm).toHaveBeenCalledWith(expect.stringContaining("Example"));
    expect(request).not.toHaveBeenCalled();
    fireEvent.click(button);
    expect(await screen.findByRole("alert")).toHaveTextContent("Keep this record.");
    expect(onDeleted).not.toHaveBeenCalled();
    fireEvent.click(button);
    await waitFor(() => expect(onDeleted).toHaveBeenCalledOnce());
    expect(request).toHaveBeenCalledWith(
      `/api/admin/${kind}/test`,
      expect.objectContaining({ method: "DELETE" }),
    );
  },
);

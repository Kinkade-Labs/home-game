import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { vi } from "vitest";
import { FeedbackView, NoteButton } from "./feedback";

beforeEach(() => {
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function () {
    this.open = false;
  };
});
afterEach(() => vi.unstubAllGlobals());

it("keeps failed drafts, saves just the trimmed note and game ID, then closes", async () => {
  const request = vi
    .fn()
    .mockResolvedValueOnce(Response.json({ error: "Try later." }, { status: 429 }))
    .mockResolvedValueOnce(Response.json({ id: "one" }));
  vi.stubGlobal("fetch", request);
  const saved = vi.fn();
  render(<NoteButton gameId="fri" onSaved={saved} />);
  fireEvent.click(screen.getByRole("button", { name: "Note an issue" }));
  const field = screen.getByRole("textbox");
  expect(field).toHaveAttribute("maxlength", "1000");
  const save = screen.getByRole("button", { name: "Save" });
  fireEvent.change(field, { target: { value: "  " } });
  expect(save).toBeDisabled();
  fireEvent.change(field, { target: { value: "  fix this  " } });
  fireEvent.click(save);
  expect(await screen.findByRole("alert")).toHaveTextContent("Try later.");
  expect(field).toHaveValue("  fix this  ");
  fireEvent.click(save);
  await waitFor(() => expect(saved).toHaveBeenCalledOnce());
  expect(request).toHaveBeenLastCalledWith(
    "/api/feedback",
    expect.objectContaining({
      method: "POST",
      body: JSON.stringify({ text: "fix this", gameId: "fri" }),
    }),
  );
  expect(screen.queryByRole("dialog")).toBeNull();
});

const note = {
  id: "one",
  displayName: "Marc",
  text: "More felt colors",
  gameId: "fri",
  gameName: "Friday",
  createdAt: Date.now() - 120000,
  doneAt: null,
};
it("shows shared notes and lets a player add one without a game", async () => {
  const request = vi
    .fn()
    .mockResolvedValueOnce(Response.json([{ ...note, doneAt: Date.now() }]))
    .mockResolvedValueOnce(Response.json({ id: "two" }))
    .mockResolvedValueOnce(Response.json([{ ...note, id: "two", text: "New idea", gameId: null }]));
  vi.stubGlobal("fetch", request);
  render(
    <MemoryRouter>
      <FeedbackView admin={false} />
    </MemoryRouter>,
  );
  expect(await screen.findByText("Marc")).toBeVisible();
  expect(screen.getByText("2m ago")).toBeVisible();
  expect(screen.getByRole("link", { name: "Friday" })).toHaveAttribute("href", "/g/fri");
  expect(screen.getByText("Done")).toBeVisible();
  expect(screen.queryByRole("checkbox")).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "Note an issue" }));
  fireEvent.change(screen.getByRole("textbox"), { target: { value: "New idea" } });
  fireEvent.click(screen.getByRole("button", { name: "Save" }));
  expect(await screen.findByText("Note saved.")).toBeVisible();
  expect(await screen.findByText("New idea")).toBeVisible();
  expect(request).toHaveBeenNthCalledWith(
    2,
    "/api/feedback",
    expect.objectContaining({ body: JSON.stringify({ text: "New idea" }) }),
  );
});

it("lets admins mark notes done and refreshes the list", async () => {
  const request = vi
    .fn()
    .mockResolvedValueOnce(Response.json([note]))
    .mockResolvedValueOnce(Response.json({ ok: true }))
    .mockResolvedValueOnce(Response.json([{ ...note, doneAt: Date.now() }]));
  vi.stubGlobal("fetch", request);
  render(
    <MemoryRouter>
      <FeedbackView admin />
    </MemoryRouter>,
  );
  fireEvent.click(await screen.findByRole("checkbox", { name: "Done" }));
  expect(await screen.findByText("0 open")).toBeVisible();
  expect(screen.getByRole("checkbox")).toBeChecked();
  expect(request).toHaveBeenNthCalledWith(
    2,
    "/api/feedback/one",
    expect.objectContaining({ method: "PATCH", body: JSON.stringify({ done: true }) }),
  );
});

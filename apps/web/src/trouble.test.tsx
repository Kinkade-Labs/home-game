/** A page that couldn't be fetched says so, and leaving it is enough to try another. */
import { fireEvent, render, screen } from "@testing-library/react";
import { lazy, Suspense } from "react";
import { vi } from "vitest";
import { Trouble } from "./trouble";

const Gone = lazy(() => Promise.reject(new Error("Failed to fetch dynamically imported module")));

it("a failed fetch leaves the app standing, with a way on", async () => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  const back = vi.spyOn(history, "back").mockImplementation(() => {});
  const at = (where: string, page: React.ReactNode) => (
    <Trouble back at={where}>
      <Suspense fallback="Dealing…">{page}</Suspense>
    </Trouble>
  );
  const { rerender } = render(at("/a", <Gone />));
  expect(await screen.findByText("That didn't load.")).toBeVisible();
  expect(screen.getByRole("button", { name: "Try again" })).toBeEnabled();
  fireEvent.click(screen.getByRole("button", { name: "Go back" }));
  expect(back).toHaveBeenCalled();
  rerender(at("/b", <p>Here</p>));
  expect(screen.getByText("Here")).toBeVisible();
});

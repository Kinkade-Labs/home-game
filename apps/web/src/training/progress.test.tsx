/** Where you are, when the Worker can't say. */
import { screen, waitFor } from "@testing-library/react";
import { beforeEach, vi } from "vitest";
import { lesson } from "./fixture";
import { PathPage } from "./path";
import { useProgress } from "./progress";
import { browser, show, worker } from "./testing";

vi.mock("../me", () => ({ useMe: () => ({ me: { username: "ann", avatar: "fox" } }) }));
beforeEach(() => {
  browser();
  localStorage.clear();
});

const Finish = () => {
  const { reach } = useProgress();
  return (
    <button type="button" onClick={() => reach(lesson.id, 3, true)}>
      finish
    </button>
  );
};

it("offline, the path still knows what you've done, what you just did included", async () => {
  const online = show(<Finish />);
  await online.user.click(screen.getByRole("button", { name: "finish" }));
  await waitFor(() => expect(online.steps).toHaveLength(1));
  online.unmount();

  const off = worker();
  const never = () => Promise.reject(new Error("offline"));
  show(<PathPage />, { ...off, api: { home: never, step: never, answers: never } });
  expect(screen.queryByText("Start here")).toBeNull();
  expect(screen.getByText("1 of 2")).toBeVisible();
});

it("says nothing about where you are until it knows", async () => {
  let answer: () => void = () => {};
  const w = worker();
  const home = await w.api.home();
  const late = () =>
    new Promise<typeof home>((r) => {
      answer = () => r(home);
    });
  show(<PathPage />, { ...w, api: { ...w.api, home: late } });
  expect(screen.queryByText("Start here")).toBeNull();
  await waitFor(() => answer !== undefined);
  answer();
  expect(await screen.findByText("Start here")).toBeVisible();
});

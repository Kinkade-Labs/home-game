/** The curated routes: what's next, where you are, and how one ends. */
import type { Module } from "@home-game/training";
import { outlineOf } from "@home-game/training/outline";
import { DOORS, FRIDAY } from "@home-game/training/routes";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, vi } from "vitest";
import { ContentProvider } from "./content";
import { content, lesson } from "./fixture";
import { GlossaryProvider } from "./glossary";
import { PathPage } from "./path";
import { ProgressProvider } from "./progress";
import { nextOn, routeOf, sayRoute, slug } from "./route";
import TrainingRun from "./run-routes";
import { browser, worker } from "./testing";

vi.mock("../me", () => ({ useMe: () => ({ me: { username: "ann", avatar: "fox" } }) }));
vi.mock("./shell", () => ({
  TrainingShell: ({ children }: { children: React.ReactNode }) => children,
}));
beforeEach(() => {
  browser();
  localStorage.clear();
});

const [base] = content.modules as [Module];
/** Friday's lessons, each in its own module, and one more after the first. */
const modules: Module[] = FRIDAY.lessons.map((id) => {
  const [m = ""] = id.split(".");
  return { ...base, id: m, title: m, lessons: [{ ...lesson, id, title: id, drills: [] }] };
});
const byModule = [...new Map(modules.map((m) => [m.id, m])).values()].map((m) => ({
  ...m,
  lessons: [
    ...modules.filter((x) => x.id === m.id).flatMap((x) => x.lessons),
    { ...lesson, id: `${m.id}.extra`, title: `${m.id} extra` },
  ],
}));
const outlines = byModule.map(outlineOf);
const id = slug(FRIDAY.title);
const done = (...ids: string[]) =>
  Object.fromEntries(
    ids.map((lesson, i) => [lesson, { lesson, step: 3, doneAt: i + 1, updatedAt: i + 1 }]),
  );

function open(path: string, lessons: ReturnType<typeof done> = {}) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <ContentProvider content={{ ...content, modules: byModule }}>
        <ProgressProvider who="ann" api={worker({ lessons: Object.values(lessons) }).api}>
          <GlossaryProvider>
            {path.startsWith("/training/") ? <TrainingRun /> : <PathPage />}
          </GlossaryProvider>
        </ProgressProvider>
      </ContentProvider>
    </MemoryRouter>,
  );
}

it("every route has an address of its own", () => {
  const ids = [FRIDAY.title, ...DOORS.map((d) => d.you)].map(slug);
  expect(new Set(ids).size).toBe(ids.length);
  expect(ids).toContain("an-hour-before-friday");
});

it("goes in order, then to what you skipped, then ends", () => {
  const route = routeOf(outlines, id);
  if (!route) throw new Error("no route");
  const [a = "", b = "", c = "", d = "", e = ""] = FRIDAY.lessons;
  expect(nextOn(route, a, done(a))?.lesson.id).toBe(b);
  expect(nextOn(route, a, done(a, b))?.lesson.id).toBe(c);
  expect(nextOn(route, e, done(a, c, d, e))?.lesson.id).toBe(b);
  expect(nextOn(route, b, done(a, c, d, e, b))).toBeNull();
  // Read again another week, it runs in order.
  expect(nextOn(route, a, done(a, b, c, d, e))?.lesson.id).toBe(b);
  expect(sayRoute({ route, says: "", next: null })).toBe(
    "An hour before Friday. That's all five of them.",
  );
});

it("a lesson opened from a route says where it is, and one opened without doesn't", async () => {
  const [, second = ""] = FRIDAY.lessons;
  const path = `/training/${second.replace(".", "/")}`;
  const { unmount } = open(`${path}?route=${id}`);
  expect(await screen.findByText(/2 of 5, An hour before Friday/)).toBeVisible();
  unmount();
  open(path);
  expect(await screen.findByText(/Which worse hands call/)).toBeVisible();
  expect(screen.queryByText(/of 5/)).toBeNull();
});

it("carry on stays on the route you were on", async () => {
  const [first = "", second = ""] = FRIDAY.lessons;
  localStorage.setItem("training:route:ann", id);
  open("/training", done(first));
  expect(await screen.findByText("2 of 5, An hour before Friday")).toBeVisible();
  expect(screen.getByRole("link", { name: "Next lesson" })).toHaveAttribute(
    "href",
    `/training/${second.replace(".", "/")}?route=${id}`,
  );
});

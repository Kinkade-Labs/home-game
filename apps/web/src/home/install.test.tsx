import { fireEvent, render, screen } from "@testing-library/react";
import { vi } from "vitest";
import { InstallCard } from "./install";

function device(mobile: boolean, standalone = false) {
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: query.includes("display-mode") ? standalone : mobile,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }));
}

afterEach(() => {
  localStorage.clear();
  vi.unstubAllGlobals();
});

it.each([true, false])("shows iPhone instructions inline (mobile %s)", (mobile) => {
  device(mobile);
  render(<InstallCard />);
  const guide = screen.getByRole("complementary", { name: "Install Home Game" });
  expect(guide).toHaveTextContent("Safari");
  expect(guide).toHaveTextContent("Add to Home Screen");
  expect(guide).toHaveTextContent("Open as Web App");
  expect(screen.queryByRole("dialog", { hidden: true })).toBeNull();
});

it.each([true, false])("keeps steps visible in installed apps (standalone media %s)", (media) => {
  device(true, media);
  vi.stubGlobal("navigator", { standalone: !media, userAgent: "iPhone" });
  render(<InstallCard />);
  expect(screen.getByText("Add to Home Screen")).toBeVisible();
  expect(screen.queryByRole("button")).toBeNull();
});

it("ignores old dismissals and offers no dismiss button", () => {
  device(true);
  localStorage.setItem("home-game.install-dismissed", "1");
  render(<InstallCard />);
  expect(screen.getByText("Add to Home Screen")).toBeVisible();
  expect(screen.queryByRole("button", { name: /Dismiss/ })).toBeNull();
});

it("offers the browser prompt once and keeps manual steps after a decline", () => {
  device(true);
  vi.stubGlobal("navigator", { userAgent: "Android" });
  const prompt = vi.fn().mockResolvedValue({ outcome: "dismissed" });
  fireEvent(window, Object.assign(new Event("beforeinstallprompt"), { prompt }));
  render(<InstallCard />);
  fireEvent.click(screen.getByRole("button", { name: "Install" }));
  expect(prompt).toHaveBeenCalledOnce();
  expect(screen.queryByRole("button", { name: "Install" })).toBeNull();
  expect(screen.getByText(/In Chrome/)).toBeVisible();
});

it("keeps the written steps after installation", () => {
  device(true);
  render(<InstallCard />);
  fireEvent(window, new Event("appinstalled"));
  expect(screen.getByText("Add to Home Screen")).toBeVisible();
});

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

it("hides in either standalone mode", () => {
  device(true, true);
  render(<InstallCard />);
  device(true);
  vi.stubGlobal("navigator", { standalone: true });
  render(<InstallCard />);
  expect(screen.queryByRole("button")).toBeNull();
});

it("remembers dismissal on the next visit", () => {
  device(true);
  const first = render(<InstallCard />);
  fireEvent.click(screen.getByRole("button", { name: /Dismiss/ }));
  first.unmount();
  render(<InstallCard />);
  expect(screen.queryByRole("button")).toBeNull();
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

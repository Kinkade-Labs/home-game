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

it("hides on desktop and in either standalone mode", () => {
  device(false);
  render(<InstallCard />);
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
  const dialog = screen.getByRole<HTMLDialogElement>("dialog", { hidden: true });
  dialog.showModal = () => dialog.setAttribute("open", "");
  fireEvent.click(screen.getByRole("button", { name: /Make Home Game an app/ }));
  expect(dialog.querySelector("strong")).toHaveTextContent("Android");
  fireEvent.click(screen.getByRole("button", { name: "Install" }));
  expect(prompt).toHaveBeenCalledOnce();
  expect(screen.queryByRole("button", { name: "Install" })).toBeNull();
  expect(dialog).toHaveTextContent("Safari");
});

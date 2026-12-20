import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { BeaconSwitch } from "./home/beacon";
import { BeaconControl } from "./table/beacon";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

function browser(permission = "default") {
  const requestPermission = vi.fn().mockResolvedValue("granted");
  vi.stubGlobal("Notification", { permission, requestPermission });
  vi.stubGlobal("PushManager", class {});
  const unsubscribe = vi.fn().mockResolvedValue(true);
  const device = {
    endpoint: "https://push.example/test",
    unsubscribe,
    toJSON: () => ({ endpoint: "https://push.example/test", keys: {} }),
  };
  let current: typeof device | null = null;
  const pushManager = {
    getSubscription: async () => current,
    subscribe: async () => {
      current = device;
      return device;
    },
  };
  vi.stubGlobal("navigator", {
    userAgent: "Desktop",
    serviceWorker: { ready: Promise.resolve({ pushManager }) },
  });
  const fetch = vi.fn().mockImplementation(async () => Response.json({ publicKey: "public" }));
  vi.stubGlobal("fetch", fetch);
  return { fetch, requestPermission, unsubscribe };
}

it("asks on tap, saves this device and removes it on the next tap", async () => {
  const { fetch, requestPermission, unsubscribe } = browser();
  render(<BeaconSwitch />);
  const toggle = await screen.findByRole("switch");
  await waitFor(() => expect(toggle).toBeEnabled());
  expect(requestPermission).not.toHaveBeenCalled();
  fireEvent.click(toggle);
  expect(requestPermission).toHaveBeenCalledOnce();
  await waitFor(() => expect(toggle).toHaveAttribute("aria-checked", "true"));
  expect(fetch).toHaveBeenCalledWith("/api/push", expect.objectContaining({ method: "POST" }));
  fireEvent.click(toggle);
  await waitFor(() => expect(toggle).toHaveAttribute("aria-checked", "false"));
  expect(fetch).toHaveBeenCalledWith("/api/push", expect.objectContaining({ method: "DELETE" }));
  expect(unsubscribe).toHaveBeenCalledOnce();
});

it("explains blocked permission", async () => {
  browser("denied");
  render(<BeaconSwitch />);
  expect(await screen.findByRole("switch")).toBeDisabled();
  expect(screen.getByText(/device settings/)).toBeInTheDocument();
});

it("shows install steps on iPhone outside standalone mode", async () => {
  browser();
  vi.stubGlobal("navigator", { userAgent: "iPhone" });
  vi.stubGlobal("matchMedia", () => ({ matches: false }));
  render(<BeaconSwitch />);
  expect(await screen.findByText(/Add to Home Screen/)).toBeInTheDocument();
  expect(screen.queryByRole("switch")).toBeNull();
});

it("sends a trimmed line and shows the player count and cooldown", async () => {
  const fetch = vi
    .fn()
    .mockResolvedValueOnce(Response.json({ nextAt: 0 }))
    .mockResolvedValueOnce(Response.json({ count: 6, nextAt: Date.now() + 1800000 }));
  vi.stubGlobal("fetch", fetch);
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function () {
    this.open = false;
  };
  render(<BeaconControl id="friday" />);
  fireEvent.click(await screen.findByRole("button", { name: "Send the beacon" }));
  const field = screen.getByLabelText("Optional line");
  expect(field).toHaveAttribute("maxlength", "80");
  fireEvent.change(field, { target: { value: "  Come play  " } });
  fireEvent.click(screen.getByRole("button", { name: "Send" }));
  expect(await screen.findByText("Beacon sent to 6")).toBeInTheDocument();
  expect(fetch).toHaveBeenLastCalledWith(
    "/api/games/friday/beacon",
    expect.objectContaining({ body: JSON.stringify({ line: "Come play" }) }),
  );
  expect(screen.getByRole("button", { name: "Sent" })).toBeDisabled();
  expect(screen.getByText(/Available at/)).toBeInTheDocument();
});

it("hides both controls when the Worker has no keys", async () => {
  const { fetch } = browser();
  fetch.mockImplementation(async () => Response.json({ error: "Not set up" }, { status: 404 }));
  const { container } = render(
    <>
      <BeaconSwitch />
      <BeaconControl id="friday" />
    </>,
  );
  await waitFor(() => expect(fetch).toHaveBeenCalledTimes(2));
  expect(container).toBeEmptyDOMElement();
});

it("restores the cooldown when the host reopens Game info", async () => {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({ nextAt: Date.now() + 60000 })));
  render(<BeaconControl id="friday" />);
  expect(await screen.findByRole("button", { name: "Sent" })).toBeDisabled();
  expect(screen.getByText(/Available at/)).toBeInTheDocument();
});

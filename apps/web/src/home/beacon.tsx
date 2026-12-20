import { useEffect, useState } from "react";
import { api, get, post } from "../api";
import { IPhoneSteps } from "./install";

export function BeaconSwitch() {
  const [key, setKey] = useState("");
  const [on, setOn] = useState(false);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState("");
  const install =
    (/iPhone|iPad|iPod/.test(navigator.userAgent) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)) &&
    !("standalone" in navigator && navigator.standalone) &&
    !window.matchMedia("(display-mode: standalone)").matches;
  const supported =
    "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
  useEffect(() => {
    if (!install && !supported) return;
    let active = true;
    async function load() {
      const { publicKey } = await get<{ publicKey: string }>("/api/push");
      if (!active) return;
      setKey(publicKey);
      if (install) return;
      const registration = await navigator.serviceWorker.ready;
      const subscription = await registration.pushManager.getSubscription();
      const enabled =
        subscription &&
        (await post<{ enabled: boolean }>("/api/push/status", { endpoint: subscription.endpoint }))
          .enabled;
      if (active) {
        setOn(!!enabled);
        setBusy(false);
      }
    }
    load().catch(() => {
      if (active) setError("Couldn’t check notifications on this device.");
    });
    return () => {
      active = false;
    };
  }, [install, supported]);
  if (!key) return null;
  if (install)
    return (
      <div className="field">
        <strong>Get the beacon</strong>
        <span className="help">
          On iOS 16.4 or later, install Home Game first, then open it from your home screen.
        </span>
        <IPhoneSteps />
      </div>
    );
  const blocked = Notification.permission === "denied";
  async function toggle() {
    setBusy(true);
    setError("");
    try {
      if (!on && (await Notification.requestPermission()) !== "granted") {
        setError("Allow notifications to get the beacon.");
        return;
      }
      const { pushManager } = await navigator.serviceWorker.ready;
      if (on) {
        const current = await pushManager.getSubscription();
        if (current) {
          await api("DELETE", "/api/push", { endpoint: current.endpoint });
          await current.unsubscribe();
        }
      } else {
        const subscription = await pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: key,
        });
        await post("/api/push", subscription.toJSON());
      }
      setOn(!on);
    } catch {
      setError("Couldn’t change notifications. Try again.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="sw-row">
      <span className="grow">
        Get the beacon
        <small aria-live="polite">
          {blocked
            ? "Allow notifications in device settings."
            : error || "Get a notification on this device when a host calls the group."}
        </small>
      </span>
      <button
        type="button"
        className="switch"
        aria-label="Get the beacon"
        role="switch"
        aria-checked={on}
        disabled={busy || (blocked && !on)}
        onClick={toggle}
      />
    </div>
  );
}

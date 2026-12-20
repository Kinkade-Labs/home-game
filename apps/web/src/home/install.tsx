import { useEffect, useRef, useState } from "react";
import { Icon } from "./ui";

const dismissedKey = "home-game.install-dismissed";
type InstallPrompt = Event & { prompt(): Promise<{ outcome: "accepted" | "dismissed" }> };

// Chrome can offer installation during sign-in, before Home mounts.
let offer: InstallPrompt | undefined;
let installed = false;
window.addEventListener("beforeinstallprompt", (event) => {
  if (!matchMedia("(max-width: 760px)").matches) return;
  event.preventDefault();
  offer = event as InstallPrompt;
});
window.addEventListener("appinstalled", () => {
  installed = true;
  offer = undefined;
});

function dismissed() {
  try {
    return !!localStorage.getItem(dismissedKey);
  } catch {
    return false;
  }
}

export function InstallCard() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [hidden, setHidden] = useState(dismissed);
  const [available, setAvailable] = useState(false);
  const [direct, setDirect] = useState(false);

  useEffect(() => {
    const mobile = matchMedia("(max-width: 760px)");
    const standalone = matchMedia("(display-mode: standalone)");
    const update = () => {
      const ios = (navigator as Navigator & { standalone?: boolean }).standalone;
      setAvailable(mobile.matches && !standalone.matches && !ios && !installed);
      setDirect(!!offer);
    };
    update();
    mobile.addEventListener("change", update);
    standalone.addEventListener("change", update);
    window.addEventListener("beforeinstallprompt", update);
    window.addEventListener("appinstalled", update);
    return () => {
      mobile.removeEventListener("change", update);
      standalone.removeEventListener("change", update);
      window.removeEventListener("beforeinstallprompt", update);
      window.removeEventListener("appinstalled", update);
    };
  }, []);

  if (hidden || !available) return null;

  function dismiss() {
    setHidden(true);
    try {
      localStorage.setItem(dismissedKey, "1");
    } catch {
      // Storage may be disabled. Still hide the card for this visit.
    }
  }

  async function install() {
    const prompt = offer;
    if (!prompt) return;
    offer = undefined;
    setDirect(false);
    try {
      if ((await prompt.prompt()).outcome === "accepted") setHidden(true);
    } catch {
      // A stale prompt leaves the manual steps available.
    }
  }

  const iphone = <IPhoneSteps />;
  const android = (
    <p>
      <strong>Android · Chrome</strong>Tap ⋮, then “Install app” or “Add to Home screen”.
    </p>
  );
  const androidFirst = /Android/i.test(navigator.userAgent);

  return (
    <div className="install-card">
      <button type="button" onClick={() => dialog.current?.showModal()}>
        <img src="/favicon.svg" alt="" width="30" height="30" />
        Make Home Game an app on your phone
      </button>
      <button type="button" aria-label="Dismiss install suggestion" onClick={dismiss}>
        <Icon name="close" />
      </button>
      <dialog ref={dialog} aria-label="Make Home Game an app on your phone">
        <h2>Make it an app</h2>
        <p>It opens full screen from your home screen, like any other app.</p>
        {androidFirst ? android : iphone}
        {androidFirst ? iphone : android}
        {direct && (
          <button type="button" className="btn primary" onClick={install}>
            Install
          </button>
        )}
        <button type="button" className="btn ghost" onClick={() => dialog.current?.close()}>
          Done
        </button>
      </dialog>
    </div>
  );
}

export function IPhoneSteps() {
  return (
    <p>
      <strong>iPhone · Safari</strong> Tap ••• or Share, then “Add to Home Screen”.
    </p>
  );
}

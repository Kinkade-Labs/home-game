import { useEffect, useState } from "react";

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

export function InstallCard() {
  const [direct, setDirect] = useState(false);

  useEffect(() => {
    const standalone = matchMedia("(display-mode: standalone)");
    const update = () => {
      const ios = (navigator as Navigator & { standalone?: boolean }).standalone;
      setDirect(!!offer && !standalone.matches && !ios && !installed);
    };
    update();
    standalone.addEventListener("change", update);
    window.addEventListener("beforeinstallprompt", update);
    window.addEventListener("appinstalled", update);
    return () => {
      standalone.removeEventListener("change", update);
      window.removeEventListener("beforeinstallprompt", update);
      window.removeEventListener("appinstalled", update);
    };
  }, []);

  async function install() {
    const prompt = offer;
    if (!prompt) return;
    offer = undefined;
    setDirect(false);
    try {
      await prompt.prompt();
    } catch {
      // A stale prompt leaves the manual steps available.
    }
  }

  const android = /Android/i.test(navigator.userAgent);
  return (
    <aside className="install-card" aria-label="Install Home Game">
      <img src="/favicon.svg" alt="" width="32" height="32" />
      <div>
        <h2>Install this as an app on your phone</h2>
        {android ? (
          <p>
            In Chrome, tap ⋮, then <b>Install app</b> or <b>Add to Home screen</b>.
          </p>
        ) : (
          <IPhoneSteps />
        )}
        {direct && (
          <button type="button" className="btn primary" onClick={install}>
            Install
          </button>
        )}
      </div>
    </aside>
  );
}

export function IPhoneSteps() {
  return (
    <p>
      On your iPhone, open Home Game in Safari. Tap <b>Share</b> (under <b>•••</b> if needed), then{" "}
      <b>Add to Home Screen</b>. Turn on <b>Open as Web App</b> if shown, then tap <b>Add</b>.
    </p>
  );
}

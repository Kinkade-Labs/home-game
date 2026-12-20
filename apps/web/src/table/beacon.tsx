import { useEffect, useRef, useState } from "react";
import { ApiError, get, post } from "../api";

type Status = { nextAt: number; count?: number };

export function BeaconControl({ id }: { id: string }) {
  const path = `/api/games/${encodeURIComponent(id)}/beacon`;
  const dialog = useRef<HTMLDialogElement>(null);
  const [status, setStatus] = useState<Status>();
  const [line, setLine] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    get<Status>(path)
      .then((s) => {
        if (active) setStatus(s);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [path]);
  useEffect(() => {
    if (!status?.nextAt) return;
    const timeout = setTimeout(
      () => setStatus({ nextAt: 0 }),
      Math.max(0, status.nextAt - Date.now()),
    );
    return () => clearTimeout(timeout);
  }, [status]);
  if (!status) return null;
  const sent = status.nextAt > Date.now();
  async function send() {
    setBusy(true);
    setError("");
    try {
      setStatus(await post<Status>(path, { line: line.trim() }));
      setLine("");
      dialog.current?.close();
    } catch (e) {
      if (e instanceof ApiError && e.status === 429 && e.nextAt) {
        setStatus({ nextAt: e.nextAt });
        dialog.current?.close();
      } else setError(e instanceof Error ? e.message : "Couldn’t send. Try again.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="opt">
      <span className="grow" aria-live="polite">
        {sent
          ? `Beacon sent${status.count === undefined ? "" : ` to ${status.count}`}`
          : "Call the group"}
        <small>
          {sent
            ? `Available at ${new Date(status.nextAt).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}`
            : "Once every 30 minutes"}
        </small>
      </span>
      <button
        type="button"
        className="btn"
        disabled={sent || busy}
        onClick={() => dialog.current?.showModal()}
      >
        {sent ? "Sent" : "Send the beacon"}
      </button>
      <dialog className="beacon" ref={dialog} aria-label="Send the beacon">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!busy) send();
          }}
        >
          <h2>Send the beacon</h2>
          <p>Notify everyone who turned it on. You can send another in 30 minutes.</p>
          <label>
            Optional line
            <input
              maxLength={80}
              value={line}
              onChange={(e) => setLine(e.target.value)}
              placeholder="Game's on. Come sit down."
            />
          </label>
          {error && <p role="alert">{error}</p>}
          <div>
            <button type="button" className="btn ghost" onClick={() => dialog.current?.close()}>
              Cancel
            </button>
            <button type="submit" disabled={busy} className="btn primary">
              {busy ? "Sending…" : "Send"}
            </button>
          </div>
        </form>
      </dialog>
    </div>
  );
}

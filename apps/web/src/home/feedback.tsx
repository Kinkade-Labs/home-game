import { FEEDBACK_LIMIT, type FeedbackNote } from "@home-game/protocol";
import { type RefObject, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import { api, post } from "../api";
import { useLoad } from "./data";
import { gameTitle } from "./format";
import { errorText, Msg } from "./ui";

export function NoteButton({
  gameId,
  onSaved,
  dialogRef,
}: {
  gameId?: string;
  onSaved: () => void;
  dialogRef?: RefObject<HTMLDialogElement | null>;
}) {
  const ownDialog = useRef<HTMLDialogElement>(null);
  const dialog = dialogRef ?? ownDialog;
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function save() {
    if (busy || !text.trim()) return;
    setBusy(true);
    setError("");
    try {
      await post("/api/feedback", { text: text.trim(), gameId });
      setText("");
      dialog.current?.close();
      onSaved();
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <button type="button" className="btn" onClick={() => dialog.current?.showModal()}>
        Note an issue
      </button>
      {createPortal(
        <dialog
          ref={dialog}
          className="home feedback-dialog"
          aria-labelledby="note-title"
          onCancel={(e) => {
            if (busy) e.preventDefault();
          }}
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              save();
            }}
          >
            <h2 id="note-title">Note an issue</h2>
            <textarea
              aria-label="Feedback note"
              rows={4}
              maxLength={FEEDBACK_LIMIT}
              placeholder="Something weird, a fix, or an idea? Jot it down."
              value={text}
              disabled={busy}
              onChange={(e) => setText(e.target.value)}
            />
            <div className="feedback-meta">
              <span>Everyone in the group can read this.</span>
              <span className="fig">
                {text.length}/{FEEDBACK_LIMIT}
              </span>
            </div>
            <Msg error={error} />
            <div className="feedback-actions">
              <button
                type="button"
                className="btn ghost"
                disabled={busy}
                onClick={() => {
                  dialog.current?.close();
                  setText("");
                  setError("");
                }}
              >
                Cancel
              </button>
              <button type="submit" className="btn primary" disabled={busy || !text.trim()}>
                {busy ? "Saving…" : "Save"}
              </button>
            </div>
          </form>
        </dialog>,
        document.body,
      )}
    </>
  );
}

function ago(at: number, now: number) {
  const minutes = Math.floor((now - at) / 60000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m ago`;
  if (minutes < 1440) return `${Math.floor(minutes / 60)}h ago`;
  return `${Math.floor(minutes / 1440)}d ago`;
}

export function FeedbackView({ admin }: { admin: boolean }) {
  const { data, error, reload } = useLoad<FeedbackNote[]>("/api/feedback");
  const [now, setNow] = useState(Date.now);
  const [saved, setSaved] = useState(false);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 60000);
    return () => clearInterval(timer);
  }, []);
  useEffect(() => {
    if (!saved) return;
    const timer = setTimeout(() => setSaved(false), 3000);
    return () => clearTimeout(timer);
  }, [saved]);
  return (
    <section className="view feedback" aria-label="Feedback">
      <div className="sec-head">
        <h2>Feedback</h2>
        {data && <span className="count">{data.filter((n) => n.doneAt === null).length} open</span>}
        <NoteButton
          onSaved={() => {
            setSaved(true);
            reload();
          }}
        />
      </div>
      <Msg error={error} ok={saved && "Note saved."} />
      {!data && !error && <p className="loading">Loading…</p>}
      {data?.length === 0 && <p className="soft">No notes yet. Add a fix or idea for the group.</p>}
      {data?.map((note) => (
        <NoteRow key={note.id} note={note} now={now} admin={admin} reload={reload} />
      ))}
    </section>
  );
}

function NoteRow({
  note,
  now,
  admin,
  reload,
}: {
  note: FeedbackNote;
  now: number;
  admin: boolean;
  reload: () => void;
}) {
  const done = note.doneAt !== null;
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function toggle() {
    setBusy(true);
    setError("");
    try {
      await api("PATCH", `/api/feedback/${note.id}`, { done: !done });
      reload();
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(false);
    }
  }
  return (
    <article>
      <div className="feedback-meta">
        <strong>{note.displayName}</strong>
        <time
          dateTime={new Date(note.createdAt).toISOString()}
          title={new Date(note.createdAt).toLocaleString()}
        >
          {ago(note.createdAt, now)}
        </time>
        {note.gameId && (
          <Link to={`/g/${note.gameId}`}>
            {note.gameSettings
              ? gameTitle(note.gameName, note.gameSettings)
              : note.gameName || "Game"}
          </Link>
        )}
        {admin ? (
          <label>
            <input type="checkbox" checked={done} disabled={busy} onChange={toggle} /> Done
          </label>
        ) : (
          <span className={done ? "up" : "soft"}>{done ? "Done" : "Open"}</span>
        )}
      </div>
      <p className={done ? "soft" : undefined}>{note.text}</p>
      <Msg error={error} />
    </article>
  );
}

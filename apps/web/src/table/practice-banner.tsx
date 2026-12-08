/**
 * At a practice table: the demo's card under the title row, in 2G's quiet language. Its title,
 * what it's about, the steps, and "You should see: …". It folds to one line, so on the phone it
 * never takes the room you need to act.
 */
import type { PracticeInfo } from "@home-game/protocol";
import { useState } from "react";

export function PracticeBanner({ info, phone }: { info: PracticeInfo; phone: boolean }) {
  // Open on desktop; folded on the phone, where the table needs the height.
  const [open, setOpen] = useState(!phone);
  return (
    <section className={open ? "practice open" : "practice"} aria-label="Practice">
      <button type="button" className="ph" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <b>{open ? "How this demo goes" : info.about || info.title}</b>
        <span className="more">{open ? "Hide" : "Steps"}</span>
      </button>
      {open ? (
        <div className="pb">
          {info.about ? <p>{info.about}</p> : null}
          {info.steps.length ? (
            <ol>
              {info.steps.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ol>
          ) : null}
          {info.expect ? (
            <p className="see">
              <span>You should see:</span> {info.expect}
            </p>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}

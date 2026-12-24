/**
 * At a practice table: the demo's card under the title row, in 2G's quiet language. Its title,
 * what it's about, the steps, and "You should see: …". It folds to one line, so on the phone it
 * never takes the room you need to act.
 */
import type { PracticeInfo } from "@home-game/protocol";
import { type ReactNode, useState } from "react";

export function PracticeBanner({ info, phone }: { info: PracticeInfo; phone: boolean }) {
  const freePlay = info.scenario.startsWith("free-");
  const [open, setOpen] = useState(!phone && !freePlay);
  return (
    <section className={open ? "practice open" : "practice"} aria-label="Practice">
      <button type="button" className="ph" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <b>
          {freePlay ? "Playing with bots" : open ? "How this demo goes" : info.about || info.title}
        </b>
        <span className="more">{open ? "Hide" : freePlay ? "Details" : "Steps"}</span>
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

/** An arena has no steps to follow: its line says how the session's going, and opens it. */
export function ArenaBanner({ score }: { score: ReactNode }) {
  return (
    <section className="practice arena" aria-label="Arena">
      {score}
    </section>
  );
}

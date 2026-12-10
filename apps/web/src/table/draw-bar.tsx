/**
 * The draw bar: in place of the bet bar when it's your turn to draw (Celestial's draw round, and
 * triple draw's three, where it says which: "Draw 1 of 3", 4A).
 * In 2G's language: a quiet line saying what to do, and one amber button that names itself
 * ("Stand pat", "Draw 1", "Draw 3"). Your cards on your seat are what you tap to mark (felt.tsx).
 * When your one replacement comes face up, it shows here big, with Keep and Reject.
 */
import type { Action, Card } from "@home-game/dealer";
import { useState } from "react";
import { CardFace } from "./cards";
import { type DrawOptions, drawFace, KEEP, REJECT } from "./draw";

export function DrawBar({
  options,
  marked,
  faceUpSingle,
  afterReject,
  title,
  onClear,
  onAct,
}: {
  options: DrawOptions;
  marked: Card[];
  faceUpSingle: boolean;
  /** What a rejected face-up card is replaced with. */
  afterReject: "face-down" | "face-up-must-keep" | null;
  /** The round, in a draw game of several (4A): "Draw 1 of 3". */
  title?: string;
  onClear: () => void;
  onAct: (action: Action) => void;
}) {
  const [sent, setSent] = useState(false);
  const act = (action: Action) => {
    if (sent) return;
    setSent(true);
    onAct(action);
  };
  const pending = options.pendingFaceUp;

  if (pending) {
    const next =
      afterReject === "face-up-must-keep"
        ? "next card comes face up, kept"
        : "next card comes face down";
    return (
      <div className="betbar drawbar" id="betbar">
        <div className="dhint">Your replacement, face up for everyone: keep it, or reject it</div>
        <div className="dact pending">
          <CardFace card={pending} className="dcard" />
          <button type="button" className="btn reject" disabled={sent} onClick={() => act(REJECT)}>
            Reject<small>{next}</small>
          </button>
          <button
            type="button"
            className="btn primary go"
            id="go"
            disabled={sent}
            onClick={() => act(KEEP)}
          >
            <span className="what">Keep</span>
          </button>
        </div>
      </div>
    );
  }

  const face = drawFace(marked, options, faceUpSingle);
  if (title) {
    // 4A: the round and what to do, then Clear and the button that names itself.
    return (
      <div className="betbar drawbar drw" id="betbar">
        <div className="bar-q">
          <b>{title}</b>
          <span>Tap the cards you’re throwing away</span>
        </div>
        <div className="drw-acts">
          <button type="button" className="btn" disabled={!marked.length || sent} onClick={onClear}>
            Clear
          </button>
          <button
            type="button"
            className="btn primary go"
            id="go"
            disabled={sent}
            onClick={() => act(face.action)}
          >
            {marked.length ? (
              <>
                Draw <b>{marked.length}</b>
              </>
            ) : (
              "Stand pat"
            )}
          </button>
        </div>
      </div>
    );
  }
  return (
    <div className="betbar drawbar" id="betbar">
      <div className="dhint">{face.note}</div>
      <div className="dact">
        <button type="button" className="btn" disabled={!marked.length || sent} onClick={onClear}>
          Clear
        </button>
        <button
          type="button"
          className="btn primary go"
          id="go"
          disabled={sent}
          onClick={() => act(face.action)}
        >
          <span className="what">
            {marked.length ? (
              <>
                Draw <b>{marked.length}</b>
              </>
            ) : (
              "Stand pat"
            )}
          </span>
        </button>
      </div>
    </div>
  );
}

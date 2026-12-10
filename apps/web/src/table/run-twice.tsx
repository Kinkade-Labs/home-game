/**
 * Run it twice? (1C): asked of everyone still in the pot at an all-in, when the game's setting is
 * "Ask at an all-in". It springs up in place of the bet control: the question, who else is still
 * deciding (or has said yes), the table's 10-second clock, and No / Yes. Everyone must agree; a
 * no, or silence, runs it once. Your answer shows at your seat, theirs at theirs (director.ts).
 */
import type { HandView } from "@home-game/dealer";
import type { PublicPlayer } from "@home-game/protocol";
import { useEffect, useRef, useState } from "react";
import { firstName } from "./log-view";
import { play } from "./sound";

export function RunTwiceBar({
  ask,
  you,
  players,
  offset,
  onAnswer,
}: {
  ask: NonNullable<HandView["runTwice"]> | null;
  you: string | null;
  players: Record<string, PublicPlayer>;
  offset: number;
  onAnswer: (yes: boolean) => void;
}) {
  const bar = useRef<HTMLElement>(null);
  const [pressed, setPressed] = useState<"yes" | "no" | null>(null);
  const deadline = ask?.deadline ?? null;

  // The clock: the bar runs down to the table's deadline.
  useEffect(() => {
    const el = bar.current;
    if (!el || deadline === null || typeof el.animate !== "function") return;
    const left = Math.max(0, deadline - (Date.now() + offset));
    const total = 10_000;
    const a = el.animate(
      [{ transform: `scaleX(${Math.min(1, left / total)})` }, { transform: "scaleX(0)" }],
      {
        duration: left,
        fill: "forwards",
      },
    );
    return () => a.cancel();
  }, [deadline, offset]);

  const asked = !!ask && !!you && ask.asked.includes(you);
  const mine = you && ask ? ask.answers[you] : undefined;
  const others = ask ? ask.asked.filter((p) => p !== you) : [];

  return (
    <div
      className="ritbar"
      id="ritbar"
      role="dialog"
      aria-label="Run it twice?"
      inert={!asked || undefined}
    >
      <div className="rit-q">
        <b>Run it twice?</b>
        <span className="rit-tag">Everyone in the pot must agree</span>
        <span className="rit-them">
          {others.map((p, i) => (
            <span key={p}>
              {i ? " · " : ""}
              {firstName(players, p)} {ask?.answers[p] ? <b>yes</b> : "deciding"}
            </span>
          ))}
        </span>
      </div>
      <div className="rit-clock">
        <i ref={bar} />
      </div>
      <div className="rit-acts">
        <button
          type="button"
          className={pressed === "no" ? "btn pressed" : "btn"}
          id="rit-no"
          disabled={mine !== undefined}
          onClick={() => {
            play("ui");
            setPressed("no");
            onAnswer(false);
          }}
        >
          No, run it once
        </button>
        <button
          type="button"
          className={pressed === "yes" ? "btn primary pressed" : "btn primary"}
          id="rit-yes"
          disabled={mine !== undefined}
          onClick={() => {
            play("ui");
            setPressed("yes");
            onAnswer(true);
          }}
        >
          {mine === true ? "Waiting for the others" : "Yes, run it twice"}
        </button>
      </div>
    </div>
  );
}

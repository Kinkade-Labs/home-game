/**
 * How someone's playing this game, from the hand log everyone can see: the player menu's row of
 * figures, and your own stack hand by hand (shown only to you).
 */
import { type PlayerStats, rates, type StackPoint } from "@home-game/dealer";
import { useState } from "react";
import { tableAmount } from "../money";
import "../styles/game-stats.css";

/** Fewer hands than this and the percentages say little: they're dimmed. */
const ENOUGH = 10;

export function GameStats({ stats }: { stats: PlayerStats | undefined }) {
  const r = stats && rates(stats);
  const counted = stats?.choiceHands ?? 0;
  const pct = (n: number | undefined) => (counted ? `${n}%` : "—");
  const early = counted < ENOUGH;
  return (
    <section className="game-stats" aria-label="This game">
      <dl data-early={early || undefined}>
        {(
          [
            ["VPIP", pct(r?.vpip)],
            ["PFR", pct(r?.pfr)],
            ["Aggr.", r?.aggression?.toFixed(1) ?? "—"],
          ] as const
        ).map(([label, value]) => (
          <div key={label} data-rate>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
        <div>
          <dt>Hands</dt>
          <dd>{stats?.hands ?? 0}</dd>
        </div>
        <div>
          <dt>Won</dt>
          <dd>{stats?.handsWon ?? 0}</dd>
        </div>
      </dl>
      {early ? <small>Too few hands to say much yet</small> : null}
    </section>
  );
}

/** A round number at or just over the biggest stack, for the top line. */
function topOf(most: number): number {
  const size = 10 ** Math.floor(Math.log10(Math.max(1, most)));
  return ([1, 1.5, 2, 3, 4, 5, 6, 8, 10].find((n) => n * size >= most) ?? 10) * size;
}

/**
 * Your stack at the start of every hand you were dealt. Slide along it (or point) to read a hand;
 * a ring marks chips you bought, so they don't pass for winnings. `now`: your stack since then.
 */
export function StackChart({
  points,
  now,
  nowLabel = "Now",
}: {
  points: StackPoint[];
  now?: number;
  nowLabel?: string;
}) {
  const [picked, setPicked] = useState<number | null>(null);
  const all = [
    ...points.map((p) => ({ ...p, label: `Hand ${p.hand}` })),
    ...(now === undefined ? [] : [{ hand: 0, stack: now, bought: 0, label: nowLabel }]),
  ];
  const last = all.length - 1;
  if (last < 1) return <p className="stack-none">Your stack shows here after your first hand.</p>;
  const top = topOf(Math.max(...all.map((p) => p.stack)));
  const x = (i: number) => (100 * i) / last;
  const y = (stack: number) => 100 - (100 * stack) / top;
  const at = Math.min(picked ?? last, last);
  const on = all[at] as (typeof all)[number];
  const line = all.map((p, i) => `${x(i)},${y(p.stack)}`).join(" ");
  return (
    <figure className="stack-chart">
      <figcaption>
        <b>{tableAmount(on.stack)}</b>
        <span>
          {on.label}
          {on.bought ? ` · bought ${tableAmount(on.bought)}` : ""}
        </span>
      </figcaption>
      <div className="plot">
        {[top, top / 2, 0].map((n) => (
          <span className="grid" key={n} style={{ top: `${y(n)}%` }}>
            <small>{tableAmount(n)}</small>
          </span>
        ))}
        <div className="area">
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <polyline points={line} />
          </svg>
          {all.map((p, i) =>
            p.bought ? (
              <i
                className="bought"
                key={p.label}
                style={{ left: `${x(i)}%`, top: `${y(p.stack)}%` }}
              />
            ) : null,
          )}
          <i className="cross" style={{ left: `${x(at)}%` }} />
          <i className="dot" style={{ left: `${x(at)}%`, top: `${y(on.stack)}%` }} />
          <input
            type="range"
            min={0}
            max={last}
            value={at}
            aria-label="Hand"
            aria-valuetext={`${on.label}: ${tableAmount(on.stack)}`}
            onChange={(e) => setPicked(Number(e.target.value))}
            onPointerMove={(e) => {
              if (e.pointerType !== "mouse") return;
              const r = e.currentTarget.getBoundingClientRect();
              setPicked(
                Math.max(0, Math.min(last, Math.round(((e.clientX - r.left) / r.width) * last))),
              );
            }}
            onPointerLeave={(e) => {
              if (e.pointerType === "mouse") setPicked(null);
            }}
          />
        </div>
      </div>
      <div className="ends">
        <span>{all[0]?.label}</span>
        {all.some((p) => p.bought) ? (
          <span className="key">
            <i className="bought" /> Chips you bought
          </span>
        ) : null}
        <span>{all[last]?.label}</span>
      </div>
    </figure>
  );
}

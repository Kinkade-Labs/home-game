/** Pieces the daily pages share: the frame, the grade, the stack line, the way back. */
import type { Grade } from "@home-game/training/stack";
import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { useMe } from "../../me";
import { Icon } from "../icons";
import { money } from "../kit/spot";
import { TypeSprite } from "../type-badge";
import { PAGE } from "./data";

export function Frame({
  title,
  back = PAGE,
  close = false,
  children,
}: {
  title: ReactNode;
  back?: string;
  close?: boolean;
  children: ReactNode;
}) {
  const { me } = useMe();
  return (
    <div className="tr sb-page" data-suits={me?.settings?.fourColour ? "four" : "two"}>
      <TypeSprite />
      <header className="tr-top">
        <Link className="tr-ib" to={back} aria-label={close ? "Close" : "Back"}>
          <Icon name={close ? "close" : "back"} />
        </Link>
        <div className="mid">
          <b>{title}</b>
        </div>
      </header>
      <main>{children}</main>
    </div>
  );
}

export function Problem({ text, onRetry }: { text: string; onRetry?: () => void }) {
  return (
    <div className="tr tr-wait">
      <p>{text}</p>
      {onRetry && (
        <button type="button" className="tr-btn" onClick={onRetry}>
          Try again
        </button>
      )}
      <Link className="tr-link" to={PAGE}>
        Back to today
      </Link>
    </div>
  );
}

export const GRADES: Record<Grade, { says: string; v: "best" | "fine" | "wrong" }> = {
  strong: { says: "Strong", v: "best" },
  fine: { says: "Fine", v: "fine" },
  leak: { says: "Leak", v: "wrong" },
};

export function GradeMark({ grade }: { grade: Grade }) {
  const { v } = GRADES[grade];
  return (
    <span className="tr-mark" data-v={v} aria-hidden="true">
      <Icon name={v === "best" ? "check" : v === "fine" ? "half" : "close"} />
    </span>
  );
}

/** What you had, hand by hand. One line, so its points are labelled and there's no legend. */
export function StackLine({ stacks, start }: { stacks: number[]; start: number }) {
  const all = [start, ...stacks];
  const W = 340;
  const H = 146;
  const top = 26;
  const foot = 42;
  const side = 26;
  const most = Math.max(...all, 1);
  const x = (i: number) => side + (i * (W - 2 * side)) / (all.length - 1);
  const y = (v: number) => top + (1 - v / most) * (H - top - foot);
  // On whichever side of its point the line isn't.
  const under = (i: number) => {
    const near = [all[i - 1], all[i + 1]].filter((v) => v !== undefined);
    return near.reduce((sum, v) => sum + v, 0) / near.length > (all[i] ?? 0);
  };
  const points = all.map((v, i) => `${x(i)},${y(v)}`).join(" ");
  const said = all.map((v, i) => `${i ? `after hand ${i}` : "start"} ${money(v)}`).join(", ");
  return (
    <svg
      className="sb-line"
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label={`Your stack: ${said}`}
    >
      <line x1={side} x2={W - side} y1={y(0)} y2={y(0)} className="base" />
      <polyline points={points} />
      {all.map((v, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: hands are in order and never move.
        <g key={i} data-last={i === all.length - 1 || undefined}>
          <circle cx={x(i)} cy={y(v)} r="4.5" />
          <text x={x(i)} y={under(i) ? y(v) + 19 : y(v) - 11} className="fig">
            {short(v)}
          </text>
          <text x={x(i)} y={H - 5} className="n">
            {i || "Start"}
          </text>
        </g>
      ))}
    </svg>
  );
}

/** "$940", "$1,340", "$12.4k": room for six of them on a phone. */
export const short = (v: number) =>
  v >= 10_000 ? `$${Number((v / 1000).toFixed(1))}k` : money(Math.round(v));

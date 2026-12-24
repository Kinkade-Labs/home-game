/** Painting a range: a finger along the grid, or whole families at a tap; then it's laid over the answer. */
import type { Question } from "@home-game/training";
import { useMemo, useRef, useState } from "react";
import { useDock } from "./dock";
import { rangeCells } from "./kit/poker";
import { checkRange, countCells, type Given } from "./marks";
import { Grid } from "./range-grid";
import { plural } from "./words";

type Paint = Extract<Question, { kind: "range" }>;

const FAMILIES: { label: string; range: string }[] = [
  { label: "Big pairs", range: "TT+" },
  { label: "All pairs", range: "22+" },
  { label: "Suited aces", range: "A2s+" },
  { label: "Big suited", range: "KTs+, QTs+, JTs, ATs+" },
  { label: "Suited connectors", range: "54s, 65s, 76s, 87s, 98s, T9s, JTs, QJs, KQs, AKs" },
  { label: "Big offsuit", range: "ATo+, KTo+, QTo+, JTo" },
];
const names = (range: string) =>
  range.trim() ? Object.entries(rangeCells(range)).flatMap(([n, w]) => (w > 0 ? [n] : [])) : [];

export function AskRange({
  question,
  onAnswer,
}: {
  question: Paint;
  onAnswer: (given: Given) => void;
}) {
  const start = useMemo(() => names(question.start ?? ""), [question]);
  const [on, setOn] = useState<ReadonlySet<string>>(() => new Set(start));
  /** What this stroke does: lays hands down, or takes them off. */
  const laying = useRef(true);
  const families = useMemo(() => FAMILIES.map((f) => ({ ...f, names: names(f.range) })), []);
  const cells = [...on];
  const combos = countCells(cells, question.dead);
  useDock({
    label: on.size ? `Lock in ${combos} combos` : "Paint the hands",
    ready: on.size > 0,
    run: () => onAnswer({ kind: "range", cells }),
  });
  const put = (list: string[], lay: boolean) =>
    setOn((was) => {
      const next = new Set(was);
      for (const n of list) lay ? next.add(n) : next.delete(n);
      return next;
    });
  return (
    <div className="tr-paint">
      <div className="count">
        <span>
          <b className="fig">{combos}</b> combos
        </span>
        <span>
          <b className="fig">{((combos / 1326) * 100).toFixed(combos && combos < 133 ? 1 : 0)}%</b>{" "}
          of hands
        </span>
        <button
          type="button"
          className="tr-quiet"
          disabled={!on.size}
          onClick={() => setOn(new Set(start.length && on.size !== start.length ? start : []))}
        >
          {start.length && on.size !== start.length ? "Start over" : "Clear"}
        </button>
      </div>
      <Grid
        label="Paint your range"
        look={(n) => (on.has(n) ? { tone: "on" } : {})}
        onPaint={(n, first) => {
          if (first) laying.current = !on.has(n);
          put([n], laying.current);
        }}
      />
      <div className="families">
        {families.map((f) => {
          const all = f.names.every((n) => on.has(n));
          return (
            <button
              type="button"
              key={f.label}
              aria-pressed={all}
              onClick={() => put(f.names, !all)}
            >
              {f.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function RangeResult({ question, cells }: { question: Paint; cells: string[] | null }) {
  const check = useMemo(
    () => checkRange(question, cells ?? names(question.must)),
    [question, cells],
  );
  const painted = new Set(cells ?? []);
  const hit = new Set(check.hit);
  const missed = new Set(check.missed);
  const extra = new Set(check.extra);
  const free = [...painted].filter((n) => !hit.has(n) && !extra.has(n));
  const rows = [
    { look: "hit", says: cells ? "You had these" : "Needed", list: check.hit },
    { look: "miss", says: "You left these out", list: check.missed },
    { look: "extra", says: "These shouldn't be in", list: check.extra },
    { look: "free", says: "Yours to choose", list: free },
  ].filter((r) => r.list.length);
  return (
    <figure className="tr-figure tr-range">
      <Grid
        label="Your range against the answer"
        look={(n) =>
          hit.has(n)
            ? { tone: "hit", says: "right" }
            : missed.has(n)
              ? { tone: "miss", says: "missed" }
              : extra.has(n)
                ? { tone: "extra", says: "shouldn't be in" }
                : painted.has(n)
                  ? { tone: "gone", says: "either way" }
                  : {}
        }
      />
      <ul className="tr-legend checks">
        {rows.map((r) => (
          <li key={r.look}>
            <span>
              <i data-tone={r.look === "free" ? "gone" : r.look} />
              <span>
                {r.says}
                <em>
                  {r.list.length > 12
                    ? `${r.list.slice(0, 12).join(" ")} and more`
                    : r.list.join(" ")}
                </em>
              </span>
              <b className="fig">{plural(countCells(r.list, question.dead), "combo")}</b>
            </span>
          </li>
        ))}
      </ul>
    </figure>
  );
}

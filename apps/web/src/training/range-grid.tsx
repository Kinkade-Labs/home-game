/**
 * The 13 by 13 grid of starting hands: pairs down the middle, suited above, offsuit below. It
 * draws a range in layers with the combos counted, and it's what you paint on when asked for one.
 */
import type { Card } from "@home-game/dealer";
import type { Block, RangeLayer } from "@home-game/training";
import { type KeyboardEvent, type PointerEvent, useMemo, useRef, useState } from "react";
import { countCombos, HAND_NAMES, liveCombos, rangeCells } from "./kit/poker";
import { cellCombos } from "./marks";
import { usePopup } from "./popups";
import { Cards, Inline } from "./text";
import { plural } from "./words";

export type Tone = RangeLayer["tone"];
export type CellLook = {
  tone?: Tone | "on" | "hit" | "miss" | "extra";
  /** 0 to 1: how often it's played. */
  weight?: number;
  /** For screen readers, after the hand's name. */
  says?: string;
};

export function Grid({
  look,
  label,
  selected,
  onPick,
  onPaint,
}: {
  look: (name: string) => CellLook;
  label: string;
  selected?: string | null;
  onPick?: (name: string) => void;
  /** Painting: called for the first cell with null to learn what it's painting, then for each. */
  onPaint?: (name: string, start: boolean) => void;
}) {
  const [focus, setFocus] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const over = useRef<string | null>(null);
  const cellAt = (e: PointerEvent) =>
    (
      document.elementFromPoint?.(e.clientX, e.clientY) ?? (e.target as Element)
    )?.closest?.<HTMLElement>("[data-cell]")?.dataset.cell ?? null;

  const keys = (e: KeyboardEvent) => {
    const d = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 13, ArrowUp: -13 }[e.key];
    if (!d) return;
    e.preventDefault();
    e.stopPropagation();
    const to = Math.max(0, Math.min(168, focus + d));
    setFocus(to);
    root.current?.querySelector<HTMLElement>(`[data-cell="${HAND_NAMES[to]}"]`)?.focus();
  };

  return (
    // biome-ignore lint/a11y/useSemanticElements: a table of 169 buttons, not a data table.
    <div
      className={onPaint ? "tr-grid paint" : "tr-grid"}
      role="grid"
      aria-label={label}
      ref={root}
      onKeyDown={keys}
      onPointerDown={
        onPaint &&
        ((e) => {
          const name = (e.target as Element).closest<HTMLElement>("[data-cell]")?.dataset.cell;
          if (!name || e.button > 0) return;
          over.current = name;
          // Keep the drag here, but let each cell be found under the finger.
          (e.target as Element).releasePointerCapture?.(e.pointerId);
          onPaint(name, true);
        })
      }
      onPointerMove={
        onPaint &&
        ((e) => {
          if (over.current === null || e.buttons === 0) return;
          const name = cellAt(e);
          if (name && name !== over.current) {
            over.current = name;
            onPaint(name, false);
          }
        })
      }
      onPointerUp={() => {
        over.current = null;
      }}
      onPointerCancel={() => {
        over.current = null;
      }}
    >
      {HAND_NAMES.map((name, i) => {
        const { tone, weight = 1, says } = look(name);
        return (
          <button
            type="button"
            key={name}
            data-cell={name}
            data-tone={tone}
            data-part={tone && weight < 1 ? "" : undefined}
            data-kind={name.length === 2 ? "pair" : undefined}
            aria-label={says ? `${name}, ${says}` : name}
            aria-pressed={onPaint ? tone === "on" : undefined}
            aria-current={selected === name || undefined}
            tabIndex={i === focus ? 0 : -1}
            style={weight < 1 ? ({ "--w": `${weight * 100}%` } as React.CSSProperties) : undefined}
            onFocus={() => setFocus(i)}
            onClick={(e) => {
              if (onPick) onPick(name);
              // A finger or mouse has already painted it; the keyboard only clicks.
              else if (onPaint && e.detail === 0) onPaint(name, true);
            }}
          >
            <span>{name}</span>
          </button>
        );
      })}
    </div>
  );
}

/** One layer's hands that no later layer paints over. */
function layered(layers: RangeLayer[]) {
  const cells = layers.map((l) => rangeCells(l.range));
  const top = new Map<string, number>();
  cells.forEach((c, i) => {
    for (const [name, w] of Object.entries(c)) if (w > 0) top.set(name, i);
  });
  return { cells, top };
}

export function RangeBlock({ block }: { block: Extract<Block, { kind: "range" }> }) {
  const { layers } = block;
  /** Nobody can have these: the board, and your own cards when the block says them. */
  const out = [block.board, block.dead].filter(Boolean).join(" ");
  const { cells, top } = useMemo(() => layered(layers), [layers]);
  const [picked, setPicked] = useState<string | null>(null);
  usePopup(picked !== null, () => setPicked(null));
  const [only, setOnly] = useState<number | null>(null);
  const combosOf = useMemo(
    () =>
      layers.map((_, i) => {
        const names = [...top].flatMap(([n, at]) => {
          const w = cells[i]?.[n] ?? 0;
          return at === i ? [w < 1 ? `${n}:${w}` : n] : [];
        });
        return names.length ? countCombos(names.join(", "), out) : 0;
      }),
    [layers, cells, top, out],
  );
  const total = combosOf.reduce((a, b) => a + b, 0);
  // Later layers paint over earlier ones, so the last is the most particular: it's named first.
  const legend = layers.map((l, i) => [l, i] as const).reverse();
  const at = picked === null ? undefined : top.get(picked);
  const alive = picked ? liveCombos(picked, out) : [];

  return (
    <figure className="tr-figure tr-range">
      <figcaption>
        <b>
          <Inline text={block.title} />
        </b>
        <span className="fig">{count(total)} combos</span>
      </figcaption>
      <Grid
        label={block.title}
        selected={picked}
        onPick={(n) => setPicked(picked === n ? null : n)}
        look={(name) => {
          const i = top.get(name);
          if (i === undefined || (only !== null && only !== i)) return {};
          const layer = layers[i] as RangeLayer;
          return { tone: layer.tone, weight: cells[i]?.[name], says: layer.label };
        }}
      />
      <p className="tr-cell-says" aria-live="polite">
        {picked ? (
          <>
            <b className="fig">{picked}</b>
            {at === undefined ? "not in here" : layers[at]?.label}
            {at !== undefined && (cells[at]?.[picked] ?? 1) < 1 && (
              <> {Math.round((cells[at]?.[picked] ?? 1) * 100)}% of the time</>
            )}
            <small>
              {alive.length === cellCombos(picked)
                ? plural(alive.length, "combo")
                : `${alive.length} of ${cellCombos(picked)} combos left`}
              {alive.length > 0 && alive.length <= 4 && (
                <span className="live">
                  {alive.map((c) => (
                    <Cards key={c.cards.join("")} cards={c.cards as unknown as Card[]} />
                  ))}
                </span>
              )}
            </small>
          </>
        ) : (
          <small>Tap a hand to count it.</small>
        )}
      </p>
      <ul className="tr-legend">
        {legend.map(([l, i]) => (
          <li key={l.label}>
            <button
              type="button"
              aria-pressed={only === i}
              disabled={layers.length < 2}
              onClick={() => setOnly(only === i ? null : i)}
            >
              <i data-tone={l.tone} />
              <span>{l.label}</span>
              <b className="fig">{count(combosOf[i] ?? 0)}</b>
              {layers.length > 1 && total > 0 && (
                <small className="fig">{Math.round(((combosOf[i] ?? 0) / total) * 100)}%</small>
              )}
            </button>
          </li>
        ))}
      </ul>
      {block.note && (
        <p className="tr-note">
          <Inline text={block.note} />
        </p>
      )}
    </figure>
  );
}

const count = (n: number) => String(Number(n.toFixed(1)));

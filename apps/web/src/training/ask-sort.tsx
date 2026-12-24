/**
 * Sorting hands into buckets. The next hand is always in your fingers: tap where it goes and the
 * one after comes up, so a whole range sorts in as many taps as it has hands. Tap a placed one to
 * pick it up again, or drag anything anywhere. Buckets count their live combos as they fill.
 */
import type { Question } from "@home-game/training";
import { type PointerEvent, useMemo, useRef, useState } from "react";
import { useDigits } from "./ask";
import { useDock } from "./dock";
import { Icon } from "./icons";
import { countCombos } from "./kit/poker";
import { type Given, homes } from "./marks";
import { Inline } from "./text";
import { plural } from "./words";

type Sort = Extract<Question, { kind: "sort" }>;

/** Live combos behind each item, from its notation, without the cards you can see. */
function useCombos(question: Sort, dead: string[]) {
  return useMemo(() => {
    const out: Record<string, number> = {};
    for (const i of question.items) {
      if (!i.hands) continue;
      try {
        out[i.id] = countCombos(i.hands, dead.join(" "));
      } catch {
        // Notation the grid can't read: the item still sorts, uncounted.
      }
    }
    return out;
  }, [question, dead]);
}
const total = (ids: string[], combos: Record<string, number>) =>
  Number(ids.reduce((sum, id) => sum + (combos[id] ?? 0), 0).toFixed(1));

export function AskSort({
  question,
  dead,
  onAnswer,
}: {
  question: Sort;
  dead: string[];
  onAnswer: (given: Given) => void;
}) {
  const [at, setAt] = useState<Record<string, string>>({});
  const [held, setHeld] = useState<string | null>(null);
  const combos = useCombos(question, dead);
  const counted = Object.keys(combos).length > 0;
  const loose = question.items.filter((i) => !at[i.id]);
  const inHand = held ?? loose[0]?.id ?? null;
  const drag = useRef<{ id: string; x: number; y: number; el: HTMLElement; on: boolean } | null>(
    null,
  );
  const [over, setOver] = useState<string | null>(null);
  const dropped = useRef(false);

  useDock({
    label: loose.length ? `${loose.length} to place` : "Lock it in",
    ready: loose.length === 0,
    run: () => onAnswer({ kind: "sort", at }),
  });

  const place = (id: string, bucket: string) => {
    setAt((a) => ({ ...a, [id]: bucket }));
    setHeld(null);
  };
  // 1 is the first bucket: the one in your fingers goes there.
  useDigits(question.buckets.length, (i) => {
    const bucket = question.buckets[i];
    if (inHand && bucket) place(inHand, bucket.id);
  });
  const tap = (id: string) => {
    if (dropped.current) return;
    if (at[id] && held === id) {
      setAt(({ [id]: _, ...rest }) => rest);
      setHeld(null);
    } else setHeld(id);
  };

  const under = (e: PointerEvent) =>
    document
      .elementsFromPoint?.(e.clientX, e.clientY)
      .find((el) => (el as HTMLElement).dataset?.bucket !== undefined) as HTMLElement | undefined;
  const chip = (id: string) => {
    const item = question.items.find((i) => i.id === id) as Sort["items"][number];
    return (
      <button
        type="button"
        key={id}
        className="chip"
        data-item={id}
        data-held={inHand === id || undefined}
        aria-pressed={inHand === id}
        onClick={(e) => {
          e.stopPropagation();
          tap(id);
        }}
        onPointerDown={(e) => {
          dropped.current = false;
          if (e.button > 0) return;
          drag.current = { id, x: e.clientX, y: e.clientY, el: e.currentTarget, on: false };
          e.currentTarget.setPointerCapture?.(e.pointerId);
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d) return;
          const dx = e.clientX - d.x;
          const dy = e.clientY - d.y;
          if (!d.on && Math.hypot(dx, dy) < 8) return;
          d.on = true;
          d.el.setAttribute("data-drag", "");
          d.el.style.translate = `${dx}px ${dy}px`;
          setOver(under(e)?.dataset.bucket ?? null);
        }}
        onPointerUp={(e) => {
          const d = drag.current;
          drag.current = null;
          setOver(null);
          if (!d?.on) return;
          d.el.removeAttribute("data-drag");
          d.el.style.translate = "";
          dropped.current = true;
          const bucket = under(e)?.dataset.bucket;
          if (bucket) place(id, bucket);
        }}
        onPointerCancel={() => {
          drag.current?.el.removeAttribute("data-drag");
          if (drag.current) drag.current.el.style.translate = "";
          drag.current = null;
          setOver(null);
        }}
      >
        <Inline text={item.label} plain />
      </button>
    );
  };
  const holding = question.items.find((i) => i.id === inHand);

  return (
    <div className="tr-sort">
      <div className="pool">
        {loose.length ? loose.map((i) => chip(i.id)) : <p>All placed. Tap one to move it.</p>}
      </div>
      <div className="buckets" data-many={question.buckets.length > 4 || undefined}>
        {question.buckets.map((b) => {
          const mine = question.items.filter((i) => at[i.id] === b.id).map((i) => i.id);
          return (
            <div
              key={b.id}
              className="bucket"
              data-bucket={b.id}
              data-over={over === b.id || undefined}
            >
              <button
                type="button"
                className="drop"
                disabled={!inHand}
                aria-label={holding ? `Put ${holding.id} in ${b.label}` : b.label}
                onClick={() => inHand && place(inHand, b.id)}
              >
                <b>{b.label}</b>
                {counted ? (
                  <small className="fig">{plural(total(mine, combos), "combo")}</small>
                ) : (
                  <small className="fig">{mine.length || ""}</small>
                )}
              </button>
              {mine.length > 0 && <div className="in">{mine.map(chip)}</div>}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/** The buckets as they should be, with what you put elsewhere marked and its reason a tap away. */
export function SortResult({
  question,
  at,
  dead,
}: {
  question: Sort;
  at: Record<string, string> | null;
  dead: string[];
}) {
  const combos = useCombos(question, dead);
  const counted = Object.keys(combos).length > 0;
  const nameOf = (id: string) => question.buckets.find((b) => b.id === id)?.label ?? "";
  return (
    <div className="tr-sorted">
      {question.buckets.map((b) => {
        // An item that fits several stays where you put it, if that was one of them.
        const mine = question.items.filter((i) => {
          const fits = homes(i);
          const put = at?.[i.id] ?? "";
          return (fits.includes(put) ? put : fits[0]) === b.id;
        });
        return (
          <section key={b.id}>
            <h4>
              {b.label}
              {counted && (
                <small className="fig">
                  {plural(
                    total(
                      mine.map((i) => i.id),
                      combos,
                    ),
                    "combo",
                  )}
                </small>
              )}
            </h4>
            {mine.length === 0 && <p className="none">Nothing goes here.</p>}
            {mine.map((i) => {
              const put = at?.[i.id];
              const ok = at === null || homes(i).includes(put ?? "");
              const head = (
                <>
                  <span className="tr-mark" data-v={ok ? "best" : "wrong"} aria-hidden="true">
                    <Icon name={ok ? "check" : "close"} />
                  </span>
                  <span className="l">
                    <Inline text={i.label} plain />
                  </span>
                  <small>
                    {ok
                      ? homes(i).length > 1
                        ? `or ${homes(i)
                            .filter((h) => h !== b.id)
                            .map(nameOf)
                            .join(", ")}`
                        : ""
                      : `you: ${nameOf(put ?? "")}`}
                  </small>
                </>
              );
              return i.why ? (
                <details key={i.id} open={!ok}>
                  <summary>
                    {head}
                    <Icon name="down" />
                  </summary>
                  <p>
                    <Inline text={i.why} />
                  </p>
                </details>
              ) : (
                <div className="flat" key={i.id}>
                  {head}
                </div>
              );
            })}
          </section>
        );
      })}
    </div>
  );
}

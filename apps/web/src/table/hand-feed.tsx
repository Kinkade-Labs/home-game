import type { LogEntry } from "@home-game/protocol";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { logView } from "./log";
import { Action, LogBody, type Names } from "./log-view";

export function HandFeed({
  log,
  names,
  liveHand,
  youToAct,
  phone,
}: {
  log: LogEntry[];
  names: Names;
  liveHand: number | null;
  youToAct: boolean;
  phone: boolean;
}) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLElement>(null);
  const swipe = useRef<number | null>(null);
  const follow = useRef(true);
  const hand = useMemo(() => {
    const start = log.findLastIndex(({ event }) => event.type === "hand-start");
    if (start < 0) return;
    return logView(log.slice(start), null, {}).find((g) => g.kind === "hand");
  }, [log]);

  useEffect(() => {
    if (!open) return;
    const outside = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    const onEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", onEscape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", onEscape);
    };
  }, [open]);

  useLayoutEffect(() => {
    const el = panel.current;
    if (!el) {
      follow.current = true;
      return;
    }
    // Leave the bottom of the table available even on short phones.
    const table = el.closest(".app");
    const stage = table?.querySelector(".stage");
    const edge = Math.min(
      ...Array.from(
        table?.querySelectorAll("div.hole, #betbar") ?? [],
        (node) => node.getBoundingClientRect().top,
      ).filter((top) => top > 0),
    );
    const limit = Math.min(
      (stage?.clientHeight || innerHeight) / 3,
      edge - el.getBoundingClientRect().top - 12,
    );
    el.style.maxHeight = `${Math.max(0, limit)}px`;
    if (follow.current) el.scrollTop = el.scrollHeight;
  });

  if (!hand) return null;
  const recent = hand.rows.flatMap((row) => row.items).slice(phone ? -2 : -3);
  if (!recent.length) return null;
  return (
    <div
      className="hand-feed"
      ref={root}
      onPointerEnter={(e) => {
        if (!phone && e.pointerType === "mouse") setOpen(true);
      }}
      onPointerLeave={(e) => {
        if (e.pointerType === "mouse") setOpen(false);
      }}
    >
      <button
        type="button"
        aria-label="This hand"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        <span
          key={recent.map((item) => (item.kind === "event" ? item.entry.seq : "")).join("-")}
          className="feed-stack"
        >
          {recent.map(
            (item) =>
              item.kind === "event" && (
                <span className="feed-line" key={item.entry.seq}>
                  <Action
                    entry={item.entry}
                    n={names}
                    game={hand.game}
                    runs={hand.runs}
                    complete={item.complete}
                  />
                </span>
              ),
          )}
        </span>
      </button>
      {open && (
        <section
          className="lg hand-history"
          ref={panel}
          aria-label="Hand history"
          onTouchStart={(e) => {
            swipe.current = e.currentTarget.scrollTop <= 0 ? (e.touches[0]?.clientY ?? null) : null;
          }}
          onTouchEnd={(e) => {
            if (swipe.current !== null && (e.changedTouches[0]?.clientY ?? 0) - swipe.current > 50)
              setOpen(false);
          }}
          onScroll={(e) => {
            const el = e.currentTarget;
            follow.current = el.scrollHeight - el.scrollTop - el.clientHeight < 8;
          }}
        >
          <LogBody
            currentOnly
            log={log}
            names={names}
            mine={{}}
            liveHand={liveHand}
            youToAct={youToAct}
          />
        </section>
      )}
    </div>
  );
}

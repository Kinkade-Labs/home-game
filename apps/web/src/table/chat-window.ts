import { type PointerEvent, useLayoutEffect, useRef, useState } from "react";

const key = "home-game.chat-window";
type Box = { left: number; top: number; width: number; height: number };
type Preference = { floating: boolean; box: Box };

function fitWindow(box: Box): Box {
  const width = Math.min(innerWidth, Math.max(280, box.width));
  const height = Math.min(innerHeight, Math.max(220, box.height));
  return {
    width,
    height,
    left: Math.max(0, Math.min(innerWidth - width, box.left)),
    top: Math.max(0, Math.min(innerHeight - height, box.top)),
  };
}

function read(): Preference {
  try {
    const saved = JSON.parse(localStorage.getItem(key) ?? "null");
    const box = saved?.box;
    if (box && [box.left, box.top, box.width, box.height].every(Number.isFinite)) {
      return { floating: saved.floating === true, box };
    }
  } catch {
    // Preferences are optional when browser storage is unavailable.
  }
  return {
    floating: false,
    box: { left: innerWidth - 404, top: 220, width: 380, height: 420 },
  };
}

export function useChatWindow(phone: boolean, open: boolean) {
  const [pref, setPref] = useState(read);
  const drag = useRef<{ id: number; x: number; y: number; box: Box; resize: boolean } | null>(null);
  const floating = !phone && pref.floating;

  function save(next: Preference) {
    setPref(next);
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {
      // Keep the window usable for this session.
    }
  }

  useLayoutEffect(() => {
    if (!floating || !open) return;
    const refitWindow = () => setPref((prev) => ({ ...prev, box: fitWindow(prev.box) }));
    refitWindow();
    window.addEventListener("resize", refitWindow);
    return () => {
      drag.current = null;
      window.removeEventListener("resize", refitWindow);
    };
  }, [floating, open]);

  function start(e: PointerEvent<HTMLElement>, resize: boolean) {
    if (!floating || e.button !== 0 || (e.target as Element).closest("button")) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY, box: pref.box, resize };
  }

  function move(e: PointerEvent) {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    const { left, top, width, height } = d.box;
    const box = d.resize
      ? {
          left,
          top,
          width: Math.min(innerWidth - left, width + dx),
          height: Math.min(innerHeight - top, height + dy),
        }
      : { left: left + dx, top: top + dy, width, height };
    setPref({ floating: true, box: fitWindow(box) });
  }

  function finish(e: PointerEvent) {
    if (drag.current?.id !== e.pointerId) return;
    drag.current = null;
    save(pref);
  }

  return {
    floating,
    style: floating ? pref.box : undefined,
    toggle: () => save({ floating: !floating, box: fitWindow(pref.box) }),
    start,
    move,
    finish,
  };
}

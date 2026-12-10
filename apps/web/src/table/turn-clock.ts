/**
 * The turn clock (1C): the acting seat's ring and, on your turn, the bar under your seat sweep
 * continuously; the seconds tick. On your turn, at 10 seconds a soft double tick and the seconds
 * turn bright; under 5 a heartbeat each second, your plate and its ring thump, the ring and bar
 * turn the down colour, and one short buzz. The table's own clock (its deadline) is the truth: at
 * 0 the table acts for you.
 */
import { type RefObject, useEffect, useState } from "react";
import { bumpEl } from "./director";
import { buzz, play } from "./sound";
import { TUNE } from "./tune";

/** Whole seconds left on the turn of `who` (null when nobody's), driving the ring as it goes. */
export function useTurnClock(
  root: RefObject<HTMLElement | null>,
  who: string | null,
  you: string | null,
  deadline: number | null,
  offset: number,
  total: number,
  /** Seconds left when the heartbeat starts (¡Destino!'s flip: 3). */
  hurry: number = TUNE.clock.hurry,
): number | null {
  const [sec, setSec] = useState<number | null>(null);

  useEffect(() => {
    if (!who || deadline === null) {
      setSec(null);
      return;
    }
    let last: number | null = null;
    let raf = 0;
    const q = who.replace(/["\\]/g, "\\$&");
    // Your plate's ring, a seat's, or (¡Destino!) a lane's.
    const ring = () =>
      (who === you ? root.current?.querySelector<HTMLElement>(".aw-me .ring") : null) ??
      root.current?.querySelector<HTMLElement>(`.seat[data-p="${q}"] .ring`) ??
      root.current?.querySelector<HTMLElement>(`.lane[data-p="${q}"] .ring`);
    const frame = () => {
      const rem = Math.max(0, (deadline - (Date.now() + offset)) / 1000);
      const p = Math.min(1, rem / Math.max(1, total));
      ring()?.style.setProperty("--p", String(p));
      if (who === you) {
        const bar = root.current?.querySelector<HTMLElement>("#tbar");
        if (bar) bar.style.transform = `scaleX(${p})`;
      }
      const s = Math.ceil(rem);
      if (s !== last) {
        const first = last === null;
        last = s;
        setSec(s);
        // Your turn's sounds, as each second arrives (not for the second you came in on).
        if (who === you && !first) {
          if (s === TUNE.clock.warn) play("warn");
          if (s <= hurry && s > 0) {
            play("heartbeat");
            bumpEl(root.current?.querySelector(".plate") ?? null, 1.05, 260);
            bumpEl(ring() ?? null, 1.1, 260);
            // Your next Destino card nudges with it.
            bumpEl(root.current?.querySelector(".lane.you .pc.next") ?? null, 1.12, 260);
            if (s === hurry) buzz("hurry");
          }
        }
      }
      if (rem > 0) raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [root, who, you, deadline, offset, total, hurry]);

  return who ? sec : null;
}

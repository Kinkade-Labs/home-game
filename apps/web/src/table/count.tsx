/**
 * A figure that counts to its new value (1C: the pot counting up as the bets reach it, a winner's
 * stack counting up as the chips land). It always ends on the true value: the director may plan
 * how it gets there (when each step starts and how long it takes), and anything unplanned, or a
 * new value arriving mid-count, simply carries on from the figure on screen to the new one.
 */
import { createContext, useContext, useLayoutEffect, useRef } from "react";
import { playingForChips, tableAmount } from "../money";
import { reducedMotion } from "./tune";

/** One step of a count: from whatever is showing to `to`, starting at `at` (performance.now). */
export interface CountStep {
  at: number;
  to: number;
  dur: number;
}

/** The counts the director planned for the update about to render, by key ("pot", "stack:dev"). */
export class CountPlans {
  private plans = new Map<string, CountStep[]>();
  set(key: string, steps: CountStep[]) {
    this.plans.set(key, steps);
  }
  add(key: string, step: CountStep) {
    this.plans.set(key, [...(this.plans.get(key) ?? []), step]);
  }
  take(key: string): CountStep[] | null {
    const p = this.plans.get(key) ?? null;
    this.plans.delete(key);
    return p;
  }
  clear() {
    this.plans.clear();
  }
}

export const PlansContext = createContext<CountPlans | null>(null);

const ease = (k: number) => 1 - (1 - k) ** 3;

export function Count({
  value,
  id,
  className,
  format = tableAmount,
}: {
  value: number;
  /** The key the director plans this figure under. */
  id: string;
  className?: string;
  format?: (v: number) => string;
}) {
  const plans = useContext(PlansContext);
  const ref = useRef<HTMLSpanElement>(null);
  const shown = useRef(value);
  const raf = useRef(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useLayoutEffect(() => {
    const el = ref.current;
    const stop = () => {
      cancelAnimationFrame(raf.current);
      for (const t of timers.current) clearTimeout(t);
      timers.current = [];
    };
    stop();
    const paint = (v: number) => {
      shown.current = v;
      if (!el) return;
      el.textContent = format(v);
      // Nothing to show (an empty pot hides once its count reaches 0).
      el.toggleAttribute("data-zero", v === 0);
    };
    const steps = plans?.take(id) ?? null;
    if (!el || shown.current === value || reducedMotion()) {
      paint(value);
      return stop;
    }
    const plan = steps?.length
      ? steps
      : [{ at: performance.now(), to: value, dur: value > shown.current ? 260 : 0 }];
    // The plan's last step always lands on the true value.
    const last = plan[plan.length - 1] as CountStep;
    const run = [...plan.slice(0, -1), { ...last, to: value }];
    // Wait for each step's start; the next starts no earlier than the one before ends.
    const start = (i: number) => {
      const s = run[i];
      if (!s) return;
      const wait = Math.max(0, s.at - performance.now());
      timers.current.push(
        setTimeout(() => {
          const from = shown.current;
          if (s.dur <= 0 || from === s.to) {
            paint(s.to);
            start(i + 1);
            return;
          }
          const t0 = performance.now();
          // Whole dollars count in whole dollars (no cents flickering past).
          const unit = !playingForChips() && from % 100 === 0 && s.to % 100 === 0 ? 100 : 1;
          const tick = (now: number) => {
            const k = Math.min(1, (now - t0) / s.dur);
            paint(Math.round((from + (s.to - from) * ease(k)) / unit) * unit);
            if (k < 1) raf.current = requestAnimationFrame(tick);
            else start(i + 1);
          };
          raf.current = requestAnimationFrame(tick);
        }, wait),
      );
    };
    start(0);
    return stop;
  }, [value, id, plans, format]);

  // Rendered as the figure on screen; the effect moves it on.
  return (
    <span ref={ref} className={className} data-zero={shown.current === 0 ? "" : undefined}>
      {format(shown.current)}
    </span>
  );
}

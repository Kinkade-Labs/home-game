/** Timers counted from the server's clock (the table's deadlines are server milliseconds). */
import { useEffect, useState } from "react";

/** Milliseconds left until a server-time deadline, ticking; null when there's none. */
export function useLeft(deadline: number | null, offset: number, every = 250): number | null {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (deadline === null) return;
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), every);
    return () => clearInterval(t);
  }, [deadline, every]);
  if (deadline === null) return null;
  return Math.max(0, deadline - (now + offset));
}

/** Whole seconds left, as the table shows them ("14s"). */
export const seconds = (ms: number) => Math.ceil(ms / 1000);

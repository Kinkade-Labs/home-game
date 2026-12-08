/** Loading what Home shows, with a reload after anything changes it. */
import { useCallback, useEffect, useState } from "react";
import { get } from "../api";
import { errorText } from "./ui";

export interface Loaded<T> {
  data: T | null;
  error: string | null;
  reload: () => void;
}

/**
 * GETs `path` (when it isn't null), again on `reload`, keeping what it had while it reloads. The
 * Worker restarts when its code changes, so a failed load is retried once before it's shown.
 */
export function useLoad<T>(path: string | null): Loaded<T> {
  const [state, setState] = useState<{ path: string; data: T | null; error: string | null }>({
    path: "",
    data: null,
    error: null,
  });
  const [tick, setTick] = useState(0);
  // biome-ignore lint/correctness/useExhaustiveDependencies: tick asks for a reload.
  useEffect(() => {
    if (path === null) return;
    let live = true;
    const load = (retry: boolean) =>
      get<T>(path).then(
        (data) => {
          if (live) setState({ path, data, error: null });
        },
        (e) => {
          if (!live) return;
          if (retry) setTimeout(() => live && load(false), 1200);
          else
            setState((s) => ({ path, data: s.path === path ? s.data : null, error: errorText(e) }));
        },
      );
    load(true);
    return () => {
      live = false;
    };
  }, [path, tick]);
  const reload = useCallback(() => setTick((t) => t + 1), []);
  const mine = state.path === path;
  return { data: mine ? state.data : null, error: mine ? state.error : null, reload };
}

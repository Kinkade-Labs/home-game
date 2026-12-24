/**
 * The bar under your thumb. It has one main button, and whatever's being asked right now says what
 * it does ("Lock it in", "Next line"); with nothing being asked it moves on.
 */
import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

interface Shown {
  label: string;
  ready: boolean;
  /** The answering is done elsewhere: the dock only says so. */
  quiet?: boolean;
}
interface DockAction extends Shown {
  run: () => void;
}

const SetContext = createContext<(action: DockAction | null) => void>(() => {});
const ActionContext = createContext<{ shown: Shown | null; run: () => void }>({
  shown: null,
  run: () => {},
});

export function DockProvider({ children }: { children: ReactNode }) {
  const [shown, setShown] = useState<Shown | null>(null);
  const run = useRef<() => void>(() => {});
  const set = useCallback((a: DockAction | null) => {
    run.current = a?.run ?? (() => {});
    setShown((s) =>
      a
        ? s?.label === a.label && s.ready === a.ready
          ? s
          : { label: a.label, ready: a.ready, quiet: a.quiet }
        : null,
    );
  }, []);
  const value = useMemo(() => ({ shown, run: () => run.current() }), [shown]);
  return (
    <SetContext.Provider value={set}>
      <ActionContext.Provider value={value}>{children}</ActionContext.Provider>
    </SetContext.Provider>
  );
}

export const useDocked = () => useContext(ActionContext);

/** Takes the dock's main button while mounted; null leaves it alone. */
export function useDock(action: DockAction | null) {
  const set = useContext(SetContext);
  const run = useRef(action?.run);
  run.current = action?.run;
  const on = action !== null;
  const label = action?.label ?? "";
  const ready = action?.ready ?? false;
  const quiet = action?.quiet ?? false;
  useEffect(() => {
    if (!on) return;
    set({ label, ready, quiet, run: () => run.current?.() });
    return () => set(null);
  }, [set, on, label, ready, quiet]);
}

/** Playing the day: a hand at a time from the Worker, which holds the cards and the stack. */
import type { Action } from "@home-game/dealer";
import type { StackHandNow, StackMoved, StackRunSummary, StackRunView } from "@home-game/protocol";
import { HANDS, STAKE } from "@home-game/training/stack";
import { useCallback, useEffect, useRef, useState } from "react";
import { Navigate } from "react-router-dom";
import { ApiError, get, post } from "../../api";
import { errorText } from "../../home/ui";
import { money } from "../kit/spot";
import { API, PAGE } from "./data";
import { HandScreen } from "./hand-screen";
import { Problem } from "./parts";

interface Now {
  run: StackRunSummary;
  now: StackHandNow;
  over: StackMoved["over"];
  /** Frames already seen: a hand picked up halfway doesn't start from the deal. */
  from: number;
}

/** `date` is yesterday's, to finish a run left open; otherwise it's today and this sits you down. */
export function PlayPage({ date }: { date?: string }) {
  const [state, setState] = useState<Now | null>(null);
  const [finished, setFinished] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  /** Remounts the hand: a new one, or the same one after a move that didn't go through. */
  const [round, setRound] = useState(0);

  /** Moves that never got there: each one gives the buttons back. */
  const [lost, setLost] = useState(0);

  const load = useCallback(async () => {
    setError(null);
    try {
      const view = date
        ? await get<StackRunView>(`${API}/run?date=${date}`)
        : await post<StackRunView>(`${API}/start`);
      if (!view.now) {
        setFinished(view.run.date);
        return;
      }
      const { now, run } = view;
      setState({ run, now, over: null, from: now.moves ? now.played.frames.length - 1 : 0 });
      setRound((n) => n + 1);
    } catch (e) {
      setError(errorText(e));
    }
  }, [date]);
  const once = useRef(false);
  useEffect(() => {
    if (once.current) return;
    once.current = true;
    load();
  }, [load]);

  if (finished) return <Navigate to={`${PAGE}/${finished}`} replace />;
  if (!state)
    return error ? <Problem text={error} onRetry={load} /> : <p className="tr tr-wait">Dealing…</p>;

  const { run, now, over, from } = state;
  const act = async (action: Action) => {
    setError(null);
    try {
      const moved = await post<StackMoved>(`${API}/act`, {
        date: run.date,
        hand: now.hand,
        moves: now.moves,
        action,
      });
      setState({ run: moved.run, now: moved.now, over: moved.over, from });
    } catch (e) {
      if (!(e instanceof ApiError)) {
        // No connection. Trying it again is safe: a move that did arrive is refused as an old one.
        setLost((n) => n + 1);
        setError("That didn't go through. Try it again.");
        return;
      }
      // Another tab got there first: ask how things stand.
      await load();
      if (e.status !== 409) setError(e.message);
    }
  };
  const broke = over && run.hand < HANDS && run.stack < STAKE;
  return (
    <HandScreen
      key={round}
      title={`Hand ${now.hand + 1} of ${HANDS}`}
      at={now.hand}
      of={HANDS}
      exit={PAGE}
      stack={over ? over.done.end : run.stack}
      played={now.played}
      from={from}
      error={error}
      tries={lost}
      before={
        now.staked > 0 && now.moves === 0
          ? `You're playing on ${money(now.staked)} of somebody else's money.`
          : null
      }
      onAct={act}
      after={
        over && {
          holds: over.holds,
          note: error
            ? error
            : broke
              ? `${run.stack ? "Nearly broke" : "Broke"}. You're staked back up to ${money(STAKE)} for the next hand, and it comes off your score at the end.`
              : undefined,
          action:
            run.hand < HANDS ? (
              <button type="button" className="tr-btn primary" onClick={load}>
                Next hand
              </button>
            ) : (
              <button
                type="button"
                className="tr-btn primary"
                onClick={() => setFinished(run.date)}
              >
                See how it went
              </button>
            ),
        }
      }
    />
  );
}

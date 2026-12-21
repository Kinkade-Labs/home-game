/**
 * The hand replayer: one hand played back on the real table, step by step (/replay/:id/:hand).
 * The table is the live table's own (TablePage with `replay`), fed the frames the dealer builds
 * from the game's public log and your own cards (`replayHand`), so it plays the same moments:
 * chips, cards, the pot pushed to the winner. Next plays a step; Back jumps to the one before;
 * Play runs through on its own.
 *
 * It opens over the table or a past game in a frame (ReplayModal), so the live table underneath
 * keeps its connection; Close asks the page around it to close it.
 */
import { handsOf, type LogEvent, type ReplayFrame, replayHand } from "@home-game/dealer";
import type { GameReplayData } from "@home-game/protocol";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useLoad } from "../home/data";
import { REPLAY_CLOSE } from "./replay-modal";
import { TablePage } from "./table-page";

/** How long a step plays before the next, playing through: longer for cards and the pot. */
export function stepDelay(frame: ReplayFrame | undefined): number {
  if (!frame) return 0;
  const has = (t: LogEvent["type"]) => frame.events.some((e) => e.type === t);
  if (has("award")) return 4_500;
  if (has("hand-start")) return 2_200;
  const boards = frame.events.filter((e) => e.type === "board" || e.type === "up").length;
  return 1_300 + Math.min(boards, 3) * 700 + (has("show") ? 1_200 : 0);
}

export function ReplayPage() {
  const { id = "", hand = "" } = useParams();
  const navigate = useNavigate();
  const number = Number(hand);
  const { data, error } = useLoad<GameReplayData>(`/api/games/${encodeURIComponent(id)}/replay`);
  const log = useMemo(() => data?.log.map((e) => e.event) ?? [], [data]);
  const hands = useMemo(() => handsOf(log).map((h) => h.number), [log]);
  const frames = useMemo(
    () =>
      data
        ? replayHand({
            gameId: id,
            log,
            hand: number,
            viewer: data.you,
            mine: data.mine[number] ?? [],
          })
        : [],
    [data, id, log, number],
  );
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(true);
  // A different hand starts again from its deal, playing.
  useEffect(() => {
    void number;
    setStep(0);
    setPlaying(true);
  }, [number]);
  const last = Math.max(0, frames.length - 1);
  useEffect(() => {
    if (!playing) return;
    if (step >= last) {
      if (frames.length) setPlaying(false);
      return;
    }
    const timer = setTimeout(
      () => setStep((s) => Math.min(last, s + 1)),
      step === 0 ? 600 : stepDelay(frames[step]),
    );
    return () => clearTimeout(timer);
  }, [playing, step, last, frames]);

  const embedded = typeof window !== "undefined" && window.parent !== window;
  const close = useCallback(() => {
    if (embedded) window.parent.postMessage({ type: REPLAY_CLOSE }, location.origin);
    else navigate(-1);
  }, [embedded, navigate]);
  // Keys: Escape closes; the arrows step; space plays or pauses.
  const lastRef = useRef(last);
  lastRef.current = last;
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      else if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        setPlaying(false);
        const d = e.key === "ArrowRight" ? 1 : -1;
        setStep((s) => Math.max(0, Math.min(lastRef.current, s + d)));
      } else if (e.key === " ") {
        e.preventDefault();
        setPlaying((p) => !p);
      }
    };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, [close]);
  const goHand = (n: number | undefined) => {
    if (n !== undefined) navigate(`/replay/${encodeURIComponent(id)}/${n}`, { replace: true });
  };
  const at = hands.indexOf(number);

  if (error || (data && !frames.length)) {
    return (
      <div className="replay-missing">
        <p>{error ?? "That hand isn't in this game's log."}</p>
        <button type="button" className="btn" onClick={close}>
          Close
        </button>
      </div>
    );
  }
  if (!data) return <div className="replay-missing">Loading the hand…</div>;

  const bar = (
    <ReplayBar
      hand={number}
      step={step}
      last={last}
      playing={playing}
      onStep={(s) => {
        setPlaying(false);
        setStep(Math.max(0, Math.min(last, s)));
      }}
      onPlay={() => {
        // Playing from the end starts it again.
        if (step >= last) {
          setStep(0);
          setPlaying(true);
        } else setPlaying((p) => !p);
      }}
      onPrevHand={at > 0 ? () => goHand(hands[at - 1]) : undefined}
      onNextHand={at >= 0 && at < hands.length - 1 ? () => goHand(hands[at + 1]) : undefined}
    />
  );
  return (
    <TablePage
      replay={{
        gameId: id,
        you: data.you,
        players: data.players,
        mine: data.mine,
        frames,
        step,
        bar,
        onClose: close,
      }}
    />
  );
}

function ReplayBar({
  hand,
  step,
  last,
  playing,
  onStep,
  onPlay,
  onPrevHand,
  onNextHand,
}: {
  hand: number;
  step: number;
  last: number;
  playing: boolean;
  onStep: (step: number) => void;
  onPlay: () => void;
  onPrevHand?: () => void;
  onNextHand?: () => void;
}) {
  return (
    <div className="replaybar">
      <div className="where">
        <b>Replay · hand {hand}</b>
        <span className="num">{step === 0 ? "Before the deal" : `Step ${step} of ${last}`}</span>
      </div>
      <div className="steps">
        <button
          type="button"
          className="btn"
          aria-label="Previous hand"
          disabled={!onPrevHand}
          onClick={onPrevHand}
        >
          ⏮
        </button>
        <button
          type="button"
          className="btn"
          aria-label="Back a step"
          disabled={step === 0}
          onClick={() => onStep(step - 1)}
        >
          ◀
        </button>
        <button type="button" className="btn primary play" onClick={onPlay}>
          {playing ? "Pause" : step >= last ? "Again" : "Play"}
        </button>
        <button
          type="button"
          className="btn"
          aria-label="Next step"
          disabled={step >= last}
          onClick={() => onStep(step + 1)}
        >
          ▶
        </button>
        <button
          type="button"
          className="btn"
          aria-label="Next hand"
          disabled={!onNextHand}
          onClick={onNextHand}
        >
          ⏭
        </button>
      </div>
    </div>
  );
}

/**
 * The hand replayer over whatever page opened it: the replay in a frame of its own, so the table
 * underneath stays connected and its screen untouched. Closes on the replay's Close, Escape or
 * the back of the frame.
 */
import { useEffect } from "react";
import { createPortal } from "react-dom";

/** What the replay in the frame sends when its Close is tapped. */
export const REPLAY_CLOSE = "home-game:replay-close";

export function ReplayModal({
  gameId,
  hand,
  onClose,
}: {
  gameId: string;
  hand: number;
  onClose: () => void;
}) {
  useEffect(() => {
    const message = (e: MessageEvent) => {
      if (e.origin === location.origin && (e.data as { type?: string })?.type === REPLAY_CLOSE)
        onClose();
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    addEventListener("message", message);
    addEventListener("keydown", key);
    return () => {
      removeEventListener("message", message);
      removeEventListener("keydown", key);
    };
  }, [onClose]);
  return createPortal(
    <div
      className="replay-modal"
      role="dialog"
      aria-modal="true"
      aria-label={`Replay of hand ${hand}`}
    >
      <iframe
        title={`Replay of hand ${hand}`}
        src={`/replay/${encodeURIComponent(gameId)}/${hand}`}
      />
    </div>,
    document.body,
  );
}

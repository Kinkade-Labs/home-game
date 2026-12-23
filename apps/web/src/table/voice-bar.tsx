/**
 * Voice while you're off the table page, elsewhere in Home Game: talk, see whether it's your turn,
 * go back, or leave voice. The table page is still there behind it, out of sight (app.tsx).
 */
import { Link } from "react-router-dom";
import { CloseIcon, MicIcon, MicOffIcon, SoundOffIcon } from "./icons";
import type { Voice } from "./voice";
import { talkProps, youAre } from "./voice-panel";
import "../styles/voice-bar.css";

export function VoiceBar({
  voice,
  to,
  doing,
  urgent,
  toast,
}: {
  voice: Voice;
  /** The table's address. */
  to: string;
  /** "Your turn · 12s", "Dev to act". */
  doing: string;
  /** The table's waiting for you. */
  urgent: boolean;
  /** What the table would have said on its own page. */
  toast: string | null;
}) {
  const joining = voice.status === "joining";
  return (
    <aside className="voice-bar" aria-label="Voice" data-urgent={urgent || undefined}>
      <button
        type="button"
        className="talk"
        data-mic={voice.sound ? voice.mic : "deaf"}
        disabled={joining}
        onContextMenu={(e) => e.preventDefault()}
        {...talkProps(voice, false)}
      >
        {!voice.sound ? <SoundOffIcon /> : voice.mic === "on" ? <MicIcon /> : <MicOffIcon />}
      </button>
      <Link to={to}>
        <b aria-live="polite">{doing}</b>
        <span>
          {toast ??
            (joining ? "Joining voice…" : `${youAre(voice)} · ${voice.peers.length} in voice`)}
        </span>
      </Link>
      <Link to={to} className="go" tabIndex={-1} aria-hidden="true">
        Table
      </Link>
      <button type="button" className="leave" aria-label="Leave voice" onClick={voice.leave}>
        <CloseIcon />
      </button>
    </aside>
  );
}

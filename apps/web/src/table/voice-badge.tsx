import { MicIcon, MicOffIcon } from "./icons";
import { useVoiceSeat } from "./voice";

/**
 * At an avatar: in voice with the microphone on, or only listening (crossed out). It lights up
 * while they talk (`useVoice` sets `data-talking`). Nothing for a player who isn't in voice.
 */
export function VoiceBadge({ player }: { player: string }) {
  const talks = useVoiceSeat(player);
  if (talks === undefined) return null;
  return (
    <span
      className="voice-badge"
      data-voice={player}
      data-mic={talks ? "on" : "off"}
      role="img"
      aria-label={talks ? "In voice" : "Listening to voice"}
    >
      {talks ? <MicIcon /> : <MicOffIcon />}
    </span>
  );
}

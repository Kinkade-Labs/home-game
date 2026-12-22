import { MicIcon, MicOffIcon, SoundOffIcon } from "./icons";
import { useVoiceSeat } from "./voice";

/**
 * At an avatar: in voice with the microphone on, listening (crossed out), or with the sound off. It
 * lights up while they talk (`useVoice` sets `data-talking`). Nothing for a player who isn't in voice.
 */
export function VoiceBadge({ player }: { player: string }) {
  const seat = useVoiceSeat(player);
  if (seat === undefined) return null;
  return (
    <span
      className="voice-badge"
      data-voice={player}
      data-mic={seat === "talking" ? "on" : "off"}
      role="img"
      aria-label={
        seat === "talking"
          ? "In voice, mic on"
          : seat === "deaf"
            ? "In voice, sound off"
            : "Listening to voice"
      }
    >
      {seat === "talking" ? <MicIcon /> : seat === "deaf" ? <SoundOffIcon /> : <MicOffIcon />}
    </span>
  );
}

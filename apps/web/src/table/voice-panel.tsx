/**
 * Voice on the table: one small control, with everything else behind it. Not in: the microphone,
 * which opens the panel. In: the talk button (hold it, or tap it when always on) and a chip that
 * says how you are ("Mic off", "Mic on", "Sound off") and how many are in; tapping the chip opens
 * the panel: who's in and how each of them is, your sound, how your microphone works, and leaving.
 */
import { type KeyboardEvent, type PointerEvent, useEffect, useRef, useState } from "react";
import { CloseIcon, MicIcon, MicOffIcon, SoundOffIcon } from "./icons";
import { Dialog } from "./menus";
import { keyTaken, seatOf, type Voice, type VoiceSeat } from "./voice";

/** You, in two words. */
export function youAre(voice: Voice): string {
  if (!voice.sound) return "Sound off";
  if (voice.mic === "opening") return "Opening mic";
  if (voice.silentMic) return "Mic silent";
  return voice.mic === "on" ? "Mic on" : "Mic off";
}

const SEAT_WORDS: Record<VoiceSeat, string> = {
  talking: "Mic on",
  listening: "Listening",
  deaf: "Sound off",
};

const SeatIcon = ({ seat }: { seat: VoiceSeat }) =>
  seat === "talking" ? <MicIcon /> : seat === "deaf" ? <SoundOffIcon /> : <MicOffIcon />;

/** The talk button: hold it, or tap it when always on. `keys`: say which key does the same. */
export function talkProps(voice: Voice, keys: boolean) {
  const { mic, sound, mode, talkKey } = voice;
  const push = mode === "push";
  const key = keys ? ` (${talkKey.label})` : "";
  const label = !sound
    ? "Turn your sound back on"
    : push
      ? `Hold to talk${key}`
      : `Turn your mic ${mic === "off" ? "on" : "off"}${key}`;
  const hold =
    push && sound
      ? {
          onPointerDown: (e: PointerEvent<HTMLButtonElement>) => {
            if (e.button !== 0) return;
            // Sliding a thumb off the button keeps talking.
            e.currentTarget.setPointerCapture?.(e.pointerId);
            voice.press();
          },
          onPointerUp: voice.release,
          onPointerCancel: voice.release,
          onLostPointerCapture: voice.release,
          onBlur: voice.release,
          onKeyDown: (e: KeyboardEvent) => {
            if (e.key !== " " && e.key !== "Enter") return;
            e.preventDefault();
            if (!e.repeat) voice.press();
          },
          onKeyUp: (e: KeyboardEvent) => {
            if (e.key === " " || e.key === "Enter") voice.release();
          },
        }
      : { onClick: sound ? voice.toggleMic : voice.toggleSound };
  return {
    ...hold,
    title: label,
    "aria-label": label,
    "aria-pressed": push || !sound ? undefined : mic === "on",
  };
}

export function VoiceControl({
  voice,
  phone,
  open,
  onOpen,
}: {
  voice: Voice;
  phone: boolean;
  /** The panel is up. */
  open: boolean;
  onOpen: () => void;
}) {
  const { status, mic, sound, peers } = voice;
  if (status !== "in") {
    const label =
      status === "joining"
        ? "Joining voice"
        : peers.length
          ? `Voice chat is on, ${peers.length} in. Join in`
          : "Voice, nobody in";
    return (
      // People are talking without you: the button glows until you're in.
      <div className="voice-dock" data-live={peers.length > 0 || undefined}>
        <button
          type="button"
          className="ib voice-button"
          aria-label={label}
          title={peers.length ? label : "Voice"}
          aria-haspopup="dialog"
          aria-expanded={open}
          disabled={status === "joining"}
          onClick={onOpen}
        >
          <MicIcon />
          {peers.length ? <span className="badge">{peers.length}</span> : null}
        </button>
      </div>
    );
  }
  return (
    <div className="voice-dock" data-in>
      <button
        type="button"
        className="ib voice-button"
        data-mic={sound ? mic : "deaf"}
        onContextMenu={(e) => e.preventDefault()}
        {...talkProps(voice, !phone)}
      >
        {!sound ? <SoundOffIcon /> : mic === "on" ? <MicIcon /> : <MicOffIcon />}
      </button>
      <button
        type="button"
        className="voice-chip"
        aria-label={`Voice: ${youAre(voice)}, ${peers.length} in`}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={onOpen}
      >
        <span aria-live="polite">{youAre(voice)}</span>
        <b>{peers.length}</b>
      </button>
    </div>
  );
}

/** The key that talks: tap it, then press the one you want. */
function KeyPicker({ voice }: { voice: Voice }) {
  const [asking, setAsking] = useState(false);
  const [taken, setTaken] = useState(false);
  const { setTalkKey } = voice;
  useEffect(() => {
    if (!asking) return;
    // Before the table hears it: this press picks a key, it doesn't fold a hand.
    const onKey = (e: globalThis.KeyboardEvent) => {
      e.preventDefault();
      e.stopImmediatePropagation();
      if (e.key === "Escape") return setAsking(false);
      if (keyTaken(e.code) || !e.code) return setTaken(true);
      setTalkKey({ code: e.code, label: e.key.length === 1 ? e.key.toUpperCase() : e.key });
      setAsking(false);
    };
    addEventListener("keydown", onKey, true);
    return () => removeEventListener("keydown", onKey, true);
  }, [asking, setTalkKey]);
  return (
    <div className="row">
      <span className="grow">
        {voice.mode === "push" ? "Key to hold" : "Key to turn it on and off"}
        {asking && taken ? <small>The table uses that one</small> : null}
      </span>
      <button
        type="button"
        className="btn"
        aria-pressed={asking}
        onClick={() => {
          setTaken(false);
          setAsking(!asking);
        }}
      >
        {asking ? "Press a key…" : voice.talkKey.label}
      </button>
    </div>
  );
}

/**
 * Whether your microphone is picking you up, before anyone has to tell you: a bar that moves with
 * your voice while it's on, and which microphone it is when there's more than one.
 */
function MicCheck({ voice }: { voice: Voice }) {
  const { mic, mics, micId, pickMic, silentMic, micLevel, mode } = voice;
  const bar = useRef<HTMLElement>(null);
  const on = mic === "on";
  useEffect(() => {
    if (!on) return;
    const timer = setInterval(() => {
      if (bar.current)
        bar.current.style.transform = `scaleX(${Math.min(1, Math.sqrt(micLevel()) * 1.6).toFixed(2)})`;
    }, 80);
    return () => clearInterval(timer);
  }, [on, micLevel]);
  return (
    <div className="mic-check">
      {on ? (
        <div className="mic-bar">
          <i ref={bar} />
        </div>
      ) : null}
      <small className={silentMic ? "err" : undefined}>
        {silentMic
          ? "Your mic isn’t picking anything up. Check it isn’t switched off, or pick another."
          : on
            ? "The bar moves when your mic hears you"
            : mode === "push"
              ? "Nobody hears you unless you’re holding the button"
              : "Your mic is off: tap the microphone to turn it on"}
      </small>
      {mics.length > 1 ? (
        <label>
          <span className="sr">Microphone</span>
          <select className="field" value={micId} onChange={(e) => pickMic(e.target.value)}>
            <option value="">This device’s own choice</option>
            {mics.map((m) => (
              <option key={m.id} value={m.id}>
                {m.label}
              </option>
            ))}
          </select>
        </label>
      ) : null}
    </div>
  );
}

export function VoicePanel({
  voice,
  you,
  phone,
  onClose,
}: {
  voice: Voice;
  you: string | null;
  phone: boolean;
  onClose: () => void;
}) {
  const { status, sound, mode, peers, silenced } = voice;
  const on = status === "in";
  return (
    <Dialog label="Voice">
      <div className="k-h">
        <h2>Voice</h2>
        <button
          type="button"
          className="ib"
          aria-label="Close"
          style={{ border: 0 }}
          onClick={onClose}
        >
          <CloseIcon />
        </button>
      </div>
      {peers.length ? (
        <ul className="voice-list" aria-label="In voice">
          {peers.map((p) => {
            const seat = seatOf(p);
            const muted = silenced.has(p.player);
            const lost = on && voice.lost.has(p.player);
            return (
              <li key={p.id} data-seat={seat} data-lost={lost || undefined}>
                <SeatIcon seat={seat} />
                <span className="grow">
                  {p.player === you ? "You" : p.name}
                  <small>
                    {lost ? "Can’t connect to you yet, trying again" : SEAT_WORDS[seat]}
                    {muted ? " · muted for you" : ""}
                  </small>
                </span>
                {on && p.player !== you ? (
                  <button
                    type="button"
                    className="btn ghost"
                    aria-label={`${muted ? "Unmute" : "Mute"} ${p.name} for you`}
                    onClick={() => voice.silence(p.player)}
                  >
                    {muted ? "Unmute" : "Mute"}
                  </button>
                ) : null}
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="k-hint">Nobody’s in yet.</p>
      )}
      {on ? (
        <>
          <div className="pm-rows">
            <label className="row">
              <span className="grow">
                Sound<small>{sound ? "You hear everyone" : "Off, and so is your mic"}</small>
              </span>
              <button
                type="button"
                className="sw"
                role="switch"
                aria-checked={sound}
                aria-label="Sound"
                onClick={voice.toggleSound}
              />
            </label>
            <fieldset className="row voice-mode">
              <legend className="sr">Your mic</legend>
              {(["push", "always"] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  className="btn"
                  aria-pressed={mode === m}
                  disabled={!sound}
                  onClick={() => voice.setMode(m)}
                >
                  {m === "push" ? "Push to talk" : "Always on"}
                </button>
              ))}
            </fieldset>
            {phone ? null : <KeyPicker voice={voice} />}
            <MicCheck voice={voice} />
          </div>
          <button
            type="button"
            className="btn k-set"
            onClick={() => {
              voice.leave();
              onClose();
            }}
          >
            Leave voice
          </button>
        </>
      ) : (
        <>
          <button
            type="button"
            className="btn primary k-set"
            disabled={status === "joining"}
            onClick={() => {
              voice.join();
              onClose();
            }}
          >
            Join voice
          </button>
          <p className="k-hint">You’ll hear everyone. Your mic stays off until you use it.</p>
        </>
      )}
    </Dialog>
  );
}

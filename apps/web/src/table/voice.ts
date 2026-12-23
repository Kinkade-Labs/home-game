/**
 * Voice at the table: everyone in it hears each other, browser to browser (WebRTC). The table's
 * socket says who's in and carries the messages that connect each pair (apps/worker/src/voice.ts).
 *
 * You're out until you join, and then you're **listening**: no microphone, and no asking for one.
 * **Push to talk** sends your voice only while you hold the button (or your key): the first hold
 * opens the microphone, which then stays ready but silent between holds, so no word is clipped.
 * **Always on** sends until you turn it off, which lets the microphone go. **Sound off** keeps you
 * in without hearing anyone, and always turns your microphone off too. Voice lasts as long as the
 * table page does, and that stays (out of sight) while you look round the rest of Home Game.
 */
import type { ClientMessage, ServerMessage, VoicePeer, VoiceSignal } from "@home-game/protocol";
import {
  createContext,
  type RefObject,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { get } from "../api";

export type VoiceStatus = "off" | "joining" | "in";
/** Your microphone: "opening" while the browser asks for it. Only "on" is heard. */
export type MicState = "off" | "opening" | "on";
export type MicMode = "push" | "always";
/** The push-to-talk key: its place on the keyboard, and what to call it. */
export interface TalkKey {
  code: string;
  label: string;
}
/** What everyone sees of someone in voice. */
export type VoiceSeat = "talking" | "listening" | "deaf";
export const seatOf = (p: Pick<VoicePeer, "muted" | "deaf">): VoiceSeat =>
  p.deaf ? "deaf" : p.muted ? "listening" : "talking";

/** The table takes ten in voice: nine besides you. */
const OTHERS = 9;
/** Louder than this (0 to 1) is talking, not a quiet room; it holds a moment between words. */
const LOUD = 0.012;
const HOLD_MS = 350;
/** How long to wait for the table to let you in. */
const JOIN_MS = 8000;
const MUTED_KEY = "home-game.voice-muted";
const MODE_KEY = "home-game.voice-mode";
const TALK_KEY = "home-game.voice-key";
const DEFAULT_KEY: TalkKey = { code: "KeyV", label: "V" };

/** Keys the table already uses, or that would press whatever's focused. */
export function keyTaken(code: string): boolean {
  return (
    ["KeyC", "KeyR", "KeyF", "Slash", "Space", "Enter", "NumpadEnter", "Escape", "Tab"].includes(
      code,
    ) || /^(Arrow|Meta|Control|Alt|OS)/.test(code)
  );
}

interface Line {
  player: string;
  pc: RTCPeerConnection;
  audio: HTMLAudioElement;
  /** Ways in that came before the offer or answer they belong to. */
  waiting: RTCIceCandidateInit[];
  /** One step at a time: each message waits for the one before. */
  queue: Promise<void>;
  /** Looks again, while it isn't through: when it goes off, the caller calls afresh. */
  retry?: ReturnType<typeof setTimeout>;
  tries: number;
}

/** A line that hasn't got through (or has gone quiet) this long is called again, then less often. */
const RETRY_MS = [6_000, 10_000, 15_000, 30_000];

/**
 * Phones only play sound that a tap started, and people join long after your tap: so the tap
 * starts enough silent players for everyone, and each voice takes one.
 */
export function unlockSpeakers(): HTMLAudioElement[] {
  return Array.from({ length: OTHERS }, () => {
    const audio = new Audio();
    audio.autoplay = true;
    void audio.play()?.catch(() => {});
    return audio;
  });
}

/** The connections to everyone else in voice. One side of each pair (the lower id) calls. */
export class VoiceCall {
  private lines = new Map<string, Line>();
  private me: string | null = null;
  private track: MediaStreamTrack | null = null;
  private deaf = false;

  constructor(
    private readonly speakers: HTMLAudioElement[],
    private readonly servers: RTCIceServer[],
    private readonly send: (to: string, signal: VoiceSignal) => void,
    private silenced: ReadonlySet<string>,
    /** Who you can't hear, nor they you, because their connection to you isn't through. */
    private readonly onLost: (players: ReadonlySet<string>) => void = () => {},
  ) {}

  /** Connects to whoever's new and drops whoever left. A new `me` (reconnected) starts afresh. */
  sync(me: string, peers: VoicePeer[]) {
    if (this.me !== me) this.hangUp();
    this.me = me;
    for (const id of this.lines.keys()) if (!peers.some((p) => p.id === id)) this.drop(id);
    for (const p of peers) if (p.id !== me && !this.lines.has(p.id)) this.connect(p);
  }

  /** What the others hear: your microphone, or nothing. */
  async speak(track: MediaStreamTrack | null) {
    this.track = track;
    // One line closing under us mustn't stop the others hearing you.
    await Promise.allSettled(
      [...this.lines.values()].map((line) =>
        line.pc.getTransceivers()[0]?.sender.replaceTrack(track),
      ),
    );
    // Starting or stopping a phone's microphone can pause what's playing.
    this.playAll();
  }

  silence(players: ReadonlySet<string>) {
    this.silenced = players;
    this.hush();
  }

  /** Your sound off: nobody's heard, whoever joins. */
  deafen(deaf: boolean) {
    this.deaf = deaf;
    this.hush();
    if (!deaf) this.playAll();
  }

  private hush() {
    for (const line of this.lines.values())
      line.audio.muted = this.deaf || this.silenced.has(line.player);
  }

  playAll() {
    for (const { audio } of this.lines.values())
      if (audio.srcObject) void audio.play().catch(() => {});
  }

  /** How loud each of the others is right now, 0 to 1. */
  levels(): [player: string, level: number][] {
    return [...this.lines.values()].map(({ player, pc }) => {
      const receiver = pc.getTransceivers()[0]?.receiver;
      return [player, receiver?.getSynchronizationSources?.()[0]?.audioLevel ?? 0];
    });
  }

  receive(from: string, signal: VoiceSignal) {
    const line = this.lines.get(from);
    if (!line) return;
    this.step(line, async () => {
      const { pc } = line;
      if ("candidate" in signal) {
        const candidate = signal.candidate as RTCIceCandidateInit;
        if (pc.remoteDescription) await pc.addIceCandidate(candidate);
        else line.waiting.push(candidate);
        return;
      }
      await pc.setRemoteDescription(signal.description);
      for (const c of line.waiting.splice(0)) await pc.addIceCandidate(c);
      if (signal.description.type === "offer") {
        // Answer both ways even while only listening, so talking later needs no new call.
        const both = pc.getTransceivers()[0];
        if (both) {
          both.direction = "sendrecv";
          await both.sender.replaceTrack(this.track);
        }
        await pc.setLocalDescription();
        this.describe(from, line);
      }
    });
  }

  hangUp() {
    for (const id of [...this.lines.keys()]) this.drop(id);
  }

  private connect({ id, player }: VoicePeer) {
    const pc = new RTCPeerConnection({ iceServers: this.servers });
    const audio = this.speakers.pop() ?? new Audio();
    audio.autoplay = true;
    audio.muted = this.deaf || this.silenced.has(player);
    const line: Line = { player, pc, audio, waiting: [], queue: Promise.resolve(), tries: 0 };
    this.lines.set(id, line);
    pc.onicecandidate = (e) => {
      if (e.candidate) this.send(id, { candidate: { ...e.candidate.toJSON() } });
    };
    pc.ontrack = (e) => {
      audio.srcObject = new MediaStream([e.track]);
      void audio.play().catch(() => {});
    };
    const caller = (this.me ?? "") <= id;
    pc.onconnectionstatechange = () => this.watch(id, line, caller);
    this.watch(id, line, caller);
    if (!caller) return;
    pc.onnegotiationneeded = () =>
      this.step(line, async () => {
        await pc.setLocalDescription();
        this.describe(id, line);
      });
    pc.addTransceiver(this.track ?? "audio", { direction: "sendrecv" });
  }

  /**
   * Keeps a line up. Wi-Fi to mobile data, a sleeping laptop, an answer that never came: whatever
   * the reason, while it isn't through the caller looks for another way every so often, for as long
   * as you're both in.
   */
  private watch(id: string, line: Line, caller: boolean) {
    const through = line.pc.connectionState === "connected";
    clearTimeout(line.retry);
    if (through) line.tries = 0;
    else {
      const failed = line.pc.connectionState === "failed";
      const wait = RETRY_MS[Math.min(line.tries, RETRY_MS.length - 1)] as number;
      line.retry = setTimeout(
        () => {
          line.tries += 1;
          if (caller)
            this.step(line, async () => {
              const { pc } = line;
              await pc.setLocalDescription(await pc.createOffer({ iceRestart: true }));
              this.describe(id, line);
            });
          this.watch(id, line, caller);
        },
        // Failed for sure: straight away, the first time.
        failed && !line.tries ? 0 : wait,
      );
    }
    this.report();
  }

  /** Only worth saying once a first try hasn't got through. */
  private report() {
    this.onLost(
      new Set(
        [...this.lines.values()]
          .filter((l) => l.tries > 0 && l.pc.connectionState !== "connected")
          .map((l) => l.player),
      ),
    );
  }

  private describe(id: string, line: Line) {
    const d = line.pc.localDescription;
    if (d && (d.type === "offer" || d.type === "answer"))
      this.send(id, { description: { type: d.type, sdp: d.sdp } });
  }

  private step(line: Line, work: () => Promise<void>) {
    line.queue = line.queue.then(work).catch((e: Error) => {
      // A line dropped halfway through a step; anything else is worth seeing.
      if (line.pc.signalingState !== "closed") console.warn("voice", e.message);
    });
  }

  private drop(id: string) {
    const line = this.lines.get(id);
    if (!line) return;
    this.lines.delete(id);
    clearTimeout(line.retry);
    line.pc.onconnectionstatechange = null;
    line.pc.close();
    line.audio.pause();
    line.audio.srcObject = null;
    this.speakers.push(line.audio);
    this.report();
  }
}

/** Your own microphone: its track, how loud it is, and letting it go. */
interface Mic {
  track: MediaStreamTrack;
  level: () => number;
  /** The meter's running, so a level of nothing means nothing's coming in. */
  measuring: () => boolean;
  /** Sound has come in at some point since it opened. */
  heard: boolean;
  /** How long it's been sending since it opened, in ms. */
  sentMs: number;
  close: () => void;
}

/** Any quieter than this isn't a quiet room, it's no signal: the wrong mic, or one switched off. */
const NOTHING = 0.0008;
const DEVICE_KEY = "home-game.voice-mic";

function savedDevice(): string {
  try {
    return localStorage.getItem(DEVICE_KEY) ?? "";
  } catch {
    return "";
  }
}

async function openMic(deviceId: string): Promise<Mic> {
  if (!navigator.mediaDevices?.getUserMedia)
    throw new Error("This browser can’t use a microphone.");
  const stream = await navigator.mediaDevices.getUserMedia({
    audio: {
      echoCancellation: true,
      noiseSuppression: true,
      autoGainControl: true,
      // Unplugged since: the browser's own choice.
      ...(deviceId ? { deviceId: { ideal: deviceId } } : {}),
    },
  });
  const track = stream.getAudioTracks()[0] as MediaStreamTrack;
  const sound = new AudioContext();
  void sound.resume().catch(() => {});
  const meter = sound.createAnalyser();
  meter.fftSize = 512;
  sound.createMediaStreamSource(stream).connect(meter);
  const wave = new Float32Array(meter.fftSize);
  return {
    track,
    heard: false,
    sentMs: 0,
    measuring: () => sound.state === "running",
    level: () => {
      meter.getFloatTimeDomainData(wave);
      return Math.sqrt(wave.reduce((sum, x) => sum + x * x, 0) / wave.length);
    },
    close: () => {
      track.onended = null;
      track.onmute = null;
      track.stop();
      void sound.close().catch(() => {});
    },
  };
}

/** iPhones: play over the ringer switch while listening, and like a call while talking. */
function audioSession(type: "auto" | "playback" | "play-and-record") {
  const session = (navigator as { audioSession?: { type: string } }).audioSession;
  if (session) session.type = type;
}

function savedSilenced(): Set<string> {
  try {
    const saved = JSON.parse(localStorage.getItem(MUTED_KEY) ?? "[]");
    return new Set(Array.isArray(saved) ? saved.filter((p) => typeof p === "string") : []);
  } catch {
    return new Set();
  }
}

function savedMode(): MicMode {
  try {
    return localStorage.getItem(MODE_KEY) === "always" ? "always" : "push";
  } catch {
    return "push";
  }
}

function savedKey(): TalkKey {
  try {
    const k = JSON.parse(localStorage.getItem(TALK_KEY) ?? "null") as TalkKey | null;
    return typeof k?.code === "string" && typeof k.label === "string" && !keyTaken(k.code)
      ? k
      : DEFAULT_KEY;
  } catch {
    return DEFAULT_KEY;
  }
}

function save(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Kept for as long as the table's open, then.
  }
}

export interface Voice {
  status: VoiceStatus;
  mic: MicState;
  /** You hear the others. Off, your microphone is off too. */
  sound: boolean;
  mode: MicMode;
  talkKey: TalkKey;
  /** Everyone in voice, you included. */
  peers: VoicePeer[];
  /** Players you've muted, for you only, on this device. */
  silenced: ReadonlySet<string>;
  /** Players your connection to isn't through: you can't hear each other, and it keeps trying. */
  lost: ReadonlySet<string>;
  /** Your microphones, once one's been allowed, and the one you picked ("" is the device's own). */
  mics: { id: string; label: string }[];
  micId: string;
  pickMic: (id: string) => void;
  /** Your microphone is on and nothing at all is coming in. */
  silentMic: boolean;
  /** How loud your microphone is right now, 0 to 1. */
  micLevel: () => number;
  join: () => void;
  leave: () => void;
  /** Push to talk: held, and let go. */
  press: () => void;
  release: () => void;
  /** Always on: the microphone on or off. */
  toggleMic: () => void;
  toggleSound: () => void;
  setMode: (mode: MicMode) => void;
  setTalkKey: (key: TalkKey) => void;
  silence: (player: string) => void;
}

/** Who's in voice, for the badge at each seat. */
export const VoiceSeats = createContext<ReadonlyMap<string, VoiceSeat>>(new Map());
export const useVoiceSeat = (player: string) => useContext(VoiceSeats).get(player);

/** `send`: the table's socket (false while it's reconnecting). `root`: where the badges are. */
export function useVoice(
  send: (m: ClientMessage) => boolean,
  say: (text: string) => void,
  root: RefObject<HTMLElement | null>,
) {
  const [status, setStatus] = useState<VoiceStatus>("off");
  const [micState, setMicState] = useState<MicState>("off");
  const [sound, setSound] = useState(true);
  const [mode, setModeState] = useState<MicMode>(savedMode);
  const [talkKey, setKeyState] = useState<TalkKey>(savedKey);
  /** The same, readable straight away: a hold and its release can come in one frame. */
  const now = useRef({ sound: true, mode, want: false, on: false });
  const [peers, setPeers] = useState<VoicePeer[]>([]);
  const [silenced, setSilenced] = useState<ReadonlySet<string>>(savedSilenced);
  const silencedRef = useRef(silenced);
  const [lost, setLost] = useState<ReadonlySet<string>>(new Set());
  const [mics, setMics] = useState<{ id: string; label: string }[]>([]);
  const [micId, setMicId] = useState(savedDevice);
  const micIdRef = useRef(micId);
  const [silentMic, setSilentMic] = useState(false);
  const you = useRef<string | null>(null);
  const mic = useRef<Mic | null>(null);
  const call = useRef<VoiceCall | null>(null);
  /** The table has said we're in on this connection: no longer in means moved to another device. */
  const seated = useRef(false);
  /** Goes up on leaving: whatever was on its way (the connection details, a microphone) is let go. */
  const visit = useRef(0);
  /** The microphone being asked for: a second press waits for the same one. */
  const opening = useRef<object | null>(null);

  const stop = useCallback(() => {
    visit.current += 1;
    call.current?.hangUp();
    call.current = null;
    mic.current?.close();
    mic.current = null;
    opening.current = null;
    seated.current = false;
    Object.assign(now.current, { sound: true, want: false, on: false });
    audioSession("auto");
    setStatus("off");
    setMicState("off");
    setSound(true);
    setLost(new Set());
    setSilentMic(false);
  }, []);

  const leave = useCallback(() => {
    send({ t: "voice", on: false });
    stop();
  }, [send, stop]);

  const join = useCallback(async () => {
    const mine = ++visit.current;
    setStatus("joining");
    // Straight from the tap, before anything's waited for.
    audioSession("playback");
    const speakers = unlockSpeakers();
    try {
      if (typeof RTCPeerConnection === "undefined") throw new Error("This browser can’t do voice.");
      const { iceServers } = await get<{ iceServers: RTCIceServer[] }>("/api/voice/ice");
      if (visit.current !== mine) return;
      call.current = new VoiceCall(
        speakers,
        iceServers,
        (to, signal) => void send({ t: "signal", to, signal }),
        silencedRef.current,
        (players) =>
          // The same people as before is no change, so nothing's drawn again.
          setLost((was) =>
            was.size === players.size && [...players].every((p) => was.has(p)) ? was : players,
          ),
      );
      if (!send({ t: "voice", on: true, muted: true }))
        throw new Error("Reconnecting… try again in a moment.");
      // A table still on an older version never answers: don't leave the button stuck.
      setTimeout(() => {
        if (visit.current !== mine || seated.current) return;
        leave();
        say("Couldn’t join voice. Try again in a minute.");
      }, JOIN_MS);
    } catch (e) {
      if (visit.current !== mine) return;
      stop();
      say((e as Error).message);
    }
  }, [send, say, stop, leave]);

  /** Tells the table how you are now. */
  const tell = useCallback(() => {
    const { on, sound } = now.current;
    return send({ t: "voice", on: true, muted: !on, deaf: !sound });
  }, [send]);

  /** Heard, or not: the microphone goes quiet before anyone's told. */
  const transmit = useCallback(
    (on: boolean) => {
      if (mic.current) mic.current.track.enabled = on;
      if (now.current.on === on) return;
      now.current.on = on;
      setMicState(on ? "on" : "off");
      tell();
    },
    [tell],
  );

  /** Lets the microphone go, so the device's own "in use" light goes out. */
  const closeMic = useCallback(() => {
    now.current.want = false;
    opening.current = null;
    transmit(false);
    setMicState("off");
    setSilentMic(false);
    if (!mic.current) return;
    mic.current.close();
    mic.current = null;
    audioSession("playback");
    void call.current?.speak(null);
  }, [transmit]);

  /** Wants to be heard: at once if the microphone's ready, else once it's open. */
  const talk = useCallback(async () => {
    if (!call.current || !seated.current || !now.current.sound) return;
    now.current.want = true;
    if (mic.current) return transmit(true);
    if (opening.current) return;
    const mine = {};
    opening.current = mine;
    setMicState("opening");
    try {
      audioSession("play-and-record");
      const opened = await openMic(micIdRef.current);
      if (opening.current !== mine) return opened.close();
      // Silent until we know it's still wanted.
      opened.track.enabled = false;
      // The phone took the microphone back (a call, say): show it, rather than silently unheard.
      opened.track.onended = () => {
        closeMic();
        say("Your microphone stopped. Turn it on again to talk.");
      };
      mic.current = opened;
      setSilentMic(false);
      // Names come with permission, so the list is read now. It's only for choosing: never a reason
      // not to talk.
      void navigator.mediaDevices
        .enumerateDevices?.()
        .then((all) =>
          setMics(
            all
              .filter((d) => d.kind === "audioinput" && d.deviceId && d.label)
              .map((d) => ({ id: d.deviceId, label: d.label })),
          ),
        )
        .catch(() => {});
      await call.current?.speak(opened.track);
      if (opening.current !== mine) return;
      opening.current = null;
      const { want } = now.current;
      transmit(want);
      setMicState(want ? "on" : "off");
      // Let go while the browser was still asking.
      if (!want) say("Your mic’s ready. Hold to talk.");
    } catch (e) {
      if (opening.current !== mine) return;
      closeMic();
      audioSession("playback");
      const { name, message } = e as Error;
      say(
        name === "NotAllowedError"
          ? "Allow the microphone for this site to talk. You can still listen."
          : name === "NotFoundError"
            ? "No microphone found. You can still listen."
            : message,
      );
    }
  }, [say, transmit, closeMic]);

  /** Another microphone, now: talking carries on through it. */
  const pickMic = useCallback(
    (id: string) => {
      micIdRef.current = id;
      setMicId(id);
      save(DEVICE_KEY, id);
      const { want } = now.current;
      if (!mic.current && !opening.current) return;
      closeMic();
      if (want) void talk();
    },
    [closeMic, talk],
  );
  const micLevel = useCallback(() => (now.current.on ? (mic.current?.level() ?? 0) : 0), []);

  // A phone takes the microphone away for a call or another app, and doesn't always give it back:
  // the browser says "muted" and everyone hears nothing. Back at the table, open it again.
  useEffect(() => {
    if (status !== "in") return;
    const back = () => {
      const m = mic.current;
      if (document.hidden || !m || opening.current) return;
      if (!m.track.muted && m.track.readyState !== "ended") return;
      const { want } = now.current;
      closeMic();
      if (want) void talk();
    };
    document.addEventListener("visibilitychange", back);
    return () => document.removeEventListener("visibilitychange", back);
  }, [status, closeMic, talk]);

  const press = useCallback(() => void talk(), [talk]);
  const release = useCallback(() => {
    if (now.current.mode !== "push") return;
    now.current.want = false;
    if (mic.current) transmit(false);
  }, [transmit]);

  const toggleMic = useCallback(() => {
    if (now.current.want) closeMic();
    else void talk();
  }, [talk, closeMic]);

  const toggleSound = useCallback(() => {
    if (!call.current) return;
    const sound = !now.current.sound;
    if (!sound) closeMic();
    now.current.sound = sound;
    setSound(sound);
    call.current.deafen(!sound);
    tell();
  }, [closeMic, tell]);

  const setMode = useCallback(
    (next: MicMode) => {
      if (next === now.current.mode) return;
      closeMic();
      now.current.mode = next;
      setModeState(next);
      save(MODE_KEY, next);
      // Picking "always on" means on.
      if (next === "always") void talk();
    },
    [closeMic, talk],
  );
  const setTalkKey = useCallback((key: TalkKey) => {
    setKeyState(key);
    save(TALK_KEY, JSON.stringify(key));
  }, []);

  // Your key, held to talk (or tapped, always on). Never while you're typing.
  useEffect(() => {
    if (status !== "in") return;
    const down = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (e.code !== talkKey.code || e.ctrlKey || e.metaKey || e.altKey) return;
      if (t?.isContentEditable || t?.matches?.("input:not([type=range]),textarea,select")) return;
      e.preventDefault();
      if (e.repeat) return;
      if (now.current.mode === "push") press();
      else toggleMic();
    };
    const up = (e: KeyboardEvent) => {
      if (e.code === talkKey.code) release();
    };
    // Gone to another window mid-hold, the key coming up is never heard of here.
    const hidden = () => {
      if (document.hidden) release();
    };
    addEventListener("keydown", down);
    addEventListener("keyup", up);
    addEventListener("blur", release);
    document.addEventListener("visibilitychange", hidden);
    return () => {
      removeEventListener("keydown", down);
      removeEventListener("keyup", up);
      removeEventListener("blur", release);
      document.removeEventListener("visibilitychange", hidden);
    };
  }, [status, talkKey.code, press, release, toggleMic]);

  const onVoice = useCallback(
    ({ me, peers: all, full }: Extract<ServerMessage, { t: "voice" }>, first: boolean) => {
      setPeers(all);
      if (!call.current) return;
      if (me) {
        you.current = all.find((p) => p.id === me)?.player ?? null;
        seated.current = true;
        setStatus((s) => (s === "joining" ? "in" : s));
        call.current.sync(me, all);
      } else if (full) {
        stop();
        say("Voice is full.");
      } else if (first) {
        // The socket dropped and came back: take our place again.
        seated.current = false;
        tell();
      } else if (seated.current) {
        stop();
        say("You joined voice on another device.");
      }
    },
    [say, stop, tell],
  );
  const onSignal = useCallback((from: string, signal: VoiceSignal) => {
    call.current?.receive(from, signal);
  }, []);

  const silence = useCallback((player: string) => {
    const next = new Set(silencedRef.current);
    if (!next.delete(player)) next.add(player);
    silencedRef.current = next;
    setSilenced(next);
    call.current?.silence(next);
    save(MUTED_KEY, JSON.stringify([...next]));
  }, []);

  const on = status === "in";

  // While you're in: the badges of whoever's talking move with their voice. Straight on the
  // page, not through React, ten times a second.
  useEffect(() => {
    if (!on) return;
    const heard = new Map<string, number>();
    const mine = now.current;
    const show = () => {
      const now = Date.now();
      const levels = new Map(call.current?.levels());
      const m = mic.current;
      if (you.current && m) {
        const level = m.level();
        levels.set(you.current, level);
        if (mine.on) m.sentMs += 100;
        if (level > NOTHING) m.heard = true;
        // Two seconds of holding the button and not a sound. (Always on, give them longer to speak.)
        const long = mine.mode === "push" ? 2_000 : 10_000;
        setSilentMic(!m.heard && m.measuring() && m.sentMs >= long);
      }
      for (const [player, level] of levels) if (level > LOUD) heard.set(player, now);
      for (const el of root.current?.querySelectorAll<HTMLElement>(".voice-badge") ?? []) {
        const player = el.dataset.voice ?? "";
        const talking = now - (heard.get(player) ?? 0) < HOLD_MS;
        el.toggleAttribute("data-talking", talking);
        const size = talking ? Math.min(1, Math.sqrt(levels.get(player) ?? 0) * 1.6) : 0;
        el.style.setProperty("--loud", size.toFixed(2));
      }
    };
    const timer = setInterval(show, 100);
    // Any tap also restarts sound the browser held back.
    const again = () => call.current?.playAll();
    document.addEventListener("click", again);
    return () => {
      clearInterval(timer);
      document.removeEventListener("click", again);
      for (const el of root.current?.querySelectorAll<HTMLElement>(".voice-badge") ?? [])
        el.removeAttribute("data-talking");
    };
  }, [on, root]);

  // Said once each, and in the panel for as long as it's so.
  const told = useRef(new Set<string>());
  useEffect(() => {
    if (!on) told.current.clear();
    for (const p of lost) {
      if (told.current.has(p)) continue;
      told.current.add(p);
      const name = peers.find((x) => x.player === p)?.name ?? p;
      say(`You and ${name} can’t hear each other yet. Still trying to connect.`);
    }
  }, [on, lost, peers, say]);
  useEffect(() => {
    if (silentMic) say("Nobody can hear you: your mic isn’t picking anything up.");
  }, [silentMic, say]);

  // The table page gone (another table, signed out) leaves voice.
  const leaveRef = useRef(leave);
  leaveRef.current = leave;
  useEffect(
    () => () => {
      if (call.current) leaveRef.current();
      else visit.current += 1;
    },
    [],
  );

  const seats = useMemo(() => new Map(peers.map((p) => [p.player, seatOf(p)])), [peers]);
  const voice: Voice = {
    status,
    mic: micState,
    sound,
    mode,
    talkKey,
    peers,
    silenced,
    lost,
    mics,
    micId,
    pickMic,
    silentMic,
    micLevel,
    join,
    leave,
    press,
    release,
    toggleMic,
    toggleSound,
    setMode,
    setTalkKey,
    silence,
  };
  return { voice, seats, onVoice, onSignal };
}

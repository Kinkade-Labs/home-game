/**
 * Voice at the table: everyone in it hears each other, browser to browser (WebRTC). The table's
 * socket says who's in and carries the messages that connect each pair (apps/worker/src/voice.ts).
 *
 * You're out until you tap in, and then you're **listening**: no microphone, and no asking for
 * one. Tap again and you're **talking**. Going back to listening lets the microphone go, so the
 * phone's own "in use" light goes out too. Leaving the table leaves voice.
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

/** "opening": asking for the microphone, on the way from listening to talking. */
export type VoiceStatus = "off" | "joining" | "listening" | "opening" | "talking";

/** The table takes ten in voice: nine besides you. */
const OTHERS = 9;
/** Louder than this (0 to 1) is talking, not a quiet room; it holds a moment between words. */
const LOUD = 0.012;
const HOLD_MS = 350;
/** How long to wait for the table to let you in. */
const JOIN_MS = 8000;
const MUTED_KEY = "home-game.voice-muted";

interface Line {
  player: string;
  pc: RTCPeerConnection;
  audio: HTMLAudioElement;
  /** Ways in that came before the offer or answer they belong to. */
  waiting: RTCIceCandidateInit[];
  /** One step at a time: each message waits for the one before. */
  queue: Promise<void>;
}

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

  constructor(
    private readonly speakers: HTMLAudioElement[],
    private readonly servers: RTCIceServer[],
    private readonly send: (to: string, signal: VoiceSignal) => void,
    private silenced: ReadonlySet<string>,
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
    await Promise.all(
      [...this.lines.values()].map((line) =>
        line.pc.getTransceivers()[0]?.sender.replaceTrack(track),
      ),
    );
    // Starting or stopping a phone's microphone can pause what's playing.
    this.playAll();
  }

  silence(players: ReadonlySet<string>) {
    this.silenced = players;
    for (const line of this.lines.values()) line.audio.muted = players.has(line.player);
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
    audio.muted = this.silenced.has(player);
    const line: Line = { player, pc, audio, waiting: [], queue: Promise.resolve() };
    this.lines.set(id, line);
    pc.onicecandidate = (e) => {
      if (e.candidate) this.send(id, { candidate: { ...e.candidate.toJSON() } });
    };
    pc.ontrack = (e) => {
      audio.srcObject = new MediaStream([e.track]);
      void audio.play().catch(() => {});
    };
    if ((this.me ?? "") > id) return;
    pc.onnegotiationneeded = () =>
      this.step(line, async () => {
        await pc.setLocalDescription();
        this.describe(id, line);
      });
    // Wi-Fi to mobile data and the like: find another way through.
    pc.onconnectionstatechange = () => {
      if (pc.connectionState === "failed") pc.restartIce();
    };
    pc.addTransceiver(this.track ?? "audio", { direction: "sendrecv" });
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
    line.pc.close();
    line.audio.pause();
    line.audio.srcObject = null;
    this.speakers.push(line.audio);
  }
}

/** Your own microphone: its track, how loud it is, and letting it go. */
interface Mic {
  track: MediaStreamTrack;
  level: () => number;
  close: () => void;
}

async function openMic(): Promise<Mic> {
  if (!navigator.mediaDevices?.getUserMedia)
    throw new Error("This browser can’t use a microphone.");
  const stream = await navigator.mediaDevices.getUserMedia({
    audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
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
    level: () => {
      meter.getFloatTimeDomainData(wave);
      return Math.sqrt(wave.reduce((sum, x) => sum + x * x, 0) / wave.length);
    },
    close: () => {
      track.onended = null;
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

export interface Voice {
  status: VoiceStatus;
  /** You're in: listening or talking. */
  on: boolean;
  /** Everyone in voice, you included. */
  peers: VoicePeer[];
  /** Players you've muted, for you only, on this device. */
  silenced: ReadonlySet<string>;
  /** The microphone button: in to listen, then between listening and talking. */
  tap: () => void;
  leave: () => void;
  silence: (player: string) => void;
}

/** Who's in voice, for the badge at each seat: true while their microphone's on. */
export const VoiceSeats = createContext<ReadonlyMap<string, boolean>>(new Map());
export const useVoiceSeat = (player: string) => useContext(VoiceSeats).get(player);

/** `send`: the table's socket (false while it's reconnecting). `root`: where the badges are. */
export function useVoice(
  send: (m: ClientMessage) => boolean,
  say: (text: string) => void,
  root: RefObject<HTMLElement | null>,
) {
  const [status, setStatus] = useState<VoiceStatus>("off");
  const [peers, setPeers] = useState<VoicePeer[]>([]);
  const [silenced, setSilenced] = useState<ReadonlySet<string>>(savedSilenced);
  const silencedRef = useRef(silenced);
  const you = useRef<string | null>(null);
  const mic = useRef<Mic | null>(null);
  const call = useRef<VoiceCall | null>(null);
  /** The table has said we're in on this connection: no longer in means moved to another device. */
  const seated = useRef(false);
  /** Goes up on leaving: whatever was on its way (the connection details, a microphone) is let go. */
  const visit = useRef(0);

  const stop = useCallback(() => {
    visit.current += 1;
    call.current?.hangUp();
    call.current = null;
    mic.current?.close();
    mic.current = null;
    seated.current = false;
    audioSession("auto");
    setStatus("off");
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

  const listen = useCallback(() => {
    mic.current?.close();
    mic.current = null;
    audioSession("playback");
    void call.current?.speak(null);
    send({ t: "voice", on: true, muted: true });
    setStatus("listening");
  }, [send]);

  const talk = useCallback(async () => {
    const mine = visit.current;
    setStatus("opening");
    try {
      audioSession("play-and-record");
      const opened = await openMic();
      if (visit.current !== mine) return opened.close();
      mic.current = opened;
      // The phone took the microphone back (a call, say): show it, rather than silently unheard.
      opened.track.onended = () => {
        listen();
        say("Your microphone stopped. Tap to talk again.");
      };
      await call.current?.speak(opened.track);
      if (visit.current !== mine) return;
      send({ t: "voice", on: true, muted: false });
      setStatus("talking");
    } catch (e) {
      if (visit.current !== mine) return;
      listen();
      const { name, message } = e as Error;
      say(
        name === "NotAllowedError"
          ? "Allow the microphone for this site to talk. You can still listen."
          : name === "NotFoundError"
            ? "No microphone found. You can still listen."
            : message,
      );
    }
  }, [send, say, listen]);

  const tap = useCallback(() => {
    if (status === "off") void join();
    else if (status === "listening") void talk();
    else if (status === "talking") listen();
  }, [status, join, talk, listen]);

  const onVoice = useCallback(
    ({ me, peers: now, full }: Extract<ServerMessage, { t: "voice" }>, first: boolean) => {
      setPeers(now);
      if (!call.current) return;
      if (me) {
        you.current = now.find((p) => p.id === me)?.player ?? null;
        seated.current = true;
        setStatus((s) => (s === "joining" ? "listening" : s));
        call.current.sync(me, now);
      } else if (full) {
        stop();
        say("Voice is full.");
      } else if (first) {
        // The socket dropped and came back: take our place again.
        seated.current = false;
        send({ t: "voice", on: true, muted: !mic.current });
      } else if (seated.current) {
        stop();
        say("You joined voice on another device.");
      }
    },
    [send, say, stop],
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
    try {
      localStorage.setItem(MUTED_KEY, JSON.stringify([...next]));
    } catch {
      // Muted for as long as the table's open, then.
    }
  }, []);

  const on = status === "listening" || status === "opening" || status === "talking";

  // While you're in: the badges of whoever's talking move with their voice. Straight on the
  // page, not through React, ten times a second.
  useEffect(() => {
    if (!on) return;
    const heard = new Map<string, number>();
    const show = () => {
      const now = Date.now();
      const levels = new Map(call.current?.levels());
      if (you.current && mic.current) levels.set(you.current, mic.current.level());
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

  // Leaving the table leaves voice.
  const leaveRef = useRef(leave);
  leaveRef.current = leave;
  useEffect(
    () => () => {
      if (call.current) leaveRef.current();
      else visit.current += 1;
    },
    [],
  );

  const seats = useMemo(() => new Map(peers.map((p) => [p.player, !p.muted])), [peers]);
  const voice: Voice = { status, on, peers, silenced, tap, leave, silence };
  return { voice, seats, onVoice, onSignal };
}

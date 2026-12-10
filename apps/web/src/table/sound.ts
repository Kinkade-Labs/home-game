/**
 * The table's sounds, made in the page with Web Audio (oscillators, filtered noise, short
 * envelopes; no files): 1C's synthesis, lifted with its numbers (TUNE.sounds).
 *
 * A browser plays sound only after the player's first tap, so the audio starts on the first
 * pointer or key press on the page (`unlockOnFirstTap`) and nothing is queued before it: a moment
 * that happens earlier is silent rather than saved up. Each player's own settings (sound on or
 * off, volume, vibrate) apply here and change only their own table.
 */
import { type SoundName, TUNE } from "./tune";

type Out = AudioNode;
type Fn = (o: Out, t: number, p: number) => void;

let AC: AudioContext | null = null;
let master: GainNode | null = null;
let NOISE: AudioBuffer | null = null;
const prefs = { on: true, volume: TUNE.master, vibrate: true };

/** The player's sound settings. */
export function configureSound(s: { sound: boolean; volume: number; vibrate: boolean }) {
  prefs.on = s.sound;
  prefs.volume = Math.max(0, Math.min(1, s.volume));
  prefs.vibrate = s.vibrate;
  if (master) master.gain.value = prefs.volume;
}

/** The volume alone, as the player moves the slider (heard at once, before it's saved). */
export function setVolume(v: number) {
  prefs.volume = Math.max(0, Math.min(1, v));
  if (master) master.gain.value = prefs.volume;
}

function audio(): AudioContext | null {
  if (!AC) {
    const C =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!C) return null;
    AC = new C();
    master = AC.createGain();
    master.gain.value = prefs.volume;
    const comp = AC.createDynamicsCompressor();
    comp.threshold.value = -12;
    comp.ratio.value = 4;
    master.connect(comp).connect(AC.destination);
    NOISE = AC.createBuffer(1, AC.sampleRate, AC.sampleRate);
    const d = NOISE.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  if (AC.state === "suspended") AC.resume().catch(() => {});
  return AC;
}

/** Starts the audio on the first tap or key (a browser rule); returns the undo. */
export function unlockOnFirstTap(): () => void {
  const go = () => {
    audio();
  };
  addEventListener("pointerdown", go, true);
  addEventListener("keydown", go, true);
  return () => {
    removeEventListener("pointerdown", go, true);
    removeEventListener("keydown", go, true);
  };
}

function tone(
  out: Out,
  t: number,
  f: number,
  dur: number,
  o: { type?: OscillatorType; to?: number; glide?: number; vol?: number; attack?: number } = {},
) {
  const ac = AC as AudioContext;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = o.type ?? "sine";
  osc.frequency.setValueAtTime(f, t);
  if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, t + (o.glide ?? dur * 0.6));
  const v = o.vol ?? 0.3;
  const a = o.attack ?? 0.004;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(v, t + a);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(out);
  osc.start(t);
  osc.stop(t + dur + 0.03);
}

function noise(
  out: Out,
  t: number,
  dur: number,
  o: {
    type?: BiquadFilterType;
    f?: number;
    to?: number;
    q?: number;
    vol?: number;
    attack?: number;
  } = {},
) {
  const ac = AC as AudioContext;
  const src = ac.createBufferSource();
  const f = ac.createBiquadFilter();
  const g = ac.createGain();
  src.buffer = NOISE;
  f.type = o.type ?? "bandpass";
  f.frequency.setValueAtTime(o.f ?? 2000, t);
  if (o.to) f.frequency.exponentialRampToValueAtTime(o.to, t + dur);
  f.Q.value = o.q ?? 1;
  const v = o.vol ?? 0.3;
  const a = o.attack ?? 0.002;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(v, t + a);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(f).connect(g).connect(out);
  src.start(t, Math.random() * 0.5);
  src.stop(t + dur + 0.03);
}

const click = (o: Out, t: number, p: number, v = 0.5, f = 3600) => {
  noise(o, t, 0.028, { f: f * p * (0.92 + Math.random() * 0.16), q: 4, vol: v });
  tone(o, t, 2600 * p, 0.035, { vol: v * 0.18, type: "triangle" });
};

/** Each sound, as 1C wrote it. */
const SOUNDS: Record<SoundName, Fn> = {
  // Rising two-note pop, the loudest.
  yourTurn: (o, t, p) => {
    noise(o, t, 0.02, { f: 4000, q: 2, vol: 0.3 });
    tone(o, t, 784 * p, 0.16, { type: "triangle", vol: 0.55 });
    tone(o, t, 392 * p, 0.14, { vol: 0.25 });
    tone(o, t + 0.1, 1175 * p, 0.34, { type: "triangle", vol: 0.6 });
    tone(o, t + 0.1, 587 * p, 0.3, { vol: 0.25 });
  },
  // Soft double tick.
  warn: (o, t, p) => {
    for (const d of [0, 0.12]) {
      tone(o, t + d, 1500 * p, 0.05, { to: 1000 * p, vol: 0.5 });
      noise(o, t + d, 0.015, { f: 3000, q: 3, vol: 0.2 });
    }
  },
  // Lub-dub each second.
  heartbeat: (o, t, p) => {
    tone(o, t, 240 * p, 0.12, { to: 150 * p, type: "triangle", vol: 0.7 });
    tone(o, t, 480 * p, 0.05, { vol: 0.15 });
    tone(o, t + 0.16, 210 * p, 0.1, { to: 140 * p, type: "triangle", vol: 0.45 });
  },
  bank: (o, t, p) => {
    tone(o, t, 660 * p, 0.12, { to: 990 * p, type: "triangle", vol: 0.4 });
  },
  // Barely there.
  turnTick: (o, t, p) => {
    tone(o, t, 1900 * p, 0.03, { vol: 0.5 });
  },
  // Two knuckle knocks.
  check: (o, t, p) => {
    [0, 0.1].forEach((d, i) => {
      noise(o, t + d, 0.05, { type: "lowpass", f: 1100 * p, q: 0.8, vol: 0.8 - i * 0.15 });
      tone(o, t + d, 330 * p, 0.06, { to: 220 * p, type: "triangle", vol: 0.5 - i * 0.1 });
    });
  },
  // Two chip clicks.
  call: (o, t, p) => {
    click(o, t, p, 0.55);
    click(o, t + 0.055, p, 0.45);
  },
  // Chip clack, rising pop.
  bet: (o, t, p) => {
    click(o, t, p, 0.5);
    click(o, t + 0.04, p, 0.45);
    click(o, t + 0.085, p, 0.4);
    tone(o, t + 0.06, 520 * p, 0.12, { to: 900 * p, type: "triangle", vol: 0.3 });
  },
  // Bet, a step higher.
  raise: (o, t, p) => {
    [0, 0.035, 0.07, 0.1].forEach((d, i) => {
      click(o, t + d, p * 1.05, 0.5 - i * 0.05);
    });
    tone(o, t + 0.07, 620 * p, 0.14, { to: 1180 * p, type: "triangle", vol: 0.34 });
  },
  // Short swish.
  fold: (o, t, p) => {
    noise(o, t, 0.17, { f: 2400 * p, to: 700 * p, q: 1.2, vol: 0.45, attack: 0.02 });
  },
  // Chip ripple, low two-tone.
  allIn: (o, t, p) => {
    for (let i = 0; i < 7; i++) click(o, t + i * 0.032 * (1 - i * 0.06), p, 0.45);
    tone(o, t + 0.2, 392 * p, 0.2, { type: "triangle", vol: 0.45 });
    tone(o, t + 0.31, 523 * p, 0.32, { type: "triangle", vol: 0.45 });
    tone(o, t + 0.31, 262 * p, 0.3, { vol: 0.25 });
  },
  // One riffle as every card goes out.
  deal: (o, t, p) => {
    noise(o, t, 0.2, {
      type: "bandpass",
      f: 3400 * p,
      to: 2200 * p,
      q: 0.9,
      vol: 0.45,
      attack: 0.03,
    });
    for (let i = 0; i < 6; i++) {
      noise(o, t + 0.02 + i * 0.026, 0.022, {
        type: "highpass",
        f: 3000 * p,
        q: 0.7,
        vol: 0.32 - i * 0.03,
      });
    }
  },
  // A snap.
  flip: (o, t, p) => {
    noise(o, t, 0.03, { f: 1800 * p, q: 1.5, vol: 0.6 });
    tone(o, t, 880 * p, 0.04, { vol: 0.15 });
  },
  // A slide and a settle.
  gather: (o, t, p) => {
    noise(o, t, 0.16, { f: 3200 * p, q: 2, vol: 0.25, attack: 0.04 });
    for (let i = 0; i < 4; i++) click(o, t + 0.14 + i * 0.03, p, 0.4 - i * 0.05);
  },
  // Bright two-tone.
  win: (o, t, p) => {
    tone(o, t, 1047 * p, 0.3, { type: "triangle", vol: 0.45 });
    tone(o, t + 0.11, 1568 * p, 0.45, { type: "triangle", vol: 0.45 });
    tone(o, t + 0.11, 784 * p, 0.4, { vol: 0.2 });
  },
  // Three notes, a little more.
  youWin: (o, t, p) => {
    (
      [
        [1047, 0],
        [1319, 0.09],
        [1568, 0.18],
      ] as const
    ).forEach(([f, d], i) => {
      tone(o, t + d, f * p, i === 2 ? 0.6 : 0.28, { type: "triangle", vol: 0.45 });
      tone(o, t + d, (f * p) / 2, 0.25, { vol: 0.18 });
    });
    tone(o, t + 0.18, 2093 * p, 0.5, { vol: 0.08 });
  },
  // Fine ticks, rising.
  count: (o, t, p) => {
    for (let i = 0; i < 10; i++) tone(o, t + i * 0.075, (1800 + i * 90) * p, 0.02, { vol: 0.25 });
  },
  // Soft pop.
  chat: (o, t, p) => {
    tone(o, t, 540 * p, 0.09, { to: 1080 * p, glide: 0.05, vol: 0.5 });
  },
  // Pop, a little lower.
  chatMine: (o, t, p) => {
    tone(o, t, 880 * p, 0.08, { to: 600 * p, glide: 0.05, vol: 0.45 });
  },
  // Whoosh, then a squeak.
  rat: (o, t, p) => {
    noise(o, t, 0.42, { f: 500 * p, to: 2600 * p, q: 1.4, vol: 0.3, attack: 0.12 });
    for (const d of [0, 0.07]) {
      tone(o, t + 0.5 + d, 2400 * p, 0.05, {
        to: 3100 * p,
        glide: 0.03,
        type: "triangle",
        vol: 0.3,
      });
    }
  },
  // Quick sizes, − / +.
  ui: (o, t, p) => {
    tone(o, t, 1600 * p, 0.018, { vol: 0.5 });
  },
  // A question: up, then a lift.
  ask: (o, t, p) => {
    tone(o, t, 660 * p, 0.1, { type: "triangle", vol: 0.4 });
    tone(o, t + 0.09, 880 * p, 0.16, { to: 990 * p, type: "triangle", vol: 0.4 });
  },
  // The river snap, twice and higher.
  again: (o, t, p) => {
    [0, 0.07].forEach((d, i) => {
      noise(o, t + d, 0.03, { f: (1800 + i * 500) * p, q: 1.5, vol: 0.55 });
      tone(o, t + d, (880 + i * 330) * p, 0.05, { vol: 0.18 });
    });
    tone(o, t + 0.12, 700 * p, 0.14, { to: 1050 * p, type: "triangle", vol: 0.22 });
  },
  // A nit button: a clack onto the felt, then a bright ping.
  nitButton: (o, t, p) => {
    noise(o, t, 0.04, { type: "lowpass", f: 1500 * p, q: 0.9, vol: 0.7 });
    tone(o, t, 420 * p, 0.05, { to: 300 * p, type: "triangle", vol: 0.45 });
    tone(o, t + 0.07, 1319 * p, 0.22, { type: "triangle", vol: 0.42 });
    tone(o, t + 0.07, 2637 * p, 0.12, { vol: 0.1 });
  },
  // A softer two-tone.
  winSoft: (o, t, p) => {
    tone(o, t, 784 * p, 0.24, { vol: 0.35 });
    tone(o, t + 0.1, 1047 * p, 0.32, { vol: 0.3 });
  },
};

/** Plays a sound now (or `when` seconds from now), if the player has sound on and has tapped. */
export function play(name: SoundName, when = 0) {
  if (!prefs.on || !AC || !master) return;
  if (AC.state !== "running") {
    // Woken from the background: resume, but don't save this one up for later.
    if (AC.state === "suspended") AC.resume().catch(() => {});
    return;
  }
  const cfg = TUNE.sounds[name];
  const out = AC.createGain();
  out.gain.value = cfg.vol;
  out.connect(master);
  SOUNDS[name](out, AC.currentTime + 0.005 + when, cfg.pitch);
}

/** A short buzz (Android; iPhones ignore it), if the player has vibrate on. */
export function buzz(kind: keyof typeof TUNE.vibrate) {
  // Only after the first tap: before it, browsers refuse (and complain).
  if (!prefs.vibrate || !AC || typeof navigator === "undefined" || !navigator.vibrate) return;
  try {
    navigator.vibrate(TUNE.vibrate[kind] as number[]);
  } catch {
    // Some browsers throw without a recent tap; a missed buzz is fine.
  }
}

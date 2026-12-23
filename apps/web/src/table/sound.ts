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
/** Off the table page, in voice: only what needs you is heard. */
const CALLS = new Set<SoundName>(["yourTurn", "warn", "heartbeat", "bank", "ask"]);
let away = false;
export function setAway(value: boolean) {
  away = value;
}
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

/**
 * Starts the audio on the first tap or key (a browser rule); returns the undo.
 * iPhones only count the end of a touch (or a click) as the tap that may start sound, never
 * `pointerdown`, so it listens for those too, and plays one silent sample inside the tap.
 */
export function unlockOnFirstTap(): () => void {
  const events = ["pointerdown", "pointerup", "touchend", "click", "keydown"] as const;
  const go = () => {
    const ac = audio();
    if (!ac) return;
    try {
      const src = ac.createBufferSource();
      src.buffer = ac.createBuffer(1, 1, ac.sampleRate);
      src.connect(ac.destination);
      src.start(0);
    } catch {
      // Nothing to unlock with; the next tap tries again.
    }
  };
  for (const e of events) addEventListener(e, go, true);
  return () => {
    for (const e of events) removeEventListener(e, go, true);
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

/** 5A's fiesta voices: a nylon-string pluck, a strum, a brass section, a whoop. */
function pluck(out: Out, t: number, f: number, dur: number, v: number) {
  const ac = AC as AudioContext;
  const osc = ac.createOscillator();
  const fl = ac.createBiquadFilter();
  const g = ac.createGain();
  osc.type = "sawtooth";
  osc.frequency.value = f;
  fl.type = "lowpass";
  fl.Q.value = 0.7;
  fl.frequency.setValueAtTime(Math.min(12000, f * 9), t);
  fl.frequency.exponentialRampToValueAtTime(f * 1.3, t + dur * 0.45);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(v, t + 0.003);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(fl).connect(g).connect(out);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

function strum(out: Out, t: number, notes: number[], v: number, gap = 0.016) {
  notes.forEach((f, i) => {
    pluck(out, t + i * gap, f, 0.85, v * (1 - i * 0.05));
  });
  noise(out, t, 0.05, { f: 5000, q: 0.8, vol: v * 0.25 });
}

function brass(out: Out, t: number, freqs: number[], dur: number, v: number, vib = 0) {
  const ac = AC as AudioContext;
  for (const f of freqs) {
    for (const dt of [-8, 0, 8]) {
      const osc = ac.createOscillator();
      const fl = ac.createBiquadFilter();
      const g = ac.createGain();
      osc.type = "sawtooth";
      osc.frequency.value = f;
      osc.detune.value = dt;
      if (vib) {
        const l = ac.createOscillator();
        const lg = ac.createGain();
        l.frequency.value = 5.5;
        lg.gain.value = vib;
        l.connect(lg).connect(osc.detune);
        l.start(t + 0.15);
        l.stop(t + dur + 0.05);
      }
      fl.type = "lowpass";
      fl.Q.value = 1.2;
      fl.frequency.setValueAtTime(f * 1.2, t);
      fl.frequency.linearRampToValueAtTime(f * 5, t + 0.05);
      fl.frequency.exponentialRampToValueAtTime(f * 2.2, t + dur);
      const a = (v / (3 * freqs.length)) * 1.6;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(a, t + 0.03);
      g.gain.setValueAtTime(a * 0.8, t + Math.max(0.04, dur - 0.08));
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(fl).connect(g).connect(out);
      osc.start(t);
      osc.stop(t + dur + 0.05);
    }
  }
}

function whoop(out: Out, t: number, p: number, v: number) {
  const ac = AC as AudioContext;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  const l = ac.createOscillator();
  const lg = ac.createGain();
  osc.type = "triangle";
  osc.frequency.setValueAtTime(520 * p, t);
  osc.frequency.exponentialRampToValueAtTime(1250 * p, t + 0.22);
  osc.frequency.exponentialRampToValueAtTime(1050 * p, t + 0.5);
  l.frequency.value = 9;
  lg.gain.value = 30;
  l.connect(lg).connect(osc.frequency);
  l.start(t);
  l.stop(t + 0.6);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(v, t + 0.06);
  g.gain.setValueAtTime(v * 0.8, t + 0.36);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.56);
  osc.connect(g).connect(out);
  osc.start(t);
  osc.stop(t + 0.6);
}

/** A G chord for the strums (G2 B… up to G4). */
const G_CHORD = [98, 146.8, 196, 246.9, 293.7, 392];

/** Each sound, as 1C wrote it (and 4A's draw, 5A's fiesta). */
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
  // Rat Jack's maracas: two bars of shakes, the beat louder.
  maracas: (o, t, p) => {
    for (let i = 0; i < 16; i++) {
      noise(o, t + i * 0.14, 0.06, { f: 6500 * p, q: 1.2, vol: i % 4 === 0 ? 0.45 : 0.2 });
    }
  },
  // The other friends (friends.tsx). Sol: a crumble to ash, then up out of it.
  crumble: (o, t, p) => {
    noise(o, t, 0.8, { type: "lowpass", f: 1800 * p, to: 200 * p, vol: 0.5, attack: 0.1 });
  },
  rise: (o, t, p) => {
    [523, 659, 784, 1047, 1319].forEach((f, i) => {
      tone(o, t + i * 0.11, f * p, 0.5, { type: "triangle", vol: 0.3 });
    });
    noise(o, t, 0.9, { f: 2000 * p, to: 7000 * p, q: 1.2, vol: 0.12, attack: 0.5 });
  },
  // Dumpling Sam blows: steam, and a kettle's whistle over it.
  steam: (o, t, p) => {
    noise(o, t, 0.7, { type: "highpass", f: 3500 * p, vol: 0.5, attack: 0.05 });
    tone(o, t, 1500 * p, 0.6, { to: 2300 * p, glide: 0.3, vol: 0.18, attack: 0.08 });
  },
  // The Rat King: a small fanfare as he marches in, and a bite of cheese.
  royal: (o, t, p) => {
    for (const [d, f, len] of [
      [0, 392, 0.12],
      [0.16, 392, 0.12],
      [0.32, 392, 0.12],
      [0.48, 523, 0.5],
    ] as const)
      tone(o, t + d, f * p, len, { type: "sawtooth", vol: 0.18, attack: 0.015 });
  },
  munch: (o, t, p) => {
    for (const d of [0, 0.13, 0.26])
      noise(o, t + d, 0.07, { type: "lowpass", f: 1400 * p, q: 1, vol: 0.6 });
  },
  // Connor's closet door, then ta-da.
  creak: (o, t, p) => {
    tone(o, t, 180 * p, 0.6, { type: "sawtooth", to: 330 * p, glide: 0.5, vol: 0.14, attack: 0.1 });
  },
  tada: (o, t, p) => {
    for (const f of [523, 659, 784]) {
      tone(o, t, f * p, 0.12, { type: "sawtooth", vol: 0.12 });
      tone(o, t + 0.18, f * p, 0.8, { type: "sawtooth", vol: 0.14, attack: 0.02 });
    }
  },
  roar: (o, t, p) => {
    tone(o, t, 170 * p, 1.1, { type: "sawtooth", to: 55 * p, glide: 0.9, vol: 0.45, attack: 0.08 });
    noise(o, t, 1.1, { type: "lowpass", f: 700 * p, to: 250 * p, vol: 0.7, attack: 0.08 });
  },
  // Angst: the hair goes over, and what he thinks of it all.
  hairFlip: (o, t, p) => {
    noise(o, t, 0.28, { f: 600 * p, to: 3000 * p, q: 1.3, vol: 0.45, attack: 0.1 });
  },
  sigh: (o, t, p) => {
    noise(o, t, 0.9, { f: 1500 * p, to: 450 * p, q: 0.9, vol: 0.4, attack: 0.16 });
    tone(o, t + 0.05, 250 * p, 0.8, { to: 140 * p, glide: 0.7, vol: 0.18, attack: 0.15 });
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
  // 4A: a light tick, up when marked, down when not (the pitch says which).
  mark: (o, t, p) => {
    noise(o, t, 0.02, { f: 2600 * p, q: 3, vol: 0.35 });
    tone(o, t, 1320 * p, 0.04, { vol: 0.35, type: "triangle" });
  },
  // 4A: your draw: cards out (a swish), new cards in (a riffle and a snap).
  draw: (o, t, p) => {
    noise(o, t, 0.14, { f: 2600 * p, to: 900 * p, q: 1.2, vol: 0.4, attack: 0.015 });
    for (let i = 0; i < 3; i++) {
      noise(o, t + 0.2 + i * 0.03, 0.022, {
        type: "highpass",
        f: 3200 * p,
        q: 0.7,
        vol: 0.3 - i * 0.05,
      });
    }
    noise(o, t + 0.34, 0.03, { f: 1800 * p, q: 1.5, vol: 0.55 });
    tone(o, t + 0.34, 880 * p, 0.05, { vol: 0.16 });
  },
  // 4A: someone else draws: a softer swish and riffle.
  drawOther: (o, t, p) => {
    noise(o, t, 0.1, { f: 2200 * p, to: 1000 * p, q: 1.2, vol: 0.35, attack: 0.015 });
    for (let i = 0; i < 2; i++) {
      noise(o, t + 0.16 + i * 0.03, 0.02, { type: "highpass", f: 3000 * p, q: 0.7, vol: 0.25 });
    }
  },
  // 4A: a draw round starts: two soft low notes.
  drawRound: (o, t, p) => {
    tone(o, t, 523 * p, 0.12, { type: "triangle", vol: 0.3 });
    tone(o, t + 0.08, 659 * p, 0.18, { type: "triangle", vol: 0.3 });
  },
  // 5A: ¡Destino! pops up: strum, strum, a brass stab, a long chord, a whoop.
  fiesta: (o, t, p) => {
    strum(
      o,
      t,
      G_CHORD.map((f) => f * p),
      0.32,
    );
    strum(
      o,
      t + 0.2,
      [...G_CHORD].reverse().map((f) => f * p),
      0.24,
      0.01,
    );
    brass(o, t + 0.36, [293.7 * p, 370 * p, 440 * p], 0.13, 0.5);
    brass(o, t + 0.52, [392 * p, 493.9 * p, 587.3 * p], 0.75, 0.6, 14);
    whoop(o, t + 0.82, p, 0.14);
  },
  // 5A: someone is in: a chip and a high pluck.
  optIn: (o, t, p) => {
    click(o, t, p, 0.5);
    click(o, t + 0.05, p, 0.4);
    pluck(o, t + 0.04, 784 * p, 0.35, 0.3);
    pluck(o, t + 0.09, 1175 * p, 0.4, 0.22);
  },
  // 5A: someone passes: a soft swish.
  pass: (o, t, p) => {
    noise(o, t, 0.15, { f: 1800 * p, to: 600 * p, q: 1.2, vol: 0.4, attack: 0.02 });
  },
  // 5A: the offer closing, a tick each of the last five seconds.
  tick: (o, t, p) => {
    tone(o, t, 1500 * p, 0.05, { to: 1000 * p, vol: 0.5 });
  },
  // 5A: ten cards each: a long riffle.
  dealTen: (o, t, p) => {
    noise(o, t, 0.5, {
      type: "bandpass",
      f: 3400 * p,
      to: 2000 * p,
      q: 0.9,
      vol: 0.4,
      attack: 0.04,
    });
    for (let i = 0; i < 14; i++) {
      noise(o, t + 0.02 + i * 0.03, 0.02, {
        type: "highpass",
        f: 3000 * p,
        q: 0.7,
        vol: 0.3 - i * 0.012,
      });
    }
  },
  // 5A: the opening flip of five: snaps rolling round the table.
  opening: (o, t, p) => {
    for (let i = 0; i < 10; i++) {
      noise(o, t + i * 0.05, 0.03, { f: (1600 + i * 60) * p, q: 1.5, vol: 0.45 });
    }
    pluck(o, t + 0.5, 392 * p, 0.5, 0.25);
    pluck(o, t + 0.52, 587 * p, 0.5, 0.2);
  },
  // 5A: the lead changes: a brass "ta-da", up a fourth.
  lead: (o, t, p) => {
    brass(o, t, [587.3 * p, 740 * p], 0.1, 0.5);
    brass(o, t + 0.12, [784 * p, 987.8 * p], 0.38, 0.55, 10);
    pluck(o, t + 0.12, 392 * p, 0.5, 0.25);
  },
  // 5A: you take the lead: the ta-da with a strum under it.
  youLead: (o, t, p) => {
    strum(
      o,
      t,
      G_CHORD.map((f) => f * p * 2),
      0.22,
      0.012,
    );
    brass(o, t + 0.04, [587.3 * p, 740 * p], 0.1, 0.5);
    brass(o, t + 0.16, [784 * p, 987.8 * p, 1175 * p], 0.48, 0.6, 12);
  },
  // 5A: a player is out: two muted plucks, falling.
  out: (o, t, p) => {
    pluck(o, t, 330 * p, 0.22, 0.35);
    pluck(o, t + 0.13, 247 * p, 0.4, 0.3);
    noise(o, t + 0.13, 0.08, { type: "lowpass", f: 500 * p, vol: 0.3 });
  },
  // 5A: the winner's fiesta: strums, a brass fanfare up the chord, a whoop.
  winFiesta: (o, t, p) => {
    strum(
      o,
      t,
      G_CHORD.map((f) => f * p),
      0.32,
    );
    strum(
      o,
      t + 0.16,
      [...G_CHORD].reverse().map((f) => f * p),
      0.24,
      0.01,
    );
    strum(
      o,
      t + 0.32,
      G_CHORD.map((f) => f * p),
      0.28,
    );
    for (const [f, d] of [
      [392, 0],
      [493.9, 0.12],
      [587.3, 0.24],
    ] as const) {
      brass(o, t + 0.4 + d, [f * p], 0.12, 0.45);
    }
    brass(o, t + 0.76, [392 * p, 493.9 * p, 587.3 * p, 784 * p], 0.95, 0.65, 16);
    whoop(o, t + 1.0, p, 0.16);
  },
};

/**
 * Plays a sound now (or `when` seconds from now), if the player has sound on and has tapped.
 * `pitch` scales it (a mark's tick goes down when you unmark).
 */
export function play(name: SoundName, when = 0, pitch = 1, level = 1) {
  if (!prefs.on || !AC || !master || (away && !CALLS.has(name))) return;
  if (AC.state !== "running") {
    // Woken from the background: resume, but don't save this one up for later.
    if (AC.state === "suspended") AC.resume().catch(() => {});
    return;
  }
  const cfg = TUNE.sounds[name];
  const out = AC.createGain();
  out.gain.value = cfg.vol * level;
  out.connect(master);
  SOUNDS[name](out, AC.currentTime + 0.005 + when, cfg.pitch * pitch);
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

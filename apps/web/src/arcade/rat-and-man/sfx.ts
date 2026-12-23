/** The battle's sounds, made on the spot except Sol's snore. Off is remembered on this device. */
const KEY = "rat-and-man:sound";
let on = true;
try {
  on = localStorage.getItem(KEY) !== "off";
} catch {
  // No storage: sound starts on.
}
let audio: AudioContext | null = null;
let snoring: HTMLAudioElement | null = null;
const last: Record<string, number> = {};

export const soundOn = () => on;
export function setSound(value: boolean) {
  on = value;
  if (!on) snoring?.pause();
  try {
    localStorage.setItem(KEY, value ? "on" : "off");
  } catch {
    // Not remembered, then.
  }
}

/** Browsers only allow sound after a tap: call this from one. */
export function wakeSound() {
  if (typeof AudioContext === "undefined") return;
  audio ??= new AudioContext();
  if (audio.state === "suspended") audio.resume().catch(() => {});
}
export function stopSound() {
  snoring?.pause();
}

function tone(
  from: number,
  to: number,
  seconds: number,
  volume: number,
  type: OscillatorType = "triangle",
  delay = 0,
) {
  if (!audio) return;
  const at = audio.currentTime + delay;
  const o = audio.createOscillator();
  const g = audio.createGain();
  o.type = type;
  o.frequency.setValueAtTime(from, at);
  o.frequency.exponentialRampToValueAtTime(Math.max(20, to), at + seconds);
  g.gain.setValueAtTime(volume, at);
  g.gain.exponentialRampToValueAtTime(0.001, at + seconds);
  o.connect(g).connect(audio.destination);
  o.start(at);
  o.stop(at + seconds);
}

function noise(seconds: number, volume: number, low: number) {
  if (!audio) return;
  const buffer = audio.createBuffer(1, audio.sampleRate * seconds, audio.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const s = audio.createBufferSource();
  const f = audio.createBiquadFilter();
  const g = audio.createGain();
  f.type = "lowpass";
  f.frequency.value = low;
  g.gain.value = volume;
  s.buffer = buffer;
  s.connect(f).connect(g).connect(audio.destination);
  s.start();
}

const SOUNDS = {
  hit: () => noise(0.07, 0.12, 900),
  squeak: () => tone(1400, 700, 0.12, 0.05, "square"),
  coin: () => {
    tone(990, 990, 0.08, 0.06, "square");
    tone(1480, 1480, 0.18, 0.06, "square", 0.07);
  },
  send: () => tone(300, 620, 0.13, 0.1),
  order: () => tone(520, 660, 0.07, 0.07),
  horn: () => {
    tone(220, 220, 0.35, 0.09, "sawtooth");
    tone(330, 330, 0.55, 0.09, "sawtooth", 0.28);
  },
  roar: () => {
    tone(170, 55, 0.9, 0.25, "sawtooth");
    noise(0.9, 0.35, 500);
  },
  power: () => tone(420, 980, 0.32, 0.1),
  boom: () => {
    noise(0.4, 0.4, 300);
    tone(120, 40, 0.4, 0.3);
  },
  win: () => {
    for (const [i, f] of [523, 659, 784, 1046].entries()) tone(f, f, 0.3, 0.09, "square", i * 0.12);
  },
  over: () => {
    for (const [i, f] of [392, 330, 262, 196].entries())
      tone(f, f * 0.97, 0.45, 0.11, "sawtooth", i * 0.32);
  },
  no: () => tone(180, 130, 0.15, 0.1, "square"),
};

export function sound(name: keyof typeof SOUNDS, gap = 0.06) {
  if (!on || !audio) return;
  const now = audio.currentTime;
  if (now - (last[name] ?? -9) < gap) return;
  last[name] = now;
  SOUNDS[name]();
}

export function snore() {
  if (!on || !audio) return;
  snoring ??= new Audio("/arcade/rat-and-man/snore.mp3");
  if (!snoring.paused) return;
  snoring.volume = 0.35;
  snoring.currentTime = 0;
  snoring.play().catch(() => {});
}

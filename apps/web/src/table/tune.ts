/**
 * Every timing and level of the table's moments in one place: 1C's `TUNE`, lifted as agreed
 * (design-sessions/2026-12-10-the-table-feel-and-finish, 1C v5). The CSS mirrors the motion
 * numbers as custom properties (`--d-tap`, `--d-pop`, `--spring`, …, table-2g.css).
 */

export const TUNE = {
  ms: {
    tap: 120,
    pop: 200,
    spring: 300,
    out: 140,
    chip: 220,
    card: 200,
    flip: 160,
    dealGap: 55,
    boardGap: 90,
    gather: 240,
    winChip: 300,
    count: 900,
    hold: 1000,
  },
  ease: {
    spring: "cubic-bezier(.34,1.56,.64,1)",
    snap: "cubic-bezier(.2,.9,.25,1)",
    in: "cubic-bezier(.4,0,1,1)",
  },
  /** The turn clock: the seconds turn bright at `warn`, the heartbeat starts at `hurry`. */
  clock: { warn: 10, hurry: 5 },
  /** How long a chat bubble stays. */
  play: { bubble: 8000 },
  vibrate: { yourTurn: [35, 45, 35], hurry: [60], youWin: [30] } as Record<string, number[]>,
  /** The master level; the player's volume setting replaces it. */
  master: 0.8,
  /** vol 0–1 and pitch multiplier for each sound. */
  sounds: {
    yourTurn: { vol: 0.9, pitch: 1 },
    warn: { vol: 0.45, pitch: 1 },
    heartbeat: { vol: 0.6, pitch: 1 },
    bank: { vol: 0.4, pitch: 1 },
    turnTick: { vol: 0.18, pitch: 1 },
    check: { vol: 0.55, pitch: 1 },
    call: { vol: 0.55, pitch: 1 },
    bet: { vol: 0.6, pitch: 1 },
    raise: { vol: 0.65, pitch: 1 },
    fold: { vol: 0.35, pitch: 1 },
    allIn: { vol: 0.7, pitch: 1 },
    deal: { vol: 0.35, pitch: 1 },
    flip: { vol: 0.45, pitch: 1 },
    gather: { vol: 0.5, pitch: 1 },
    win: { vol: 0.6, pitch: 1 },
    youWin: { vol: 0.7, pitch: 1 },
    count: { vol: 0.25, pitch: 1 },
    chat: { vol: 0.45, pitch: 1 },
    chatMine: { vol: 0.4, pitch: 1 },
    rat: { vol: 0.45, pitch: 1 },
    ui: { vol: 0.25, pitch: 1 },
    again: { vol: 0.5, pitch: 1 },
    winSoft: { vol: 0.45, pitch: 1 },
    ask: { vol: 0.5, pitch: 1 },
    nitButton: { vol: 0.55, pitch: 1 },
  },
};

export type SoundName = keyof typeof TUNE.sounds;

/** The player (or their system) asked for less motion: moments fade in place, nothing travels. */
export function reducedMotion(): boolean {
  return typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
}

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
    award: 3000,
    beforeAward: 250,
    reveal: 420,
    showGap: 85,
    dealMargin: 350,
    count: 900,
    hold: 1000,
    /** Between one player paying a side game and the next. */
    payGap: 70,
  },
  runoutShare: 0.35,
  ease: {
    spring: "cubic-bezier(.34,1.56,.64,1)",
    snap: "cubic-bezier(.2,.9,.25,1)",
    in: "cubic-bezier(.4,0,1,1)",
  },
  /** The turn clock: the seconds turn bright at `warn`, the heartbeat starts at `hurry`. */
  clock: { warn: 10, hurry: 5 },
  /**
   * The draw (4A): thrown cards leave, new ones arrive (one card after another, `gap` apart),
   * then your hand sorts itself.
   */
  draw: { out: 220, in: 260, gap: 45, sort: 220, faceUp: 1750, decision: 900, reject: 340 },
  /**
   * ¡Destino! (5A): the flip clock goes urgent in the last `hurry` seconds; the fiesta's glow
   * strength when it bursts, how long it holds, what's left during the hand, and how much
   * confetti for the offer and the winner.
   */
  destino: {
    hurry: 3,
    openGap: 70,
    fiesta: { burst: 1, hold: 2600, settle: 0.18, confetti: 46, winConfetti: 80 },
  },
  /** How long a chat bubble stays. */
  play: { bubble: 8000 },
  vibrate: {
    yourTurn: [35, 45, 35],
    hurry: [60],
    youWin: [30],
    lead: [30, 40, 60],
    destinoWin: [40, 40, 40, 40, 120],
  } as Record<string, number[]>,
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
    maracas: { vol: 0.4, pitch: 1 },
    crumble: { vol: 0.4, pitch: 1 },
    rise: { vol: 0.5, pitch: 1 },
    steam: { vol: 0.35, pitch: 1 },
    royal: { vol: 0.4, pitch: 1 },
    munch: { vol: 0.45, pitch: 1 },
    creak: { vol: 0.4, pitch: 1 },
    tada: { vol: 0.5, pitch: 1 },
    roar: { vol: 0.7, pitch: 1 },
    hairFlip: { vol: 0.45, pitch: 1 },
    sigh: { vol: 0.45, pitch: 1 },
    ui: { vol: 0.25, pitch: 1 },
    again: { vol: 0.5, pitch: 1 },
    winSoft: { vol: 0.45, pitch: 1 },
    ask: { vol: 0.5, pitch: 1 },
    nitButton: { vol: 0.55, pitch: 1 },
    // 4A, the draw
    mark: { vol: 0.4, pitch: 1 },
    draw: { vol: 0.6, pitch: 1 },
    drawOther: { vol: 0.35, pitch: 1 },
    drawRound: { vol: 0.35, pitch: 1 },
    // 5A, ¡Destino!
    fiesta: { vol: 0.7, pitch: 1 },
    optIn: { vol: 0.55, pitch: 1 },
    pass: { vol: 0.35, pitch: 1 },
    tick: { vol: 0.35, pitch: 1 },
    dealTen: { vol: 0.35, pitch: 1 },
    opening: { vol: 0.5, pitch: 1 },
    lead: { vol: 0.6, pitch: 1 },
    youLead: { vol: 0.7, pitch: 1 },
    out: { vol: 0.45, pitch: 1 },
    winFiesta: { vol: 0.75, pitch: 1 },
  },
};

export type SoundName = keyof typeof TUNE.sounds;

/** The player (or their system) asked for less motion: moments fade in place, nothing travels. */
export function reducedMotion(): boolean {
  return typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
}

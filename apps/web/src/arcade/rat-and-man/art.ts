/**
 * Everyone's art, all in public/arcade/rat-and-man. A friend with finished art has clips here
 * (frames left to right in square cells, facing right). Anyone else is one still picture named
 * after them: the foot soldiers, and everybody whose face is still pending
 * (apps/web/art/rat-and-man.ts makes those). See art/README.md to give someone their real art.
 */

export interface Clip {
  file: string;
  frames: number;
  /** Milliseconds a frame. */
  ms: number;
  loop: boolean;
  /** How far down the cell the ground is. */
  ground: number;
  /** For a clip drawn at a different size in its cell from the character's others. */
  scale?: number;
}

export interface Art {
  /** How tall the clip's cell stands on the field, in field units. */
  size: number;
  walk: Clip;
  /** Played across the wind-up and strike of an attack. Without one, `strike` holds a frame. */
  attack?: Clip;
  /** A frame of another clip to hold at the moment of the hit. */
  strike?: { clip: Clip; frame: number };
  /** Played once when they use their power. */
  power?: Clip;
  /** Played while their quirk has them busy. */
  busy?: Clip;
  /** Played while asleep, if they have one. */
  sleep?: Clip;
}

export const CELL = 240;
const clip = (
  file: string,
  frames: number,
  ms: number,
  ground: number,
  loop = true,
  scale = 1,
): Clip => ({ file, frames, ms, ground, loop, scale });

export const ART: Record<string, Art> = {
  hunter: {
    size: 104,
    walk: clip("hunter-walk", 4, 170, 0.97),
    power: clip("hunter-roar", 4, 330, 0.94, false),
    strike: { clip: clip("hunter-roar", 4, 330, 0.94), frame: 2 },
  },
  sol: {
    size: 72,
    walk: clip("sol-crawl", 4, 220, 0.91),
    sleep: clip("sol-sleep", 4, 550, 0.91),
  },
  connor: {
    size: 80,
    walk: clip("connor-strut", 4, 220, 0.99),
    power: clip("connor-display", 4, 220, 0.99, false),
  },
  charlie: {
    size: 66,
    walk: clip("charlie-run", 4, 110, 0.99),
    busy: clip("charlie-panic", 4, 180, 0.99, false),
  },
  sam: {
    size: 86,
    walk: clip("sam-march", 4, 190, 0.98),
    sleep: clip("sam-cheese", 4, 450, 0.98),
  },
  jack: {
    size: 84,
    walk: clip("jack-push", 8, 130, 0.94),
    busy: clip("jack-eat", 4, 380, 0.98, true, 0.86),
  },
};

/** How tall the drawn ones stand. */
const DRAWN: Record<string, number> = {
  townsman: 48,
  rat: 42,
  squirrel: 44,
  wolf: 48,
  bus: 92,
  max: 84,
  nolan: 100,
  owen: 92,
  jason: 76,
  jake: 62,
  justin: 56,
};
export const sizeOf = (id: string) => ART[id]?.size ?? DRAWN[id] ?? 64;

/** Where a pending character's face goes in their 200 by 200 picture: x, y and radius. */
const HEADS: Record<string, [number, number, number]> = {
  max: [114, 66, 25],
  nolan: [142, 62, 25],
  bij: [134, 60, 23],
  jason: [104, 62, 25],
  ben: [134, 80, 23],
  q: [122, 60, 23],
  justin: [144, 104, 23],
  david: [102, 72, 26],
  tortoise: [152, 92, 22],
  rooster: [130, 58, 22],
  payton: [142, 70, 23],
  jake: [124, 56, 23],
  raccoon: [122, 62, 22],
  possum: [128, 74, 22],
  skunk: [136, 80, 22],
  mole: [116, 72, 23],
  owen: [104, 60, 23],
};

/** The same as shares of the picture (which is drawn a little in from its square), or null. */
export function headOf(id: string): { x: number; y: number; r: number } | null {
  const head = HEADS[id];
  return head
    ? { x: (head[0] / 200) * 0.92 + 0.04, y: (head[1] / 200) * 0.97 + 0.02, r: head[2] / 200 }
    : null;
}

export const path = (file: string) => `/arcade/rat-and-man/${file}.webp`;

const images = new Map<string, HTMLImageElement>();
/** A picture by file name; it's blank until it has loaded (`loadArt`). */
export function picture(file: string): HTMLImageElement {
  let found = images.get(file);
  if (!found) {
    found = new Image();
    found.src = path(file);
    images.set(file, found);
  }
  return found;
}

/** Loads everything a battle might draw, so nobody pops in. A picture that fails is skipped. */
export async function loadArt(ids: string[]): Promise<void> {
  const wanted = ["ground", "gold", "wing", "castle-men", "castle-rats", "castle-wild"];
  for (const id of ids) {
    const art = ART[id];
    if (!art) wanted.push(id);
    else
      for (const c of [art.walk, art.attack, art.power, art.busy, art.sleep])
        if (c) wanted.push(c.file);
  }
  await Promise.all(
    wanted.map((file) =>
      picture(file)
        .decode()
        .catch(() => {}),
    ),
  );
}

/** What glows on a pending face: "?" until somebody's claimed it, then their initials. */
export const initials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

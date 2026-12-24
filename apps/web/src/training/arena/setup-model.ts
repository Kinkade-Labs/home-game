/** The table you're putting together: who's in which seat, how deep, and the nights made up already. */
import type { ArenaSetup } from "@home-game/protocol";
import type { PlayerType, Tendency } from "@home-game/training";

export type Kind = PlayerType | "mystery";
export interface Chosen {
  type: Kind;
  tendencies: Tendency[];
}

export const OTHERS = 8;

export interface Night {
  name: string;
  /** The seats round from you, eight of them; null is empty. */
  seats: (Chosen | null)[];
  /** In big blinds. */
  stack: number;
  straddle: boolean;
  matchStacks: boolean;
  /** Off: you know who's here and not where they're sitting. */
  showTypes: boolean;
}

/** The people you can seat. "Unknown" is a lesson's word: here that's what a mystery is. */
export const SEATABLE: PlayerType[] = ["nit", "reg", "rec", "station", "whale", "maniac"];
export const DEPTHS = [40, 100, 200, 300] as const;

/** Spread round the table, so three people don't all sit on your left. */
const PLACES: Record<number, number[]> = {
  1: [3],
  2: [2, 5],
  3: [1, 3, 6],
  4: [1, 3, 4, 6],
  5: [0, 2, 3, 5, 7],
  6: [0, 1, 3, 4, 6, 7],
  7: [0, 1, 2, 4, 5, 6, 7],
  8: [0, 1, 2, 3, 4, 5, 6, 7],
};

export function seat(kinds: readonly Kind[]): Night["seats"] {
  const seats: Night["seats"] = Array.from({ length: OTHERS }, () => null);
  const places = PLACES[kinds.length] ?? [];
  kinds.forEach((type, i) => {
    seats[places[i] as number] = { type, tendencies: [] };
  });
  return seats;
}

const night = (name: string, kinds: Kind[], over: Partial<Night> = {}): Night => ({
  name,
  seats: seat(kinds),
  stack: 100,
  straddle: false,
  matchStacks: false,
  showTypes: true,
  ...over,
});

export interface Preset {
  id: string;
  name: string;
  /** What it's good for. */
  about: string;
  night: Night;
}

export const PRESETS: Preset[] = [
  {
    id: "friday",
    name: "Friday $1/$2",
    about: "Two recs, a station, a nit and a reg",
    night: night("Friday $1/$2", ["rec", "nit", "station", "rec", "reg"]),
  },
  {
    id: "stations",
    name: "All stations",
    about: "Nobody folds. Bet your good hands",
    night: night("All stations", ["station", "station", "station", "station", "station"]),
  },
  {
    id: "maniacs",
    name: "Two maniacs",
    about: "Hold on, and let them bet",
    night: night("Two maniacs", ["maniac", "rec", "maniac", "nit", "reg"]),
  },
  {
    id: "whale",
    name: "Deep with a whale",
    about: "300 blinds each, and one very good mood",
    night: night("Deep with a whale", ["whale", "reg", "rec", "nit"], {
      stack: 300,
      matchStacks: true,
    }),
  },
  {
    id: "heads-up",
    name: "Heads-up",
    about: "Just you and a type you pick",
    night: night("Heads-up", ["rec"]),
  },
  {
    id: "who",
    name: "Who's who?",
    about: "Five strangers. Work them out",
    night: night("Who's who?", ["mystery", "mystery", "mystery", "mystery", "mystery"]),
  },
];

export const seated = (n: Night): Chosen[] => n.seats.flatMap((s) => (s ? [s] : []));

/** Tendencies that can't both be true of one person. */
const CLASH: [Tendency, Tendency][] = [
  ["calls-any-size", "overfolds-to-big-bets"],
  ["barrels-too-much", "gives-up-turns"],
  ["barrels-too-much", "underbluffs-rivers"],
];
export const MOST_TENDENCIES = 3;

export function toggleTendency(now: Tendency[], t: Tendency): Tendency[] {
  if (now.includes(t)) return now.filter((x) => x !== t);
  const against = CLASH.flatMap(([a, b]) => (a === t ? [b] : b === t ? [a] : []));
  const kept = now.filter((x) => !against.includes(x));
  return kept.length >= MOST_TENDENCIES ? now : [...kept, t];
}

/** What the Worker's asked for. With who's who hidden, they sit down in any order. */
export function toSetup(n: Night, shuffle: <T>(items: T[]) => T[] = shuffled): ArenaSetup {
  const bots = seated(n);
  return {
    seats: bots.length + 1,
    blinds: [1, 2],
    stack: n.stack,
    matchStacks: n.matchStacks,
    straddle: n.straddle && bots.length > 1,
    showTypes: n.showTypes,
    bots: (n.showTypes ? bots : shuffle(bots)).map(({ type, tendencies }) => ({
      type,
      ...(type !== "mystery" && tendencies.length ? { tendencies } : {}),
    })),
  };
}

function shuffled<T>(items: T[]): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j] as T, out[i] as T];
  }
  return out;
}

// ---- remembered on this device ----

const LAST = "home-game:arena";

/** The table you sat down at last, to go back to: it waits for you. */
export interface LastTable {
  id: string;
  name: string;
  hands: number;
  /** In big blinds. */
  net: number;
}
interface Kept {
  night?: Night;
  table?: LastTable | null;
}

const kept = (): Kept => {
  try {
    return (JSON.parse(localStorage.getItem(LAST) ?? "{}") as Kept | null) ?? {};
  } catch {
    return {};
  }
};
const keep = (k: Kept) => {
  try {
    localStorage.setItem(LAST, JSON.stringify({ ...kept(), ...k }));
  } catch {
    // Private browsing: it starts from Friday next time.
  }
};

const KINDS = new Set<string>([...SEATABLE, "mystery"]);
export function lastNight(): Night {
  const n = kept().night;
  const ok =
    n &&
    Array.isArray(n.seats) &&
    n.seats.length === OTHERS &&
    n.seats.every((s) => s === null || (KINDS.has(s?.type) && Array.isArray(s.tendencies))) &&
    seated(n).length > 0 &&
    (DEPTHS as readonly number[]).includes(n.stack);
  return ok ? n : (PRESETS[0] as Preset).night;
}
export const keepNight = (n: Night) => keep({ night: n });
export const lastTable = (): LastTable | null => kept().table ?? null;
export const keepTable = (table: LastTable | null) => keep({ table });

/**
 * How each character fights, for the eye: a wind-up timed to land on the hit, the strike, and what
 * it leaves behind. This bends the frames there are; an `attack` clip in art.ts plays over it.
 */
export type Move = "pounce" | "swing" | "peck" | "butt" | "flop" | "cast" | "jab";
export type Mark = "claws" | "arc" | "spark" | "stars";

export const MOVES: Record<string, { move: Move; mark: Mark; color: string }> = {
  hunter: { move: "pounce", mark: "claws", color: "#fff1cf" },
  max: { move: "pounce", mark: "claws", color: "#ffe2a8" },
  owen: { move: "pounce", mark: "claws", color: "#e6ffd0" },
  tortoise: { move: "butt", mark: "stars", color: "#ffe25e" },
  payton: { move: "butt", mark: "stars", color: "#ffe25e" },
  sam: { move: "swing", mark: "arc", color: "#ffd24a" },
  townsman: { move: "jab", mark: "spark", color: "#ffffff" },
  rat: { move: "jab", mark: "spark", color: "#ffffff" },
  squirrel: { move: "jab", mark: "spark", color: "#ffffff" },
  connor: { move: "peck", mark: "arc", color: "#57d8c2" },
  rooster: { move: "peck", mark: "spark", color: "#ff9d5c" },
  nolan: { move: "butt", mark: "stars", color: "#ffe25e" },
  sol: { move: "flop", mark: "stars", color: "#d6e86a" },
  charlie: { move: "jab", mark: "arc", color: "#f5e6bd" },
  jack: { move: "swing", mark: "stars", color: "#ffb14a" },
  jake: { move: "cast", mark: "spark", color: "#ff9ecb" },
  raccoon: { move: "swing", mark: "claws", color: "#ffffff" },
  possum: { move: "jab", mark: "claws", color: "#ffffff" },
  skunk: { move: "cast", mark: "spark", color: "#a5d84a" },
  david: { move: "cast", mark: "stars", color: "#c79bff" },
  wolf: { move: "pounce", mark: "claws", color: "#ffffff" },
  bij: { move: "pounce", mark: "claws", color: "#dfe9ff" },
  jason: { move: "cast", mark: "stars", color: "#ff6a3d" },
  ben: { move: "swing", mark: "claws", color: "#ffd0c0" },
  q: { move: "jab", mark: "arc", color: "#ffd24a" },
  justin: { move: "butt", mark: "spark", color: "#f3dcb8" },
  mole: { move: "swing", mark: "claws", color: "#ffd9c0" },
};

export interface Pose {
  /** Towards whoever they're hitting, in field units. */
  reach: number;
  up: number;
  /** Radians, leaning forward. */
  lean: number;
  wide: number;
  tall: number;
}

/** Seconds of wind-up before the hit, and of strike and recovery after it. */
export const WIND = 0.24;
export const STRIKE = 0.34;

const ease = (u: number) => 1 - (1 - u) * (1 - u);

/** `wind` runs 0 to 1 up to the hit; `strike` 0 to 1 after it. At most one is under way. */
export function pose(move: Move, wind: number, strike: number, size: number): Pose {
  // How far through: -1 fully wound up, 1 at full stretch, 0 at rest.
  const p = strike < 1 ? (strike < 0.25 ? 1 : 1 - ease((strike - 0.25) / 0.75)) : -ease(wind);
  const out = Math.max(0, p);
  const back = Math.max(0, -p);
  const far = size * 0.2;
  switch (move) {
    case "pounce":
      return {
        reach: out * far * 1.5 - back * far * 0.45,
        up: back * size * 0.1 + Math.sin(out * Math.PI) * size * 0.12,
        lean: out * 0.2 - back * 0.34,
        wide: 1 + out * 0.16 - back * 0.08,
        tall: 1 - out * 0.1 + back * 0.08,
      };
    case "swing":
      return {
        reach: out * far * 0.8 - back * far * 0.3,
        up: 0,
        lean: out * 0.42 - back * 0.32,
        wide: 1 + out * 0.08,
        tall: 1 + back * 0.05,
      };
    case "peck":
      return {
        reach: out * far * 1.1 - back * far * 0.3,
        up: 0,
        lean: out * 0.5 - back * 0.22,
        wide: 1 + out * 0.1,
        tall: 1 - out * 0.06 + back * 0.07,
      };
    case "butt":
      return {
        reach: out * far * 1.8 - back * far * 0.8,
        up: out * 2,
        lean: out * 0.26 - back * 0.1,
        wide: 1 + out * 0.18 - back * 0.12,
        tall: 1 - out * 0.1 + back * 0.06,
      };
    case "flop":
      return {
        reach: out * far,
        up: back * size * 0.24,
        lean: -back * 0.25,
        wide: 1 + out * 0.24 - back * 0.1,
        tall: 1 - out * 0.3 + back * 0.18,
      };
    case "cast":
      return {
        reach: -out * far * 0.5,
        up: back * size * 0.1,
        lean: -out * 0.16 + back * 0.06,
        wide: 1 + out * 0.12 - back * 0.06,
        tall: 1 - out * 0.06 + back * 0.12,
      };
    case "jab":
      return {
        reach: out * far * 1.4 - back * far * 0.5,
        up: out * 3,
        lean: out * 0.2 - back * 0.2,
        wide: 1 + out * 0.1 - back * 0.05,
        tall: 1 - out * 0.05 + back * 0.05,
      };
  }
}

/** Who sits at a practice table: ordinary names that say nothing about how they play. */
import { type Random, randomBelow } from "@home-game/dealer";
import type { PlayerType, Tendency } from "../spot/types";

export interface BotName {
  /** Never a username: those have no colon. */
  id: string;
  name: string;
  /** One of the protocol's AVATARS. */
  avatar: string;
}

const NAMES = [
  "Marcus",
  "Dana",
  "Priya",
  "Walt",
  "Lena",
  "Omar",
  "Tess",
  "Rudy",
  "Janet",
  "Felix",
  "Bea",
  "Curtis",
  "Mina",
  "Glenn",
  "Sofia",
  "Ray",
  "Noor",
  "Pete",
  "Carla",
  "Vince",
  "June",
  "Theo",
  "Ivy",
  "Hank",
];
const AVATARS = [
  "shark",
  "fish",
  "cowboy",
  "robot",
  "ghost",
  "fox",
  "tophat",
  "octopus",
  "alien",
] as const;

/**
 * The avatar is dealt with the name, not the player type: a shark can be a whale. (Whoever sits
 * down brings the picture they always bring.)
 */
export const BOT_NAMES: readonly BotName[] = NAMES.map((name, i) => ({
  id: `bot:${name.toLowerCase()}`,
  name,
  avatar: AVATARS[(i * 4 + 3) % AVATARS.length] as string,
}));

/** What a mystery seat turns out to be, about as often as you'd meet them. */
const MYSTERY: [PlayerType, number][] = [
  ["rec", 28],
  ["station", 19],
  ["reg", 18],
  ["nit", 16],
  ["maniac", 10],
  ["whale", 9],
];

export interface CastSeat {
  type: PlayerType | "mystery";
  tendencies?: readonly Tendency[];
}

export interface CastBot extends BotName {
  type: PlayerType;
  mystery: boolean;
  tendencies: Tendency[];
  /** Which nit, which reg: their own small differences (profile.ts). */
  seed: number;
}

/** Gives each seat a person: a name, their quirks and, for a mystery seat, a type. */
export function castBots(seats: readonly CastSeat[], random: Random): CastBot[] {
  const names = [...BOT_NAMES];
  return seats.map((seat) => {
    const who = names.splice(randomBelow(random, names.length), 1)[0];
    if (!who) throw new Error("Not enough names for that many bots.");
    let type = seat.type;
    if (type === "mystery") {
      let roll = randomBelow(
        random,
        MYSTERY.reduce((sum, [, n]) => sum + n, 0),
      );
      type = (
        MYSTERY.find(([, n]) => {
          roll -= n;
          return roll < 0;
        }) as [PlayerType, number]
      )[0];
    }
    return {
      ...who,
      type,
      mystery: seat.type === "mystery",
      tendencies: [...(seat.tendencies ?? [])],
      seed: 1 + randomBelow(random, 0x7fff_ffff),
    };
  });
}

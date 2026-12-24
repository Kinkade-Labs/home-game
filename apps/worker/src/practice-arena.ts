/**
 * The arena: a practice table of bots that play like people (packages/training). This is the part
 * that knows who's who. What it says about a bot's type goes through `known`, so a mystery player
 * stays one until its owner guesses or asks.
 */
import { practice, type Random } from "@home-game/dealer";
import {
  type ArenaBot,
  type ArenaInfo,
  type ArenaRangeStreet,
  type ArenaReveal,
  type ArenaSeat,
  type ArenaSetup,
  AVATARS,
} from "@home-game/protocol";
import type { PlayerType, Tendency } from "@home-game/training";
import {
  castBots,
  makeProfile,
  type Profile,
  rangeShape,
  type StreetRange,
} from "@home-game/training/bots";
import { PLAYER_TYPES, TENDENCIES } from "@home-game/training/players";

/** One bot, kept in the practice table's own storage. Its type is never sent except by `known`. */
export interface SeatedBot {
  player: string;
  name: string;
  avatar: string;
  type: PlayerType;
  tendencies: Tendency[];
  /** Their own quirks (the training package's `makeProfile`). */
  seed: number;
  mystery: boolean;
  /** In big blinds. */
  stack: number;
  guess: PlayerType | null;
  /** Their owner has been told what they are. */
  told: boolean;
}

export interface StoredArena {
  setup: Required<Omit<ArenaSetup, "bots">>;
  bots: SeatedBot[];
}

export class ArenaError extends Error {}

const isType = (value: unknown): value is PlayerType =>
  typeof value === "string" && (PLAYER_TYPES as readonly string[]).includes(value);

function number(value: unknown, from: number, to: number, what: string): number {
  if (typeof value !== "number" || !Number.isFinite(value) || value < from || value > to) {
    throw new ArenaError(`${what}: ${from} to ${to}.`);
  }
  return value;
}

/** Checks what a browser asked for and fills in what it left out. Throws `ArenaError`. */
export function parseArena(input: unknown): Required<ArenaSetup> {
  if (typeof input !== "object" || input === null) throw new ArenaError("Set up the table.");
  const raw = input as Record<string, unknown>;
  const seats = number(raw.seats, 2, 9, "Seats");
  if (!Number.isInteger(seats)) throw new ArenaError("Seats: 2 to 9.");
  const blinds = raw.blinds ?? [1, 2];
  if (!Array.isArray(blinds) || blinds.length !== 2) throw new ArenaError("Check the blinds.");
  const [small, big] = blinds.map((b) => Math.round(number(b, 0.05, 1_000, "Blinds") * 100) / 100);
  if (small === undefined || big === undefined || big < small) {
    throw new ArenaError("The big blind must be at least the small blind.");
  }
  const stack = number(raw.stack ?? 100, 20, 500, "Stacks, in big blinds");
  if (!Array.isArray(raw.bots) || raw.bots.length !== seats - 1) {
    throw new ArenaError(`Pick ${seats - 1} players for ${seats} seats.`);
  }
  const bots = raw.bots.map((bot: unknown): ArenaSeat => {
    const seat = (bot ?? {}) as Record<string, unknown>;
    const type = seat.type === "mystery" || isType(seat.type) ? seat.type : null;
    if (type === null) throw new ArenaError("Pick a player type.");
    const tendencies = seat.tendencies ?? [];
    if (
      !Array.isArray(tendencies) ||
      tendencies.length > 4 ||
      tendencies.some((t) => typeof t !== "string" || !Object.hasOwn(TENDENCIES, t))
    ) {
      throw new ArenaError("Check the tendencies.");
    }
    return {
      type,
      // On a mystery seat they'd be a clue only the setup screen knows.
      tendencies: type === "mystery" ? [] : ([...new Set(tendencies)] as Tendency[]),
      stack: seat.stack === undefined ? stack : number(seat.stack, 10, 500, "A bot's stack"),
    };
  });
  return {
    seats,
    blinds: [small, big],
    stack,
    matchStacks: raw.matchStacks === true,
    straddle: raw.straddle === true && seats > 2,
    showTypes: raw.showTypes !== false,
    bots,
  };
}

/** Sits people in the seats: a name, their quirks and, for a mystery, what they'll turn out to be. */
export function castArena({ bots, ...setup }: Required<ArenaSetup>, random: Random): StoredArena {
  const cast = castBots(bots, random);
  // Two strangers with one face are hard to keep a read on: whoever's second takes a free one.
  const free = AVATARS.filter((a) => !cast.some((bot) => bot.avatar === a));
  const faces = cast.map(({ avatar }, i) =>
    cast.findIndex((bot) => bot.avatar === avatar) < i ? (free.shift() ?? avatar) : avatar,
  );
  return {
    setup,
    bots: cast.map((bot, i) => ({
      player: bot.id,
      name: bot.name,
      avatar: faces[i] as string,
      type: bot.type,
      tendencies: bot.tendencies,
      seed: bot.seed,
      mystery: bot.mystery,
      stack: bots[i]?.stack ?? setup.stack,
      guess: null,
      told: false,
    })),
  };
}

/** When each kind of player reaches for another bill, as a share of what they sat down with. */
const TOPS_UP: Record<PlayerType, number> = {
  nit: 0.6,
  reg: 0.8,
  rec: 0.25,
  station: 0.25,
  whale: 0.35,
  maniac: 0.4,
  unknown: 0.4,
};

/** The table itself, for the practice driver. It says nothing about who's what. */
export function arenaScenario({ setup, bots }: StoredArena): practice.Scenario {
  const big = Math.round(setup.blinds[1] * 100);
  return practice.arenaScenario({
    title: "Practice arena",
    about: `${setup.seats} players, ${dollars(setup.blinds[0])}/${dollars(setup.blinds[1])}.`,
    blinds: { small: Math.round(setup.blinds[0] * 100), big },
    stack: Math.round(setup.stack * big),
    bots: bots.map((bot) => {
      const stack = Math.round(bot.stack * big);
      return {
        id: bot.player,
        name: bot.name,
        avatar: bot.avatar,
        stack,
        topUpBelow: Math.round(TOPS_UP[bot.type] * stack),
      };
    }),
    straddle: setup.straddle,
    matchStacks: setup.matchStacks,
  });
}

const dollars = (n: number) => `$${Number.isInteger(n) ? n : n.toFixed(2)}`;

export const profileOf = ({ type, seed, tendencies }: SeatedBot): Profile =>
  makeProfile({ type, seed, tendencies });

/** Whether the owner may know what this bot is. */
export function known(arena: StoredArena, bot: SeatedBot): boolean {
  return bot.told || (arena.setup.showTypes && !bot.mystery);
}

/** What the owner's screen is told about the table. */
export function arenaInfo(arena: StoredArena): ArenaInfo {
  const { blinds, stack, matchStacks, straddle, showTypes } = arena.setup;
  return {
    blinds,
    stack,
    matchStacks,
    straddle,
    showTypes,
    bots: arena.bots.map((bot): ArenaBot => {
      const open = known(arena, bot);
      return {
        player: bot.player,
        name: bot.name,
        type: open ? bot.type : null,
        tendencies: open ? bot.tendencies : [],
        guess: bot.guess,
      };
    }),
  };
}

/** Tells the owner what a bot is, for good. */
export function reveal(bot: SeatedBot): ArenaReveal {
  bot.told = true;
  return {
    player: bot.player,
    name: bot.name,
    type: bot.type,
    tendencies: bot.tendencies,
    guess: bot.guess,
    right: bot.guess === null ? null : bot.guess === bot.type,
  };
}

/** A guess, and the answer. Only one made before being told counts. */
export function guess(arena: StoredArena, player: unknown, type: unknown): ArenaReveal {
  const bot = arena.bots.find((b) => b.player === player);
  if (!bot) throw new ArenaError("Nobody by that name is playing.");
  if (!isType(type)) throw new ArenaError("Pick a player type.");
  if (!known(arena, bot)) bot.guess = type;
  return reveal(bot);
}

/** A street of `rangesByStreet`, the way the hand's review shows it. */
export function rangeStreet({ street, board, did, range }: StreetRange): ArenaRangeStreet {
  return { street, board, did, ...rangeShape(range, board) };
}

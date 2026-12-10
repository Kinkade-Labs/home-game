/**
 * Each game type's stakes, worked out from the table's blinds; the host overrides them only if
 * they want (`TableSettings.stakesByGame`). At $1/$2 blinds:
 *
 * - Hold'em, PLO (and any no-limit or pot-limit game with blinds): the blinds, $1/$2.
 * - Celestial (and any no-limit or pot-limit ante game): the table's ante, or the small blind
 *   when the table has none, with the big blind as the smallest bet.
 * - 2-7 triple draw (fixed-limit with blinds, not built yet): the blinds, and a $2/$4 limit (the
 *   big blind, then twice it).
 * - Seven-card stud (fixed-limit with antes and a bring-in, not built yet): a $0.50 ante (a
 *   quarter of the big blind), a $1 bring-in (the small blind) and a $2/$4 limit. A game type
 *   that needs its own sums gives `GameType.stakesFromBlinds`.
 *
 * Amounts are in cents.
 */
import type { GameType, Stakes } from "./rules/types";

/** What one game type plays for: worked out from the blinds, then the host's overrides. */
export interface GameStakes {
  /** The small and big blind posted each hand, or null in a game without blinds. */
  blinds: { small: number; big: number } | null;
  /** What everyone antes each hand (0 for none). */
  ante: number;
  /** Stud's bring-in (0 for none; no built game uses it yet). */
  bringIn: number;
  /**
   * The smallest bet: no-limit and pot-limit's minimum bet, and fixed-limit's small bet (the
   * early rounds).
   */
  smallBet: number;
  /** Fixed-limit's big bet (the later rounds). Twice the small bet unless overridden. */
  bigBet: number;
}

/** The host's changes to one game type's worked-out stakes: only what they set. */
export type StakesOverride = Partial<GameStakes>;

/**
 * A game type's stakes worked out from the table's blinds (and ante), before any override. A
 * game type with its own sums (`stakesFromBlinds`) uses those.
 */
export function stakesFromBlinds(gameType: GameType, table: Stakes): GameStakes {
  if (gameType.stakesFromBlinds) return gameType.stakesFromBlinds(table);
  const small = table.smallBlind;
  const big = table.bigBlind;
  if (gameType.forced === "blinds") {
    return { blinds: { small, big }, ante: 0, bringIn: 0, smallBet: big, bigBet: big * 2 };
  }
  if (gameType.betting === "fixed-limit") {
    // Stud's shape: an ante of a quarter of the big blind, the small blind brings it in.
    return {
      blinds: null,
      ante: Math.max(1, Math.round(big / 4)),
      bringIn: small,
      smallBet: big,
      bigBet: big * 2,
    };
  }
  // An ante game (Celestial): the table's ante, or the small blind if it has none.
  return {
    blinds: null,
    ante: table.ante > 0 ? table.ante : small,
    bringIn: 0,
    smallBet: big,
    bigBet: big * 2,
  };
}

/** A game type's stakes at this table: worked out from the blinds, with the host's overrides. */
export function gameStakes(
  gameType: GameType,
  table: Stakes,
  override: StakesOverride | undefined = undefined,
): GameStakes {
  const derived = stakesFromBlinds(gameType, table);
  if (!override) return derived;
  const out: GameStakes = { ...derived };
  if (override.blinds !== undefined && derived.blinds !== null && override.blinds !== null) {
    out.blinds = { ...override.blinds };
  }
  for (const key of ["ante", "bringIn", "smallBet", "bigBet"] as const) {
    const v = override[key];
    if (typeof v === "number") out[key] = v;
  }
  // A changed small bet carries the big bet with it unless that was set too.
  if (typeof override.smallBet === "number" && typeof override.bigBet !== "number") {
    out.bigBet = override.smallBet * 2;
  }
  return out;
}

/** Why a game type's stakes can't be played, or null when they can. */
export function stakesProblem(gameType: GameType, stakes: GameStakes): string | null {
  const whole = (n: number) => Number.isInteger(n) && n >= 0;
  if (![stakes.ante, stakes.bringIn, stakes.smallBet, stakes.bigBet].every(whole)) {
    return `${gameType.name}: amounts must be whole cents.`;
  }
  if (gameType.forced === "blinds") {
    const b = stakes.blinds;
    if (!b || !(b.small > 0 && b.big >= b.small && whole(b.small) && whole(b.big))) {
      return `${gameType.name}: the big blind must be at least the small blind.`;
    }
  } else if (!(stakes.ante > 0)) {
    return `${gameType.name} needs an ante.`;
  }
  if (!(stakes.smallBet > 0)) return `${gameType.name}: the smallest bet must be more than 0.`;
  if (stakes.bigBet < stakes.smallBet) {
    return `${gameType.name}: the big bet must be at least the small bet.`;
  }
  return null;
}

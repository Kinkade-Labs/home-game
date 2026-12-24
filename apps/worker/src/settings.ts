import {
  type BombPot,
  DEFAULT_TOURNAMENT,
  defaultSettings,
  GAME_TYPES,
  type GameStakes,
  menuGameType,
  normalizeSettings,
  type RepeatingBombPot,
  RUN_IT_TWICE,
  type RunItTwice,
  type SettingsInput,
  SIDE_GAMES,
  STRADDLE_LIMITS,
  type StakesOverride,
  type StraddleLimit,
  sitAndGoSettings,
  type TableSettings,
  type TournamentSettings,
} from "@home-game/dealer";

/**
 * A game's settings from a browser, checked for shape. The dealer then checks they make sense
 * (openTable and the settings command), so this only refuses what isn't the right kind of thing.
 * An older browser's `bombPots` (every N hands, ante, two boards, game) still works: it becomes
 * the bomb pot the host calls and, with `every`, one repeating bomb pot.
 */
export function parseSettings(raw: unknown): TableSettings {
  const s = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const d = defaultSettings();
  if (s.tournament && typeof s.tournament === "object") {
    const game = (s.game ?? {}) as Record<string, unknown>;
    return sitAndGoSettings({
      tournament: { ...DEFAULT_TOURNAMENT, ...parseTournament(s.tournament) },
      gameType: typeof game.gameType === "string" ? game.gameType : undefined,
      seats: typeof s.seats === "number" ? Math.round(s.seats) : undefined,
      turnSeconds: typeof s.turnSeconds === "number" ? Math.round(s.turnSeconds) : undefined,
    });
  }
  const cents = (v: unknown, fallback: number) =>
    typeof v === "number" && Number.isInteger(v) && v >= 0 && v <= 100_000_000 ? v : fallback;
  const stakes = (s.stakes ?? {}) as Record<string, unknown>;
  const buyIn = (s.buyIn ?? {}) as Record<string, unknown>;
  const legacyBomb = (s.bombPots ?? null) as Record<string, unknown> | null;
  const game = (s.game ?? {}) as Record<string, unknown>;
  const ids = (v: unknown) =>
    Array.isArray(v)
      ? v.filter((x): x is string => typeof x === "string" && menuGameType(x) in GAME_TYPES)
      : [];
  const sideGames = Array.isArray(s.sideGames)
    ? s.sideGames.flatMap((entry) => {
        const e = (entry ?? {}) as Record<string, unknown>;
        const sideGame = typeof e.id === "string" ? SIDE_GAMES[e.id] : undefined;
        if (!sideGame) return [];
        return [{ id: sideGame.id, config: sideGameConfig(sideGame.id, e.config) }];
      })
    : [];
  return {
    stakes: {
      smallBlind: cents(stakes.smallBlind, d.stakes.smallBlind),
      bigBlind: cents(stakes.bigBlind, d.stakes.bigBlind),
      ante: cents(stakes.ante, 0),
    },
    seats: typeof s.seats === "number" ? Math.round(s.seats) : d.seats,
    buyIn: { min: cents(buyIn.min, d.buyIn.min), max: cents(buyIn.max, d.buyIn.max) },
    autoRebuys: s.autoRebuys !== false,
    matchStack: s.matchStack !== false,
    game:
      game.mode === "dealers-choice"
        ? { mode: "dealers-choice", gameTypes: ids(game.gameTypes) }
        : {
            mode: "fixed",
            ...(game.bomb && typeof game.bomb === "object"
              ? {
                  bomb: {
                    boards: (game.bomb as Record<string, unknown>).boards === 2 ? 2 : 1,
                    ante: cents((game.bomb as Record<string, unknown>).ante, d.bombPot.ante),
                  },
                }
              : {}),
            gameType: typeof game.gameType === "string" ? game.gameType : "nlhe",
          },
    stakesByGame: stakesByGame(s.stakesByGame, cents),
    bombPot: legacyBomb
      ? bombPot({ ...legacyBomb, boards: legacyBomb.doubleBoard === true ? 2 : 1 }, d.bombPot)
      : bombPot(s.bombPot, d.bombPot),
    repeatingBombPots: Array.isArray(s.repeatingBombPots)
      ? s.repeatingBombPots.slice(0, 10).flatMap((r) => repeating(r, d.bombPot))
      : legacyBomb
        ? repeating({ ...legacyBomb, boards: legacyBomb.doubleBoard === true ? 2 : 1 }, d.bombPot)
        : [],
    straddles: STRADDLE_LIMITS.includes(s.straddles as StraddleLimit)
      ? (s.straddles as StraddleLimit)
      : d.straddles,
    sideGames,
    turnSeconds: typeof s.turnSeconds === "number" ? Math.round(s.turnSeconds) : d.turnSeconds,
    runItTwice: RUN_IT_TWICE.includes(s.runItTwice as RunItTwice)
      ? (s.runItTwice as RunItTwice)
      : d.runItTwice,
  };
}

/** A side game's settings from a browser: only its own fields, whole numbers, the rest default. */
export function sideGameConfig(id: unknown, raw: unknown): Record<string, unknown> {
  const defaults = typeof id === "string" ? SIDE_GAMES[id]?.defaultConfig : undefined;
  const config = { ...defaults } as Record<string, unknown>;
  const given = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  for (const key of Object.keys(config)) if (whole(given[key])) config[key] = given[key];
  return config;
}

/** A sit and go's settings from a browser: only the parts given, and only whole numbers. */
export function parseTournament(raw: unknown): Partial<TournamentSettings> {
  const t = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const out: Partial<TournamentSettings> = {};
  for (const key of ["entry", "startingStack", "levelMinutes"] as const) {
    const v = t[key];
    if (whole(v)) out[key] = v;
  }
  if (t.payouts === null) out.payouts = null;
  else if (Array.isArray(t.payouts) && t.payouts.length <= 10 && t.payouts.every(whole))
    out.payouts = [...t.payouts];
  return out;
}

const whole = (v: unknown): v is number =>
  typeof v === "number" && Number.isInteger(v) && v >= 0 && v <= 100_000_000;

function bombPot(raw: unknown, fallback: BombPot): BombPot {
  const b = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  return {
    gameType: typeof b.gameType === "string" && b.gameType in GAME_TYPES ? b.gameType : null,
    boards: b.boards === 2 ? 2 : 1,
    ante: whole(b.ante) ? b.ante : fallback.ante,
  };
}

function repeating(raw: unknown, fallback: BombPot): RepeatingBombPot[] {
  const r = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  if (!(typeof r.every === "number" && r.every >= 1 && r.every <= 100)) return [];
  return [
    {
      ...bombPot(r, fallback),
      every: Math.round(r.every),
      ...(r.counts === true ? { counts: true } : {}),
    },
  ];
}

/** The host's per-game stakes overrides: only known game types and whole amounts. */
function stakesByGame(
  raw: unknown,
  cents: (v: unknown, fallback: number) => number,
): Record<string, StakesOverride> {
  if (!raw || typeof raw !== "object") return {};
  const out: Record<string, StakesOverride> = {};
  for (const [id, value] of Object.entries(raw as Record<string, unknown>)) {
    if (!(id in GAME_TYPES) || !value || typeof value !== "object") continue;
    const v = value as Record<string, unknown>;
    const o: StakesOverride = {};
    for (const key of ["ante", "bringIn", "smallBet", "bigBet"] as const) {
      if (whole(v[key])) o[key] = v[key] as GameStakes[typeof key];
    }
    const blinds = v.blinds as Record<string, unknown> | undefined;
    if (blinds && whole(blinds.small) && whole(blinds.big)) {
      o.blinds = { small: cents(blinds.small, 0), big: cents(blinds.big, 0) };
    }
    if (Object.keys(o).length) out[id] = o;
  }
  return out;
}

/**
 * A game's link: its name in lowercase words, and four random characters. A game with no name
 * takes what it plays instead: "plo-1-2-x7k2", "dealers-choice-1-2-x7k2".
 */
export function gameId(name: string, settings?: TableSettings): string {
  const words = name || (settings ? playedWords(settings) : "");
  const slug =
    words
      .toLowerCase()
      .replace(/['’]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 40) || "game";
  const letters = "abcdefghjkmnpqrstuvwxyz23456789";
  const bytes = crypto.getRandomValues(new Uint8Array(4));
  return `${slug}-${[...bytes].map((b) => letters[b % letters.length]).join("")}`;
}

/** "PLO 1 2" or "Dealer's choice 0.5 1": what an unnamed game's link is made from. */
function playedWords(settings: TableSettings): string {
  const game =
    settings.game.mode === "fixed"
      ? (GAME_TYPES[settings.game.gameType]?.short ?? settings.game.gameType)
      : "Dealer's choice";
  if (settings.tournament) return `${game} sit and go ${settings.tournament.entry / 100}`;
  const { smallBlind, bigBlind } = settings.stakes;
  return `${game} ${smallBlind / 100} ${bigBlind / 100}`;
}

/** A game's settings as the database keeps them; games stored before the lineup kept `bombPots`. */
export function storedSettings(json: string): TableSettings {
  return normalizeSettings(JSON.parse(json) as SettingsInput);
}

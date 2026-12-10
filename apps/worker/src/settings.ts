import {
  defaultSettings,
  GAME_TYPES,
  RUN_IT_TWICE,
  type RunItTwice,
  SIDE_GAMES,
  type TableSettings,
} from "@home-game/dealer";

/**
 * A game's settings from a browser, checked for shape. The dealer then checks they make sense
 * (openTable and the settings command), so this only refuses what isn't the right kind of thing.
 */
export function parseSettings(raw: unknown): TableSettings {
  const s = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const d = defaultSettings();
  const cents = (v: unknown, fallback: number) =>
    typeof v === "number" && Number.isInteger(v) && v >= 0 && v <= 100_000_000 ? v : fallback;
  const stakes = (s.stakes ?? {}) as Record<string, unknown>;
  const buyIn = (s.buyIn ?? {}) as Record<string, unknown>;
  const bomb = (s.bombPots ?? {}) as Record<string, unknown>;
  const game = (s.game ?? {}) as Record<string, unknown>;
  const ids = (v: unknown) =>
    Array.isArray(v) ? v.filter((x): x is string => typeof x === "string" && x in GAME_TYPES) : [];
  const sideGames = Array.isArray(s.sideGames)
    ? s.sideGames.flatMap((entry) => {
        const e = (entry ?? {}) as Record<string, unknown>;
        const sideGame = typeof e.id === "string" ? SIDE_GAMES[e.id] : undefined;
        if (!sideGame) return [];
        const config = { ...sideGame.defaultConfig } as Record<string, unknown>;
        const given = (e.config ?? {}) as Record<string, unknown>;
        for (const key of Object.keys(config)) {
          if (typeof given[key] === "number")
            config[key] = cents(given[key], config[key] as number);
        }
        return [{ id: sideGame.id, config }];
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
    game:
      game.mode === "dealers-choice"
        ? { mode: "dealers-choice", gameTypes: ids(game.gameTypes) }
        : {
            mode: "fixed",
            gameType: typeof game.gameType === "string" ? game.gameType : "nlhe",
          },
    bombPots: {
      every:
        typeof bomb.every === "number" && bomb.every >= 2 && bomb.every <= 100
          ? Math.round(bomb.every)
          : null,
      ante: cents(bomb.ante, d.bombPots.ante),
      doubleBoard: bomb.doubleBoard === true,
      gameType:
        typeof bomb.gameType === "string" && bomb.gameType in GAME_TYPES ? bomb.gameType : null,
    },
    sideGames,
    turnSeconds: typeof s.turnSeconds === "number" ? Math.round(s.turnSeconds) : d.turnSeconds,
    runItTwice: RUN_IT_TWICE.includes(s.runItTwice as RunItTwice)
      ? (s.runItTwice as RunItTwice)
      : d.runItTwice,
  };
}

/** A game's link: its name in lowercase words, and four random characters. */
export function gameId(name: string): string {
  const slug =
    name
      .toLowerCase()
      .replace(/['’]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 40) || "game";
  const letters = "abcdefghjkmnpqrstuvwxyz23456789";
  const bytes = crypto.getRandomValues(new Uint8Array(4));
  return `${slug}-${[...bytes].map((b) => letters[b % letters.length]).join("")}`;
}

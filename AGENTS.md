---
checked: 2026-12-07
covers: [package.json, scripts, .github/workflows/home-game.yml, apps/worker/wrangler.jsonc, packages/dealer/src/view.ts, packages/dealer/src/events.ts, apps/worker/src/table-room.ts]
---

# Home Game

A private poker room for one group of friends. Read [README.md](README.md) for the commands and
how it's built, [CONTEXT.md](CONTEXT.md) for the words, and
[packages/dealer/README.md](packages/dealer/README.md) before touching the game. The design
session ([design-sessions/2026-12-07-home-game/](design-sessions/2026-12-07-home-game/session.md))
is the source of truth for what Home Game is; its designs are the design session's to change,
never edit them here. Open work is in the [workspace tracker](../../../hq-home/tracker/README.md), area
`home-game`.

## Rules

- **Cards are private.** Nobody, the host and admins included, sees another player's unshown
  cards: no admin view, no debug route, no log line that carries one. A screen gets a hand only
  through `tableView` / `handView` (`packages/dealer/src/view.ts`), or `replayHand`
  (`packages/dealer/src/rewind.ts`, the hand replayer: the public log and the viewer's own
  record only); a player's own cards travel only as their `Whisper`. Keep the privacy tests passing, and add to them when you add a way
  for cards to move.
- **Every rule of the game is in the dealer** (`packages/dealer`), pure and deterministic, with
  no I/O. The table's Durable Object (`apps/worker/src/table-room.ts`) only stores, times and
  sends. A new game type is a rules package and a new side game a plug-in; both must pass the
  conformance suites (`packages/dealer/src/conformance.ts`), and nothing else changes.
- **Training teaches; it never leaks or counts.** Practice tables and the Stack Builder follow the cards rule
  too: a bot decides from its own view, and its cards leave the server only when shown or the hand's over.
  Lessons are our own words: no names of coaches, videos or friends. A `best` answer needs a sum or a read
  that's on screen, not a bot's habit. Read [the README's Training part](README.md#training) first.
- **The game log is append-only** and records only what the table saw. The one exception is an
  admin's account merge, which changes only whose name is on past entries (`renamePlayer`,
  `packages/dealer/src/rename.ts`). Stats, replays, past
  games and the settle-up are worked out from it.
- Stack and patterns: the `app-patterns` skill ([patterns](../../../hq-home/patterns/README.md)). Bun,
  TypeScript strict, Biome, Turborepo; one Worker; D1 (no previews).
- Before calling work done: `bun run lint`, `bun run typecheck`, `bun run test`, `bun run build`.
- Production deploys only through [the workflow](.github/workflows/home-game.yml), started by
  hand on `main` while `DEPLOY_HOME_GAME` is `on`. Agents never run `bun run deploy`,
  `wrangler deploy` or `bun run db:migrate`. Ask Hunter before creating the GitHub repository,
  pushing or deploying.
- `.env.example` is the one list of every setting; a new setting goes there in the same change
  as the code that reads it. Never open `.dev.env` or `.prod.env`.
- Phone first: every page works at 390 wide; the table is designed for one thumb. Taps and the
  standard slider only; the mini games' battlefield also takes drags (Hunter, Dec 22).

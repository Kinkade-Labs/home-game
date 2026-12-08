---
checked: 2026-12-07
covers: [packages/dealer/src]
---

# The dealer

Home Game's poker, as pure TypeScript with no I/O: every function takes state and returns new
state with what happened, so it can be tested exhaustively and replayed from a seed. The table's
Durable Object (`apps/worker/src/table-room.ts`) stores the state, runs the clock and talks to
browsers; every rule is here.

## How it fits

- **Cards and the shuffle** (`cards.ts`, `shuffle.ts`): a card is two characters ("Ah"). Decks
  are an unbiased Fisher-Yates shuffle driven by `cryptoRandom()` (Web Crypto) at the table, or
  `seededRandom(seed)` in tests.
- **Hand evaluation** (`evaluate/`): high hands (best five of any, or Omaha's two plus three),
  8-or-better lows, 2-7 lows. Every **way** (`Way`) scores so a higher score wins.
- **Rules packages** (`rules/`): a `GameType` says how many hole cards, the **steps** (deal to
  the board, a betting round, a draw), the betting (no-limit, pot-limit, fixed-limit), what's
  posted (blinds or antes) and the ways the pot is won. The playable game types are `NLHE`,
  `PLO` and `CELESTIAL` (`rules/registry.ts`). A **hand modifier** changes one hand's plan:
  `BOMB_POT`, which can also play as another game (double-board PLO bomb pots in a Hold'em game:
  `bombPots.gameType`).
- **The dealer** (`hand.ts`): `startHand`, `options`, `act`, `showCards` run any rules package:
  blinds and antes, betting rounds with full and short raises, draws (Celestial's face-up
  single), side pots, multiple boards, ways and odd chips, runouts and showdowns.
- **What a player sees** (`view.ts`): `handView(state, viewer)`, the only way a hand reaches a
  screen. Each player sees their own cards and only cards that were shown or dealt face up.
- **Events** (`events.ts`): public `HandEvent`s go in the game log; `Whisper`s carry a player's
  own cards to them alone.
- **The table** (`table.ts`): one game from opening to the end: seats, buy-ins and host-approved
  rebuys, the button, dealer's choice, bomb pots, side games, the turn timer (`wake`,
  `nextAlarm`), standing up and away players, and the **ledger**. `tableView` is the table as one
  person may see it. Defaults the design hasn't settled yet are in `defaults.ts`.
- **Side games** (`side-games/`): plug-ins that see a public summary of each hand and move chips
  with transfers: bounty, SB bounty, 7-2.
- **Worked out from the log** (`settle.ts`, `stats.ts`): the fewest payments that square a game;
  VPIP, PFR, aggression and total bet; each hand's result; the log split into hands for replays.
- **Practice** (`practice/`, exported as `practice`): bots that decide from their own view, demos
  that stack the deck so a nuance happens, and the practice table's driver. Only the practice
  table (`apps/worker/src/practice-room.ts`) and the tests use it; real tables never stack a deck.

## Adding a game type or a side game

Write the package (`GameType`) or plug-in (`SideGame`), then run it through the conformance
suite: `checkRulesPackage` or `checkSideGame` (`conformance.ts`; tests in
`test/conformance.test.ts`). It plays many random hands or games and checks cards and chips are
conserved, someone can always act, the pot is fully awarded, play is deterministic, state is
plain JSON, and no card reaches a public event or the wrong view. Nothing else changes. Add a
game type to `rules/registry.ts` to make it playable.

`test/paper/specs.ts` has paper specs that prove the interfaces: Omaha Hi-Lo and 2-7 triple
draw (PLO and Celestial started there and are now playable). Celestial's rule after a rejected
face-up card is still open in the design session: it takes a face-down card
(`afterReject: "face-down"`), and the other choice (`"face-up-must-keep"`) passes the suite too.

## Tests

`bun test` here: the evaluators over all 2,598,960 five-card hands, exact hand and table
scenarios, side games, the settle-up, stats, conformance for every package, and a privacy soak.
`bun run home-game soak --hands 5000` from the app root plays many more.

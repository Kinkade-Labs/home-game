---
checked: 2026-12-09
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
  the bomb pot's `gameType`).
- **Stakes per game type** (`stakes.ts`): the table's blinds are the stakes; `stakesFromBlinds`
  works out each game type's (`GameStakes`: blinds, ante, bring-in, small and big bet) from them
  by its shape (blinds, antes, fixed limit), or by the game type's own `stakesFromBlinds`; the
  host's `stakesByGame` overrides win (`gameStakes`). `planFor` plans a hand from them.
- **The dealer** (`hand.ts`): `startHand`, `options`, `act`, `showCards` run any rules package:
  blinds and antes, straddles, betting rounds with full and short raises, draws (Celestial's
  face-up single), side pots, multiple boards, ways and odd chips, runouts and showdowns.
- **Straddles** (`hand.ts`, `HandSetup.straddles`): in a game type that allows them
  (`GameType.straddles`: NLHE and PLO), with blinds and three players or more, the hand starts in
  phase `"straddle"`, before the hole cards: the player left of the big blind may straddle twice
  the big blind (`options` kind `"straddle"`, actions `straddle` / `no-straddle`), then the next
  seat twice that, up to the limit (never past the button; nobody who'd be all in). A straddle is
  a `post` with blind `"straddle"`; a no is `no-straddle` and ends it. Then the cards, and preflop
  starts after the last straddler, who acts last; a raise must add at least the last straddle.
- **Running it twice** (`hand.ts`, `answerRunTwice`, `runTwiceTimeout`): when the game's
  `runItTwice` is `"ask"` and a single-board hand reaches an all-in runout with cards to come, the
  hand waits (phase `"run-twice"`) while everyone still in answers. All yes deals the rest of the
  board twice (`boards[1]` starts with the cards both runs share; a `board` event for board 1
  carries them, so the log builds both boards like a double board) and every pot splits half per
  run, the odd chip to the first. Any no, or the table's clock (`RUN_TWICE_SECONDS`), runs it
  once. The first run alone counts for side games (`summarize`), hands won and streaks.
- **What a player sees** (`view.ts`): `handView(state, viewer)`, the only way a hand reaches a
  screen. Each player sees their own cards and only cards that were shown or dealt face up.
- **Events** (`events.ts`): public `HandEvent`s go in the game log; `Whisper`s carry a player's
  own cards to them alone.
- **The table** (`table.ts`): one game from opening to the end: seats, buy-ins and host-approved
  rebuys, the button, the lineup, "sit this one out", side games, the turn timer and the
  straddle and sit-out windows (`wake`, `nextAlarm`), standing up and away players, and the
  **ledger**. `tableView` is the table as one person may see it. Defaults the design hasn't
  settled yet are in `defaults.ts`.
- **The lineup** (`lineup.ts`, run by `table.ts`): the main game (`settings.game`) plays when
  the lineup is empty. The host adds (`lineup-add`: a game for N hands, an orbit or from now on,
  or a bomb pot; starting next, in N hands, or after the queue), moves and removes entries, and
  changes the main game (`main-game`); `call-bomb-pot` lines up `settings.bombPot` for the next
  hand. Each entry waits `wait` main-game hands after the one before it; once started it counts
  down `handsLeft` (an orbit fixes its count when it starts). At each deal the table feeds due
  repeating bomb pots (`settings.repeatingBombPots`, counted per bomb pot in `handsSinceBombs`)
  in after what's queued to play straight away, turns a "from now on" at the front into the main
  game, and plays the front entry; dealer's choice with nothing lined up asks the next picker,
  whose pick joins the lineup as an orbit and one. `tableView.lineup` shows it all with the
  hands each entry covers and what the next hand plays.
- **Sit this one out** (`table.ts`): before a hand that isn't the main game (a host's entry or a
  bomb pot, not a dealer's-choice pick), the table opens `sitOut` (`sit-out-ask`) for
  `SIT_OUT_SECONDS`; players answer with `sit-this-out` (logged). It deals at the deadline or
  once all have answered, without those out (the button falls to the nearest player in on its
  right). With fewer than two in, that hand of the entry is skipped (`lineup-skip`).
- **Older tables** (`normalizeSettings`, `upgradeTable`): a game stored before the lineup kept
  one `bombPots`; it reads as the bomb pot to call plus one repeating bomb pot, and a stored
  table's called bomb pot and dealer's-choice orbit move into the lineup. The table's Durable
  Object upgrades on load; `apply` and `wake` upgrade too.
- **Side games** (`side-games/`): plug-ins that see a public summary of each hand and move chips
  with transfers: bounty, SB bounty, 7-2 and the nit game. A plug-in may also check its config
  (`checkConfig`, run with the table's settings), ask a winner to show between hands
  (`asksToShow`, shown as `tableView.showAsks`; the next deal closes them), give each player a
  count for their seat (`counts`, `tableView.sideCounts`), tag a log entry with its own `kind`, and
  log more than one entry from one hand (`more`). The table logs each as a `side-game` event.
- **The nit game** (`side-games/games.ts`, `NIT`): `{ buttons, amount }` (buttons null: the
  players seated when it starts, plus two). Its first hand's `beforeHand` counts the buttons and
  logs `kind: "start"`; each hand whose pots went to one player alone (first run only) gives that
  player a button if their cards are in the summary's `shown` (a showdown, or a `show` before the
  next deal; `asksToShow` asks a winner nobody called): `kind: "button"`. The last button is
  followed by the settle-up (`nitSettle`, `kind: "settle"`): of the players dealt a hand while it
  ran and still seated, everyone tied for the fewest pays each other player (their buttons − the
  fewest) × `amount`, the most-owed first, never more than they have; all level, nobody pays. The
  game ending first (`onGameEnd`, also when the host switches it off) logs `kind: "unfinished"`
  and pays nothing. A finished nit game stays finished; switch it off and on for another. The
  practice table's bots show when asked (`practice/driver.ts`), and there's a nit demo.
- **Worked out from the log** (`settle.ts`, `stats.ts`): the fewest payments that square a game;
  VPIP, PFR, aggression, total bet, hands won and **tank time**; each hand's result; the log
  split into hands for replays; and the table's **badges** (hands won this game and the current streak, first run
  only), which the table tallies as the log grows (`tallyBadges`) and shows in `tableView.stats`.
- **Practice** (`practice/`, exported as `practice`): bots that decide from their own view, demos
  that stack the deck so a nuance happens, and the practice table's driver. Only the practice
  table (`apps/worker/src/practice-room.ts`) and the tests use it; real tables never stack a deck.

## Tank time, exactly

`tankTimes(timedLog)` (and `statsOf` given the timed log, `{ at, event }[]` as the table and D1
keep it) times each decision: a `fold`, `check`, `call`, `bet`, `raise`, `draw`, `keep` or
`reject`. Its time is its own `at` minus the `at` of the hand event just before it in the same
hand (the previous player's action, the street's cards, the deal and blinds), which is when the
turn reached the player: the table writes every event one command or one wake produces with the
same `at`. Table events in between (reactions, sitting down, rebuys) don't restart it; a decision
the clock made (after a `timeout`) counts the whole wait. Straddles, "sit this one out" and
run-it-twice answers aren't counted. `PlayerStats.tankMs` is the total and `decisions` the count;
`rates` gives `tankAverageMs`. Stats stored before tank time read both as 0, so lifetime sums
(`addStats`) still work; past games keep 0 (their logs could be re-worked out later).

## Adding a game type or a side game

Write the package (`GameType`) or plug-in (`SideGame`), then run it through the conformance
suite: `checkRulesPackage` or `checkSideGame` (`conformance.ts`; tests in
`test/conformance.test.ts`). It plays many random hands or games and checks cards and chips are
conserved, someone can always act, the pot is fully awarded, play is deterministic, state is
plain JSON, and no card reaches a public event or the wrong view. Side games also must accept
their own default config, and ask only a winner of the hand to show (the random players mostly
show when asked). Hands are offered straddles
where the game allows them; side games' random games run with the host steering the lineup,
repeating bomb pots, players sitting lineup hands out, and straddles. Nothing else changes. Add a
game type to `rules/registry.ts` to make it playable; give it `straddles: true` to allow them,
and `stakesFromBlinds` if the general sums (`stakes.ts`) don't fit it.

`test/paper/specs.ts` has paper specs that prove the interfaces: Omaha Hi-Lo and 2-7 triple
draw (PLO and Celestial started there and are now playable). Celestial's rule after a rejected
face-up card is still open in the design session: it takes a face-down card
(`afterReject: "face-down"`), and the other choice (`"face-up-must-keep"`) passes the suite too.

## Tests

`bun test` here: the evaluators over all 2,598,960 five-card hands, exact hand and table
scenarios, the lineup and sitting out (`test/lineup.test.ts`), straddles
(`test/straddles.test.ts`), stakes and tank time (`test/stakes-and-tank.test.ts`), side games
(the nit game in `test/nit.test.ts`),
the settle-up, stats, conformance for every package, and a privacy soak (lineup, sit-outs,
straddles and the nit game included).
`bun run home-game soak --hands 5000` from the app root plays many more.

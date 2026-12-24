---
checked: 2026-12-21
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
  8-or-better lows, 2-7 lows, and stud's hands showing (`showing.ts`: pairs to quads from one
  to four up cards, and the bring-in's card order, clubs lowest). Every **way** (`Way`) scores so
  a higher score wins.
- **Rules packages** (`rules/`): a `GameType` says how many hole cards, the **steps** (deal to
  the board, a betting round, a draw, a stud street dealt down and up, Destino's flip), the
  betting (no-limit, pot-limit, fixed-limit, none), what's posted (blinds or antes) and the ways
  the pot is won. The game types (`rules/registry.ts`) are `NLHE`, `PLO`, `CELESTIAL`, `STUD`
  (seven-card stud, `actsFirst: "stud"`), `TRIPLE_DRAW` (2-7 triple draw) and `DESTINO`, a
  **special** hand (`special: true`): `playableGameTypes` leaves it out of every game list, and
  the table refuses it as a main game, a dealer's-choice option or a lineup game. A **hand
  modifier** changes one hand's plan: `BOMB_POT`, which can also play as another game
  (double-board PLO bomb pots in a Hold'em game: the bomb pot's `gameType`).
- **Stakes per game type** (`stakes.ts`): the table's blinds are the stakes; `stakesFromBlinds`
  works out each game type's (`GameStakes`: blinds, ante, bring-in, small and big bet) from them
  by its shape (blinds, antes, fixed limit), or by the game type's own `stakesFromBlinds`; the
  host's `stakesByGame` overrides win (`gameStakes`). `planFor` plans a hand from them.
- **The dealer** (`hand.ts`): `startHand`, `options`, `act`, `showCards` run any rules package:
  blinds and antes, straddles, betting rounds with full and short raises, draws (Celestial's
  face-up single), side pots, multiple boards, ways and odd chips, runouts and showdowns.
- **Fixed limit** (`hand.ts`, `limitRound`): a bet or raise goes up one round size (the small bet,
  or the big bet on rounds marked `size: "big"`), completing a short opening (stud's bring-in, a
  short all-in) up to the size; only full bets and raises count towards the cap of four (a bet
  and three raises; with blinds, the big blind is the bet). `HandView.limit` gives the round's
  size, bets and cap for the limit control.
- **Stud** (`rules/stud.ts`, `deal` steps): each street deals to those still in, from the
  button's left, its down cards (whispered: a `hole` with all their cards so far) then its up
  cards (the public `up` event; `faceUp`). On the first betting round the lowest up card owes
  the **bring-in** (`options` kind `"bring-in"`: `{ type: "bring-in" }`, posted as `post` with
  blind `"bring-in"`, or a `bet` to `completeTo`); nobody completing, the round ends without an
  option for the bring-in. Later rounds open with the best hand showing, ties to the first from
  the button's left (`HandState.opener`, `HandView.opener`). At an all-in runout the hands turn
  up and later streets come face up. A street the deck can't cover deals one community card to
  the board instead (only a package seating eight could need it).
- **Draws** (triple draw): from the button's left, 0 to `maxDiscard` cards; the count is public
  (`draw` event, `SeatInHand.drew`, kept until the next draw round), the cards whispered
  (`drew`). The round's bets go into the pot as the draw starts. New cards are drawn before the
  thrown ones join the discards, so a reshuffle (`reshuffle`, when the deck runs out) never hands
  a player back their own discards. Eight players at most keeps a five-card draw coverable.
- **¡Destino!** (`rules/destino.ts`, the `flip` step, phase `"flip"`): everyone in antes the
  stake (`plan.ante`) and gets `holeCardsFor(players)` cards (52 ÷ players, at most ten). The
  step turns everyone's first five up (`up` events) and the best five leads (`lead`, ties to the
  first from the button's left); then the chaser (round from the leader's left, anyone else with
  cards left) has options kind `"flip"` and acts `{ type: "flip" }`, one card at a time, until
  their best five beats the leader's (a tie keeps it; `lead`, and it carries on from their left)
  or they run out (`out`). When only the leader has cards left they take every pot they're in
  (`award` way `"destino"`; a pot they're not in goes to the best five among those in it).
  `HandView.flip` carries the leader, the outs and each player's best five of what's turned.
- **Straddles** (`hand.ts`, `HandSetup.straddles`): in a game type that allows them
  (`GameType.straddles`: NLHE and PLO), with blinds and three players or more, the hand starts in
  phase `"straddle"`, before the hole cards: the player left of the big blind may straddle twice
  the big blind (`options` kind `"straddle"`, actions `straddle` / `no-straddle`), then the next
  seat twice that, up to the limit (never past the button; nobody who'd be all in). A straddle is
  a `post` with blind `"straddle"`; a no is `no-straddle` and ends it. Then the cards, and preflop
  starts after the last straddler, who acts last; a raise must add at least the last straddle.
- **Running it twice** (`hand.ts`, `answerRunTwice`, `runTwiceTimeout`): when the game's
  `runItTwice` is `"ask"` and a single-board hand (not stud's streets or Destino's flip) reaches
  an all-in runout with board cards to come, the hand waits (phase `"run-twice"`) while everyone
  still in answers. Hole cards stay private until the decision, then turn up before the board
  runs. All yes deals the rest of the
  board twice (`boards[1]` starts with the cards both runs share; a `board` event for board 1
  carries them, so the log builds both boards like a double board) and every pot splits half per
  run, the odd chip to the first. Any no, or the table's clock (`RUN_TWICE_SECONDS`), runs it
  once. The first run alone counts for side games (`summarize`), hands won and streaks.
- **What a player sees** (`view.ts`): `handView(state, viewer)`, the only way a hand reaches a
  screen. Each player sees their own cards and only cards that were shown or dealt face up.
- **The hand replayer** (`rewind.ts`, `replayHand`): one hand of a game's log turned back into
  the table as the viewer saw it at each step (a `TableView` per decision, with the log events
  that led there), for the table screen to play with its own moments. Built only from public
  events and the viewer's own record; nothing is dealt again. `test/rewind.test.ts` plays random
  games of every game type and checks each step against the view the table really showed.
- **Rabbit hunt** (`rabbitHunt`): once a fold ends a hand, the `rabbit` command names that hand
  and reveals only remaining `deal-board` steps, street by street across boards. It skips any
  unplayed draw and requires enough cards in the original deck, without recycled discards.
  The public event and view keep rabbit cards separate from boards used for scoring.
- **Seat status** (`seat-status`): a seated player sets or clears an allowed emoji. The seat
  carries it across hands, outside chat and the game log. Standing up removes it.
- **Events** (`events.ts`): public `HandEvent`s go in the game log; `Whisper`s carry a player's
  own cards to them alone.
- **The table** (`table.ts`): one game from opening to the end: seats, buy-ins and host-approved
  rebuys, the button, the lineup, "sit this one out", side games, the turn timer and the
  straddle and sit-out windows (`wake`, `nextAlarm`), standing up and away players, and the
  **ledger**. Host `pause` and `resume` commands are logged. A pause lets the hand and show
  window finish, then holds the deal. Pre-deal offers restart on resume. A game that deals no
  hand for `IDLE_END_MINUTES` ends itself (`idleEndsAt`, reset at each deal; `idle-end` in the
  log, then the end as the host's, after any hand in play). `tableView` is the table as one person may see it. Defaults the design hasn't
  settled yet are in `defaults.ts`.
- **The sit and go** (`tournament.ts`, run by `table.ts`): `settings.tournament` holds the entry,
  starting stack, level length and payouts; `sitAndGoSettings` builds the whole table around it.
  `settings.stakes` is the level being played, raised at the first deal after its time is up
  (`level` in the log). The ledger takes the entry when a player sits and the prize when they finish
  (`finish`), so the settle-up needs nothing new. The host's `tournament` command changes anything
  before the start (the entry only until someone else pays it), then only the level length. The host
  ending it early, or nobody playing for `IDLE_END_MINUTES`, calls it off and returns the entries.
  `estimateMinutes` guesses the length: when all the chips come to about 20 big blinds.
- **The lineup** (`lineup.ts`, run by `table.ts`): the main game (`settings.game`) plays when
  the lineup is empty. The host adds (`lineup-add`: a game for N hands, an orbit or from now on,
  or bomb pots, one unless the play has a `length`; starting next, in N hands, or after the queue), moves and removes entries, and
  changes the main game (`main-game`); `call-bomb-pot` lines up `settings.bombPot` for the next
  hand. Each entry waits `wait` main-game hands after the one before it; once started it counts
  down `handsLeft` (an orbit fixes its count when it starts). At each deal the table feeds due
  repeating bomb pots (`settings.repeatingBombPots`, counted per bomb pot in `handsSinceBombs`)
  in after what's queued to play straight away, turns a "from now on" at the front into the main
  game, and plays the front entry; dealer's choice with nothing lined up asks the next picker,
  whose pick joins the lineup as an orbit and one. The menu (`menu.ts`, `menuOptions`) holds game
  type ids and `plo-double-board`, a bomb pot played for the orbit at `settings.bombPot.ante`
  (the host changes it with `main-game`'s `bombAnte`, from the next pick);
  `choice.lastPick` is what carries on when nobody picks. `tableView.lineup` shows it all with the
  hands each entry covers and what the next hand plays.
- **Hands that count** (`table.ts`): a lineup hand (not a dealer's-choice pick) is dealt `uncounted`
  unless its play, or its repeating bomb pot, has `counts: true`. It's on the hand, its `hand-start`
  in the log and the `HandView`. Side games with `skipsUncounted` (the bounty, the nit game) aren't
  run for it, and `tallyBadges` leaves streaks alone. Logs from before it have no flag: every hand
  in them counts.
- **Sit this one out** (`table.ts`): before a hand that isn't the main game (a host's entry or a
  bomb pot), and for a dealer's-choice pick that isn't Hold'em, the table opens `sitOut` (`sit-out-ask`) for
  `SIT_OUT_SECONDS`; players answer with `sit-this-out` (logged). It deals at the deadline or
  once all have answered, without those out (the button falls to the nearest player in on its
  right). With fewer than two in, that hand of the entry is skipped (`lineup-skip`).
  A picked bomb pot asks before each hand; any other pick asks once (`sitOut.orbit`), and who's
  out stays out for the orbit (`LineupEntry.sittingOut`, a `sit-this-out` logged for each hand).
  With fewer than two in for it, the whole orbit is skipped and the next player picks.
- **¡Destino!'s offer** (`table.ts`): a lineup entry `{ kind: "destino", stake }` (one hand; the
  `NextHand` carries `stake`). Its `sitOut` is the offer: `optIn: true`, asked of everyone who
  can cover the stake, open `DESTINO_OFFER_SECONDS`; only those who answer in (`out: false`)
  play, unanswered is a pass. The flip clock is `FLIP_SECONDS`: at it (`timeout` action
  `"flip"`), or straight away for a player who's away or leaving, the table turns their card.
- **The deal limit** (`table.ts`): with more players in than the game type's `maxPlayers` (stud:
  seven), the player on the button sits the hand out, then the next on their right, as many as
  it takes (`deal-limit`, logged before the hand); the hand's button is the nearest dealt-in
  player on the button's right. So any game type suits any table size.
- **Older tables** (`normalizeSettings`, `upgradeTable`): a game stored before the lineup kept
  one `bombPots`; it reads as the bomb pot to call plus one repeating bomb pot, and a stored
  table's called bomb pot and dealer's-choice orbit move into the lineup. The table's Durable
  Object upgrades on load; `apply` and `wake` upgrade too.
- **Side games** (`side-games/`): plug-ins that see a public summary of each hand and move chips
  with transfers: bounty, SB bounty, 7-2 and the nit game. `worksWith` says where: the bounty and
  the nit game every game type but special ones (¡Destino!), the SB bounty games with blinds
  (triple draw yes; stud's and Celestial's antes have no small blind), the 7-2 game two-card
  Hold'em. A plug-in may also check its config
  (`checkConfig`, run with the table's settings), say a win counts only when shown
  (`countsShown`: the table waits a little longer between hands, and never prompts anyone), give each player a
  count for their seat (`counts`, `tableView.sideCounts`), tag a log entry with its own `kind`, and
  log more than one entry from one hand (`more`). The table logs each as a `side-game` event.
- **The nit game** (`side-games/games.ts`, `NIT`): `{ buttons, amount }` (buttons null: the
  players seated when it starts, plus two). Its first hand's `beforeHand` counts the buttons and
  logs `kind: "start"`; each hand whose pots went to one player alone (first run only) gives that
  player a button if their cards are in the summary's `shown` (a showdown, or a `show` before the
  next deal; nobody is reminded): `kind: "button"`. The last button is
  followed by the settle-up (`nitSettle`, `kind: "settle"`): of the players dealt a hand while it
  ran and still seated, everyone tied for the fewest pays each other player (their buttons − the
  fewest) × `amount`, the most-owed first, never more than they have; all level, nobody pays. The
  game ending first (`onGameEnd`, also when the host calls it off) logs `kind: "unfinished"`
  and pays nothing. The
  practice table's bots remember to show (`practice/driver.ts`), and there's a nit demo.
- **Rounds**: a side game with `roundOver` (the nit game) is played by the round. No setting starts
  one: a seated player's `round-call` puts it to a vote (`TableState.roundVote`, `round-vote`), and
  more than half the table saying yes adds it to `settings.sideGames` for the next hand. The table
  takes it out when `roundOver` says so; the host can only call it off (`side-game-toggle`), and the
  `settings` command leaves it alone. `openTable` still takes one in its settings (practice and the
  tests); the Worker drops it from a new game.
- **Ideas and the host**: `propose` keeps a player's addition in `TableState.proposals` until the
  host's `approve-proposal` or `deny-proposal`; `pass-host` changes `TableState.host`
  (`test/together.test.ts`).
- **Worked out from the log** (`settle.ts`, `stats.ts`): the fewest payments that square a game;
  VPIP, PFR, aggression, total bet, hands won and **tank time** (VPIP and PFR count the first
  betting round, from the first `street` to the next: 3rd street, before the first draw; a
  bring-in isn't a choice, completing it is a raise; special hands like ¡Destino! aren't
  counted); each hand's result; the log
  split into hands for replays; and the table's **badges** (hands won this game and the current streak, first run
  only), which the table tallies as the log grows (`tallyBadges`) and shows in `tableView.stats`.
- **Practice** (`practice/`, exported as `practice`): bots that decide from their own view, demos
  that stack the deck so a nuance happens, and the practice table's driver. The driver can be
  handed a `BotBrain` (Hold'em's lives in `packages/training/src/bots`), which gets the bot's own
  `HandView`; without one a bot plays its simple style. Only the practice
  table (`apps/worker/src/practice-room.ts`) and the tests use it; real tables never stack a deck.
  Bots bring in or complete, draw towards a 2-7 low, flip, and answer ¡Destino!'s offer (loose
  bots opt in); there are free-play tables for stud and triple draw, and a ¡Destino! demo (a
  scenario may line things up when it opens, `Scenario.lineup`).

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
their own default config. Hands are offered straddles
where the game allows them; side games' random games run with the host steering the lineup,
repeating bomb pots, players sitting lineup hands out, and straddles. Nothing else changes. Add a
game type to `rules/registry.ts` to make it playable; give it `straddles: true` to allow them,
and `stakesFromBlinds` if the general sums (`stakes.ts`) don't fit it.

`test/paper/specs.ts` has paper specs that prove the interfaces: Omaha Hi-Lo (PLO, Celestial and
2-7 triple draw started there and are now playable). The suite also checks a `deal`-step game's
`holeCards` is what its streets deal, that it fits one deck (or one community card short of it),
and that a `flip` game turns at least five over; random actors bring in, complete and flip. Celestial's rule after a rejected
face-up card is still open in the design session: it takes a face-down card
(`afterReject: "face-down"`), and the other choice (`"face-up-must-keep"`) passes the suite too.

## Tests

`bun test` here: the evaluators over all 2,598,960 five-card hands, exact hand and table
scenarios, the lineup and sitting out (`test/lineup.test.ts`), straddles
(`test/straddles.test.ts`), stakes and tank time (`test/stakes-and-tank.test.ts`), side games
(the nit game in `test/nit.test.ts`), stud (`test/stud.test.ts`: the deal, the bring-in and who
acts, the limits and cap, the community card, the deal limit, stats), triple draw
(`test/triple-draw.test.ts`: the draw, lowball, the deck running short, stats), ¡Destino!
(`test/destino.test.ts`: the deal, the flip order, lead changes, the tie rule, the offer at the
table, stats), the settle-up, stats, conformance for every package, and a privacy soak (every
game type and ¡Destino!, lineup, sit-outs, straddles and the nit game included).
`bun run home-game soak --hands 5000` from the app root plays many more.
